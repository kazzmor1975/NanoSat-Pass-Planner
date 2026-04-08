export const Formatters = {
  formatDate(date, useLocalTime = true) {
    if (!date) return '-';

    const options = {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false
    };

    if (!useLocalTime) {
      options.timeZone = 'UTC';
    }

    // Format is dd.mm.yyyy, hh:mm:ss
    const formatter = new Intl.DateTimeFormat('pl-PL', options);

    try {
      const formatted = formatter.format(date);
      return formatted + (useLocalTime ? ' LOC' : ' UTC');
    } catch (e) {
      return date.toISOString(); // fallback
    }
  },

  formatTimeOnly(date, useLocalTime = true) {
    if (!date) return '-';
    const options = {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false
    };
    if (!useLocalTime) options.timeZone = 'UTC';
    const formatter = new Intl.DateTimeFormat('pl-PL', options);
    return formatter.format(date);
  },

  formatDuration(seconds) {
    if (!seconds || isNaN(seconds)) return '-';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  },

  formatAngle(degrees) {
    if (degrees === null || degrees === undefined || isNaN(degrees)) return '-';
    return `${degrees.toFixed(1)}°`;
  },

  formatDistance(km) {
      if (km === null || km === undefined || isNaN(km)) return '-';
      return `${km.toFixed(0)} km`;
  }
};
