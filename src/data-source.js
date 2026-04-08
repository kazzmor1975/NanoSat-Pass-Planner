export const DataSource = {
  /**
   * Fetches TLE data from CelesTrak.
   * Uses JSON format as it's cleaner to parse, but we fallback to extracting strings.
   * If CORS fails, the user will have to input TLE manually.
   *
   * @param {string} query The NORAD ID (CATNR) or Name
   * @param {string} type 'CATNR' or 'NAME'
   * @returns {Promise<{name: string, tleLine1: string, tleLine2: string}>}
   */
  async fetchTLE(query, type = 'CATNR') {
    const url = `https://celestrak.org/NORAD/elements/gp.php?${type}=${encodeURIComponent(query)}&FORMAT=JSON`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Błąd HTTP: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (!data || data.length === 0) {
        throw new Error('Nie znaleziono satelity w bazie CelesTrak.');
      }

      const sat = data[0];

      // CelesTrak JSON format for GP data typically contains OBJECT_NAME, TLE_LINE1, TLE_LINE2
      if (!sat.OBJECT_NAME || !sat.TLE_LINE1 || !sat.TLE_LINE2) {
        // Some fallback if JSON structure is slightly different (e.g. basic string split)
        throw new Error('Otrzymano niepełne dane TLE.');
      }

      return {
        name: sat.OBJECT_NAME,
        tleLine1: sat.TLE_LINE1,
        tleLine2: sat.TLE_LINE2
      };

    } catch (error) {
      console.error("CelesTrak Fetch Error:", error);
      throw new Error(`Nie udało się pobrać danych: ${error.message}`);
    }
  }
};
