import { AppState } from './src/app-state.js';
import { DataSource } from './src/data-source.js';
import { TleParser } from './src/tle-parser.js';
import { PassPredictor } from './src/pass-predictor.js';
import { Scoring } from './src/scoring.js';
import { Formatters } from './src/formatters.js';
import { UITable } from './src/ui-table.js';
import { UITimeline } from './src/ui-timeline.js';
import { UIChart } from './src/ui-chart.js';

// DOM Elements
const els = {
    loading: document.getElementById('loading'),
    errorContainer: document.getElementById('error-container'),

    satQuery: document.getElementById('sat-query'),
    btnFetch: document.getElementById('btn-fetch'),
    tleInput: document.getElementById('tle-input'),

    gsPreset: document.getElementById('gs-preset'),
    gsLat: document.getElementById('gs-lat'),
    gsLon: document.getElementById('gs-lon'),
    gsAlt: document.getElementById('gs-alt'),
    gsMinEl: document.getElementById('gs-min-el'),

    timeRange: document.getElementById('time-range'),
    btnCalculate: document.getElementById('btn-calculate'),

    statTotal: document.getElementById('stat-total'),
    statBestEl: document.getElementById('stat-best-el'),
    statNext: document.getElementById('stat-next'),
    statUsable: document.getElementById('stat-usable'),

    btnExportCsv: document.getElementById('btn-export-csv'),
    toggleTime: document.getElementById('toggleTime') || document.getElementById('toggle-time'),

    passDetailsContainer: document.getElementById('pass-details-container')
};

function showError(msg) {
    if (!msg) {
        els.errorContainer.classList.add('hidden');
        els.errorContainer.textContent = '';
    } else {
        els.errorContainer.textContent = msg;
        els.errorContainer.classList.remove('hidden');
    }
}

function setLoading(isLoading) {
    if (isLoading) {
        els.loading.classList.remove('hidden');
    } else {
        els.loading.classList.add('hidden');
    }
}

// Event Listeners
els.btnFetch.addEventListener('click', async () => {
    const query = els.satQuery.value.trim();
    if (!query) {
        showError('Podaj NORAD ID lub nazwę satelity.');
        return;
    }

    setLoading(true);
    showError(null);

    try {
        // Simple heuristic: if only digits, assume NORAD ID, else NAME
        const type = /^\d+$/.test(query) ? 'CATNR' : 'NAME';
        const data = await DataSource.fetchTLE(query, type);

        els.tleInput.value = `${data.tleLine1}\n${data.tleLine2}`;
        AppState.updateSatellite({
            name: data.name,
            tleLine1: data.tleLine1,
            tleLine2: data.tleLine2
        });

    } catch (e) {
        showError(e.message);
    } finally {
        setLoading(false);
    }
});

els.gsPreset.addEventListener('change', (e) => {
    const option = e.target.options[e.target.selectedIndex];
    if (option.value === 'custom') {
        els.gsLat.value = '';
        els.gsLon.value = '';
        els.gsAlt.value = '0';
    } else {
        els.gsLat.value = option.getAttribute('data-lat');
        els.gsLon.value = option.getAttribute('data-lon');
        els.gsAlt.value = option.getAttribute('data-alt');
    }
});

els.btnCalculate.addEventListener('click', () => {
    showError(null);

    // 1. Gather TLE
    const tleLines = els.tleInput.value.split('\n').filter(l => l.trim().length > 0);
    if (tleLines.length < 2) {
        showError('Wprowadź prawidłowe TLE (2 linie).');
        return;
    }
    const [line1, line2] = tleLines;

    if (!TleParser.isValidTLE(line1, line2)) {
         showError('Nieprawidłowy format TLE. Upewnij się, że obie linie mają po 69 znaków i zaczynają się od "1 " i "2 ".');
         return;
    }

    // 2. Gather Ground Station
    const lat = parseFloat(els.gsLat.value);
    const lon = parseFloat(els.gsLon.value);
    const alt = parseFloat(els.gsAlt.value) || 0;
    const minEl = parseFloat(els.gsMinEl.value) || 0;

    if (isNaN(lat) || isNaN(lon)) {
        showError('Wprowadź prawidłowe współrzędne stacji naziemnej.');
        return;
    }

    AppState.updateGroundStation({ lat, lon, alt, minElevation: minEl });

    // 3. Time Range
    const hours = parseInt(els.timeRange.value, 10) || 24;
    AppState.updateTimeRange(hours);

    // 4. Calculate
    setLoading(true);

    // Use setTimeout to allow UI to render loading state before heavy calculation
    setTimeout(() => {
        try {
            const rawPasses = PassPredictor.predictPasses(
                line1,
                line2,
                AppState.groundStation,
                AppState.timeRange
            );

            const scoredPasses = Scoring.processPasses(rawPasses);
            AppState.setPasses(scoredPasses);

            updateUI();
        } catch (e) {
            showError(`Błąd obliczeń: ${e.message}`);
        } finally {
            setLoading(false);
        }
    }, 50);
});

els.toggleTime.addEventListener('click', () => {
    AppState.toggleTimeFormat();
    els.toggleTime.textContent = AppState.ui.useLocalTime ? 'Czas: Lokalny' : 'Czas: UTC';
    if (AppState.results.passes.length > 0) {
        updateUI();
    }
});

