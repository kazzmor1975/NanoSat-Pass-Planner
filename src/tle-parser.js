export const TleParser = {
  /**
   * Validates a TLE string (basic checks).
   * @param {string} tleLine1
   * @param {string} tleLine2
   * @returns {boolean} true if appears valid
   */
  isValidTLE(tleLine1, tleLine2) {
    if (!tleLine1 || !tleLine2) return false;

    const l1 = tleLine1.trim();
    const l2 = tleLine2.trim();

    // Line 1 should start with '1 ', Line 2 with '2 '
    // Both are exactly 69 characters long
    if (!l1.startsWith('1 ') || !l2.startsWith('2 ')) return false;
    if (l1.length !== 69 || l2.length !== 69) return false;

    // Could add checksum validation here, but satellite.js will fail anyway if bad
    return true;
  },

  /**
   * Initializes a satrec object from satellite.js
   */
  getSatRec(tleLine1, tleLine2) {
    if (!this.isValidTLE(tleLine1, tleLine2)) {
      throw new Error('Nieprawidłowy format TLE. Upewnij się, że składa się z dwóch 69-znakowych linii.');
    }
    try {
      // satellite is exposed globally by satellite.js CDN
      return satellite.twoline2satrec(tleLine1.trim(), tleLine2.trim());
    } catch (e) {
      throw new Error('Błąd propagacji (satellite.js). TLE może być uszkodzone.');
    }
  },

  extractNoradId(tleLine1) {
      if (!tleLine1) return '';
      // Norad ID is at columns 3-7 (0-indexed 2-6)
      return tleLine1.substring(2, 7).trim();
  }
};
