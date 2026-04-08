export const Scoring = {
  /**
   * Evaluates a pass and assigns a quality score and label.
   * Longer duration and higher max elevation are better.
   *
   * @param {Object} pass
   * @returns {Object} { score: number, label: string }
   */
  evaluatePass(pass) {
    let score = 0;

    // Elevation score (0 to 100)
    // 0-10 deg is poor, 10-30 deg is okay, 30+ deg is good, 60+ is excellent
    if (pass.maxElevation > 60) {
      score += 60;
    } else if (pass.maxElevation > 30) {
      score += 40;
    } else if (pass.maxElevation > 10) {
      score += 20;
    } else {
      score += 5;
    }

    // Duration score (0 to 40)
    // < 2 mins poor, 2-5 mins okay, > 5 mins good
    if (pass.duration > 600) { // > 10 min
      score += 40;
    } else if (pass.duration > 300) { // > 5 min
      score += 30;
    } else if (pass.duration > 120) { // > 2 min
      score += 15;
    } else {
      score += 5;
    }

    let label = 'poor';
    if (score >= 80) {
      label = 'excellent';
    } else if (score >= 40) {
      label = 'usable';
    }

    return {
      score,
      label
    };
  },

  /**
   * Decorates an array of passes with scores and sorts them by time.
   */
  processPasses(passes) {
    return passes.map(pass => ({
      ...pass,
      quality: this.evaluatePass(pass)
    })).sort((a, b) => a.aos - b.aos);
  }
};
