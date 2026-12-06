(() => {
  const canvas = document.querySelector('.work-arcs');
  const context = canvas.getContext('2d');
  if (!context) return;

  const control = document.querySelector('.arc-playback');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // A positive advance moves down the visible left edge of a ring.
  const rings = [
    { left: .08, centerY: .30, direction: 1 },
    { left: .31, centerY: .20, direction: -1 },
    { left: .54, centerY: .12, direction: 1 }
  ];
  let width = 0, height = 0, elapsed = 0, lastTime = 0, frame = 0;
  let paused = false, inView = false;

  function draw() {
    context.clearRect(0, 0, width, height);
    const compact = width < 320;
    const tickLength = compact ? 6 : 12;
    const tickSpacing = compact ? 11 : 17;
    // On narrow screens a wider radius keeps all three arcs within the header.
    const radius = Math.max(height * 1.13, height * height / width);
    const innerRadius = radius - tickLength;
    const tickCount = Math.round(2 * Math.PI * radius / tickSpacing);
    const step = 2 * Math.PI / tickCount;
    const speed = (compact ? 25 : 44) * (reducedMotion.matches ? .36 : 1);
    const phase = (elapsed * speed / radius) % step;
    context.strokeStyle = '#777772';
    context.lineWidth = compact ? 1 : 1.35;
    context.beginPath();

    for (const ring of rings) {
      const centerX = width * ring.left + radius;
      const centerY = height * ring.centerY;
      const startAngle = Math.asin(Math.max(-1, -centerY / innerRadius));
      const endAngle = Math.asin(Math.min(1, (height - centerY) / innerRadius));
      const offset = ring.direction * phase;
      const first = Math.ceil((startAngle - offset) / step);
      const last = Math.floor((endAngle - offset) / step);
      for (let index = first; index <= last; index++) {
        const angle = index * step + offset;
        const cos = Math.cos(angle), sin = Math.sin(angle);
        context.moveTo(centerX - radius * cos, centerY + radius * sin);
        context.lineTo(centerX - innerRadius * cos, centerY + innerRadius * sin);
      }
    }
    context.stroke();
  }

  function animate(now) {
    if (lastTime) elapsed += Math.min(now - lastTime, 64) / 1000;
    lastTime = now;
    draw();
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (inView && !document.hidden && !paused && width && height) frame = requestAnimationFrame(animate);
  }
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (width && height) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      draw();
    }
    sync();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  control.hidden = false;
  control.addEventListener('click', () => {
    paused = !paused;
    const label = paused ? '播放弧线动效' : '暂停弧线动效';
    control.setAttribute('aria-label', label);
    control.title = label;
    control.dataset.paused = String(paused);
    sync();
  });
})();
