import { TleParser } from './tle-parser.js';

export const PassPredictor = {
  /**
   * Calculates position and look angles at a specific time
   */
  getLookAngles(satrec, groundStation, date) {
    const positionAndVelocity = satellite.propagate(satrec, date);
    if (!positionAndVelocity.position || isNaN(positionAndVelocity.position.x)) {
        return null;
    }

    const gmst = satellite.gstime(date);

    // Convert ground station coordinates to radians
    const observerGd = {
        longitude: satellite.degreesToRadians(groundStation.lon),
        latitude: satellite.degreesToRadians(groundStation.lat),
        height: groundStation.alt / 1000 // satellite.js expects km
    };

    const positionEcf = satellite.eciToEcf(positionAndVelocity.position, gmst);
    const lookAngles = satellite.ecfToLookAngles(observerGd, positionEcf);

    return {
        azimuth: satellite.radiansToDegrees(lookAngles.azimuth),
        elevation: satellite.radiansToDegrees(lookAngles.elevation),
        rangeSat: lookAngles.rangeSat // km
    };
  },

  /**
   * Predicts passes for a given time range
   */
  predictPasses(tleLine1, tleLine2, groundStation, timeRange) {
    const satrec = TleParser.getSatRec(tleLine1, tleLine2);

    const startTime = timeRange.start.getTime();
    const endTime = timeRange.end.getTime();

    const passes = [];
    let currentPass = null;

    // Step size in ms (e.g., 60 seconds)
    const stepSize = 60 * 1000;
    const minElevation = groundStation.minElevation;

    for (let time = startTime; time <= endTime; time += stepSize) {
      const date = new Date(time);
      const look = this.getLookAngles(satrec, groundStation, date);

      if (!look) continue;

      if (look.elevation >= minElevation) {
        if (!currentPass) {
          // New pass started. Refine AOS backwards.
          const refinedAos = this.refineTransition(satrec, groundStation, time - stepSize, time, minElevation, true);
          const aosLook = this.getLookAngles(satrec, groundStation, refinedAos);

          currentPass = {
            aos: refinedAos,
            aosAzimuth: aosLook.azimuth,
            maxElevation: look.elevation,
            timeOfMaxElevation: date,
            minRange: look.rangeSat,
            los: null,
            losAzimuth: null,
            points: [] // Store points for chart
          };
        }

        // Update max elevation and min range
        if (look.elevation > currentPass.maxElevation) {
            currentPass.maxElevation = look.elevation;
            currentPass.timeOfMaxElevation = date;
        }
        if (look.rangeSat < currentPass.minRange) {
            currentPass.minRange = look.rangeSat;
        }

        currentPass.points.push({ time: date, elevation: look.elevation });

      } else {
        if (currentPass) {
          // Pass ended. Refine LOS forwards.
          const refinedLos = this.refineTransition(satrec, groundStation, time - stepSize, time, minElevation, false);
          const losLook = this.getLookAngles(satrec, groundStation, refinedLos);

          currentPass.los = refinedLos;
          currentPass.losAzimuth = losLook.azimuth;
          currentPass.duration = (currentPass.los.getTime() - currentPass.aos.getTime()) / 1000; // in seconds

          passes.push(currentPass);
          currentPass = null;
        }
      }
    }

    // Handle case where simulation ends while in a pass
    if (currentPass && !currentPass.los) {
        const lastDate = new Date(endTime);
        currentPass.los = lastDate;
        const losLook = this.getLookAngles(satrec, groundStation, lastDate);
        currentPass.losAzimuth = losLook ? losLook.azimuth : 0;
        currentPass.duration = (currentPass.los.getTime() - currentPass.aos.getTime()) / 1000;
        passes.push(currentPass);
    }

    return passes;
  },

  /**
   * Binary search to find exact AOS or LOS (1 second precision)
   */
  refineTransition(satrec, groundStation, t1, t2, threshold, isAOS) {
      let left = t1;
      let right = t2;

      while (right - left > 1000) { // 1 sec precision
          const mid = left + (right - left) / 2;
          const look = this.getLookAngles(satrec, groundStation, new Date(mid));

          if (!look) return new Date(isAOS ? right : left);

          if (look.elevation >= threshold) {
              if (isAOS) right = mid;
              else left = mid;
          } else {
              if (isAOS) left = mid;
              else right = mid;
          }
      }

      return new Date(isAOS ? right : left);
  }
};
