export const UIChart = {
  render(canvasId, pass) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!pass || !pass.points || pass.points.length === 0) {
      return;
    }

    const padding = 30;
    const width = canvas.width - padding * 2;
    const height = canvas.height - padding * 2;

    const points = pass.points;
    const startTime = points[0].time.getTime();
    const endTime = points[points.length - 1].time.getTime();
    const duration = endTime - startTime;

    // Max elevation for Y scaling (fixed to 90 for context, or dynamic)
    const maxY = 90;

    // Helper to map data to canvas coordinates
    const mapX = (t) => padding + ((t.getTime() - startTime) / duration) * width;
    const mapY = (el) => canvas.height - padding - (el / maxY) * height;

    // Draw axes
    ctx.beginPath();
    ctx.strokeStyle = '#cbd5e1'; // slate-300
    ctx.lineWidth = 1;
    // Y axis
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    // X axis
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();

    // Draw reference lines (e.g. 30 deg, 60 deg)
    ctx.beginPath();
    ctx.strokeStyle = '#e2e8f0'; // slate-200
    ctx.setLineDash([5, 5]);
    [30, 60].forEach(el => {
        const y = mapY(el);
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
    });
    ctx.stroke();
    ctx.setLineDash([]); // reset

    // Draw Y labels
    ctx.fillStyle = '#64748b'; // slate-500
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'right';
    [0, 30, 60, 90].forEach(el => {
        ctx.fillText(`${el}°`, padding - 5, mapY(el) + 3);
    });

    // Draw X labels (start and end)
    ctx.textAlign = 'left';
    ctx.fillText('AOS', padding, canvas.height - padding + 15);
    ctx.textAlign = 'right';
    ctx.fillText('LOS', canvas.width - padding, canvas.height - padding + 15);

    // Draw elevation curve
    ctx.beginPath();
    ctx.strokeStyle = '#3b82f6'; // blue-500
    ctx.lineWidth = 2;

    // Fill background
    ctx.moveTo(mapX(points[0].time), mapY(0));

    points.forEach((p, i) => {
        if (i === 0) {
            ctx.lineTo(mapX(p.time), mapY(p.elevation));
        } else {
            ctx.lineTo(mapX(p.time), mapY(p.elevation));
        }
    });

    ctx.lineTo(mapX(points[points.length-1].time), mapY(0));

    // Fill
    ctx.fillStyle = 'rgba(59, 130, 246, 0.1)'; // blue-500 with opacity
    ctx.fill();

    // Stroke
    ctx.beginPath();
    points.forEach((p, i) => {
        if (i === 0) {
            ctx.moveTo(mapX(p.time), mapY(p.elevation));
        } else {
            ctx.lineTo(mapX(p.time), mapY(p.elevation));
        }
    });
    ctx.stroke();

    // Draw point at max elevation
    const maxPoint = points.reduce((prev, current) => (prev.elevation > current.elevation) ? prev : current);
    ctx.beginPath();
    ctx.arc(mapX(maxPoint.time), mapY(maxPoint.elevation), 4, 0, 2 * Math.PI);
    ctx.fillStyle = '#ef4444'; // red-500
    ctx.fill();
  }
};
