import { Formatters } from './formatters.js';

export const UITable = {
  render(containerId, passes, useLocalTime, onRowClick) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!passes || passes.length === 0) {
      container.innerHTML = '<div class="empty-state">Brak wyników do wyświetlenia.</div>';
      return;
    }

    let html = `
      <div class="table-responsive">
        <table class="passes-table">
          <thead>
            <tr>
              <th>Start (AOS)</th>
              <th>Koniec (LOS)</th>
              <th>Czas trwania</th>
              <th>Max Elewacja</th>
              <th>Az. Wejścia</th>
              <th>Az. Wyjścia</th>
              <th>Jakość</th>
            </tr>
          </thead>
          <tbody>
    `;

    passes.forEach((pass, index) => {
      const qClass = `quality-${pass.quality.label}`;
      const qLabel = pass.quality.label.toUpperCase();

      html += `
        <tr data-index="${index}" class="pass-row" tabindex="0">
          <td>${Formatters.formatDate(pass.aos, useLocalTime)}</td>
          <td>${Formatters.formatTimeOnly(pass.los, useLocalTime)}</td>
          <td>${Formatters.formatDuration(pass.duration)}</td>
          <td><strong>${Formatters.formatAngle(pass.maxElevation)}</strong></td>
          <td>${Formatters.formatAngle(pass.aosAzimuth)}</td>
          <td>${Formatters.formatAngle(pass.losAzimuth)}</td>
          <td><span class="badge ${qClass}">${qLabel}</span></td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;

    container.innerHTML = html;

    // Attach event listeners
    const rows = container.querySelectorAll('.pass-row');
    rows.forEach(row => {
      row.addEventListener('click', () => {
        const index = parseInt(row.getAttribute('data-index'), 10);
        onRowClick(index);

        // Update active class
        rows.forEach(r => r.classList.remove('active'));
        row.classList.add('active');
      });

      // Keyboard support
      row.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              row.click();
          }
      });
    });

    // Highlight first by default if any
    if (rows.length > 0) {
        rows[0].classList.add('active');
    }
  }
};
