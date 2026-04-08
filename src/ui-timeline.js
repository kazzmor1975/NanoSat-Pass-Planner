import { Formatters } from './formatters.js';

export const UITimeline = {
  render(containerId, passes, timeRange, useLocalTime, onPassClick) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!passes || passes.length === 0) {
      container.innerHTML = '';
      return;
    }

    const totalDurationMs = timeRange.end.getTime() - timeRange.start.getTime();

    let html = `
      <div class="timeline-container">
        <div class="timeline-axis">
           <span class="timeline-label start">${Formatters.formatTimeOnly(timeRange.start, useLocalTime)}</span>
           <span class="timeline-label end">${Formatters.formatTimeOnly(timeRange.end, useLocalTime)}</span>
        </div>
        <div class="timeline-track">
    `;

    passes.forEach((pass, index) => {
      const startOffsetMs = pass.aos.getTime() - timeRange.start.getTime();
      const passDurationMs = pass.los.getTime() - pass.aos.getTime();

      const leftPercent = Math.max(0, Math.min(100, (startOffsetMs / totalDurationMs) * 100));
      const widthPercent = Math.max(0.5, Math.min(100 - leftPercent, (passDurationMs / totalDurationMs) * 100));

      const qClass = `timeline-pass quality-${pass.quality.label}`;
      const title = `Pass ${index + 1}: Max El ${pass.maxElevation.toFixed(1)}° (${pass.quality.label})`;

      html += `
        <div class="${qClass}"
             style="left: ${leftPercent}%; width: ${widthPercent}%;"
             title="${title}"
             data-index="${index}"
             tabindex="0">
        </div>
      `;
    });

    html += `
        </div>
      </div>
    `;

    container.innerHTML = html;

    // Attach events
    const blocks = container.querySelectorAll('.timeline-pass');
    blocks.forEach(block => {
      block.addEventListener('click', () => {
        const index = parseInt(block.getAttribute('data-index'), 10);
        onPassClick(index);
      });

      block.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              block.click();
          }
      });
    });
  }
};