function updateUI() {
    const passes = AppState.results.passes;
    const useLocalTime = AppState.ui.useLocalTime;

    // 1. Update Summary Stats
    els.statTotal.textContent = passes.length;

    if (passes.length > 0) {
        const bestPass = passes.reduce((prev, curr) => (prev.maxElevation > curr.maxElevation) ? prev : curr);
        els.statBestEl.textContent = `${bestPass.maxElevation.toFixed(1)}° (${Formatters.formatTimeOnly(bestPass.timeOfMaxElevation, useLocalTime)})`;
        els.statNext.textContent = Formatters.formatTimeOnly(passes[0].aos, useLocalTime);

        const usableCount = passes.filter(p => p.quality.label !== 'poor').length;
        els.statUsable.textContent = usableCount;

        els.btnExportCsv.disabled = false;
    } else {
        els.statBestEl.textContent = '-';
        els.statNext.textContent = '-';
        els.statUsable.textContent = '-';
        els.btnExportCsv.disabled = true;
    }

    // 2. Render Table and Timeline
    UITable.render('table-container', passes, useLocalTime, (index) => {
        AppState.selectPass(index);
        renderPassDetails();
    });

    UITimeline.render('timeline-container', passes, AppState.timeRange, useLocalTime, (index) => {
        AppState.selectPass(index);
        renderPassDetails();
        // Also highlight row in table
        const rows = document.querySelectorAll('.pass-row');
        rows.forEach(r => r.classList.remove('active'));
        if (rows[index]) rows[index].classList.add('active');
    });

    // 3. Render Details for selected pass
    if (passes.length > 0) {
        AppState.selectPass(0); // auto-select first
        renderPassDetails();
    } else {
        els.passDetailsContainer.innerHTML = '<div class="empty-state">Brak przelotów w wybranym zakresie.</div>';
    }
}

function renderPassDetails() {
    const index = AppState.results.selectedPassIndex;
    if (index === null) return;

    const pass = AppState.results.passes[index];
    const useLocalTime = AppState.ui.useLocalTime;

    const html = `
        <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
            <h3 style="margin:0; font-size: 1.125rem;">Przelot #${index + 1} <span class="badge quality-${pass.quality.label}" style="margin-left: 8px;">${pass.quality.label.toUpperCase()}</span></h3>
            <button id="btn-copy-times" class="btn btn-secondary btn-sm" style="padding: 4px 8px; font-size: 0.75rem;">Kopiuj AOS/LOS</button>
        </div>

        <div class="pass-details-grid">
            <div class="detail-item">
                <span class="label">AOS (Start)</span>
                <span class="value">${Formatters.formatDate(pass.aos, useLocalTime)}</span>
            </div>
            <div class="detail-item">
                <span class="label">LOS (Koniec)</span>
                <span class="value">${Formatters.formatDate(pass.los, useLocalTime)}</span>
            </div>
            <div class="detail-item">
                <span class="label">Czas trwania</span>
                <span class="value">${Formatters.formatDuration(pass.duration)}</span>
            </div>
            <div class="detail-item">
                <span class="label">Max Elewacja</span>
                <span class="value">${Formatters.formatAngle(pass.maxElevation)} o ${Formatters.formatTimeOnly(pass.timeOfMaxElevation, useLocalTime)}</span>
            </div>
            <div class="detail-item">
                <span class="label">Azymut (AOS -> LOS)</span>
                <span class="value">${Formatters.formatAngle(pass.aosAzimuth)} -> ${Formatters.formatAngle(pass.losAzimuth)}</span>
            </div>
            <div class="detail-item">
                <span class="label">Min. Odległość</span>
                <span class="value">${Formatters.formatDistance(pass.minRange)}</span>
            </div>
        </div>

        <div style="margin-top: 16px;">
            <span class="detail-item label" style="margin-bottom: 8px;">Profil elewacji:</span>
            <div class="chart-container">
                <canvas id="pass-chart"></canvas>
            </div>
        </div>
    `;

    els.passDetailsContainer.innerHTML = html;

    // Draw chart
    UIChart.render('pass-chart', pass);

    // Copy times button
    document.getElementById('btn-copy-times').addEventListener('click', () => {
        const txt = `AOS: ${Formatters.formatDate(pass.aos, useLocalTime)}\nLOS: ${Formatters.formatDate(pass.los, useLocalTime)}`;
        navigator.clipboard.writeText(txt).then(() => {
            alert('Skopiowano do schowka!');
        });
    });
}

els.btnExportCsv.addEventListener('click', () => {
    const passes = AppState.results.passes;
    if (passes.length === 0) return;

    let csv = 'Start,Koniec,CzasTrwania_s,MaxElewacja_deg,AzWejscia_deg,AzWyjscia_deg,Jakosc\n';

    passes.forEach(p => {
        csv += `${p.aos.toISOString()},${p.los.toISOString()},${p.duration.toFixed(0)},${p.maxElevation.toFixed(2)},${p.aosAzimuth.toFixed(2)},${p.losAzimuth.toFixed(2)},${p.quality.label}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "passes.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});

// Set default preset on load
window.addEventListener('DOMContentLoaded', () => {
    els.gsPreset.dispatchEvent(new Event('change'));
});
