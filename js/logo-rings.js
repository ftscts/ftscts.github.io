(() => {
  const canvas = document.querySelector('#logo-rings');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, raf = 0, last = 0;
  const rings = [
    { angle: -0.56, color: '255,45,65', glow: '255,0,45', speed: 0.00042, phase: 0.1 },
    { angle: 0.56, color: '45,220,255', glow: '0,190,255', speed: -0.00036, phase: 0.62 }
  ];
  const sparkles = Array.from({length: 130}, (_, i) => ({
    ring: i % 2, t: Math.random() * Math.PI * 2,
    off: (Math.random() - 0.5) * 34, r: Math.random() * 2.2 + 0.5,
    tw: Math.random() * Math.PI * 2
  }));
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.25);
    w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function geometry() {
    const mobile = w <= 860;
    return mobile
      ? { cx: w * 0.5, cy: h * 0.31, rx: Math.min(w * 0.44, 360), ry: Math.min(w * 0.20, 165) }
      : { cx: w * 0.255, cy: h * 0.50, rx: Math.min(w * 0.235, 430), ry: Math.min(h * 0.20, 195) };
  }
  function point(g, ring, t, off = 0) {
    const x = (g.rx + off) * Math.cos(t), y = (g.ry + off * 0.45) * Math.sin(t);
    const c = Math.cos(ring.angle), s = Math.sin(ring.angle);
    return [g.cx + x * c - y * s, g.cy + x * s + y * c];
  }
  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    const g = geometry();
    ctx.globalCompositeOperation = 'lighter';
    for (const ring of rings) {
      for (const [width, alpha, blur] of [[13, .10, 24], [6, .22, 14], [2.4, .78, 7]]) {
        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const [x, y] = point(g, ring, i / 180 * Math.PI * 2);
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${ring.color},${alpha})`;
        ctx.lineWidth = width; ctx.shadowColor = `rgba(${ring.glow},.9)`; ctx.shadowBlur = blur;
        ctx.stroke();
      }
      // cometas com rastro
      for (let head = 0; head < 2; head++) {
        const base = ring.phase * Math.PI * 2 + head * Math.PI + now * ring.speed;
        for (let k = 0; k < 42; k++) {
          const fade = 1 - k / 42;
          const [x, y] = point(g, ring, base - Math.sign(ring.speed) * k * 0.018);
          ctx.beginPath(); ctx.arc(x, y, 1 + 5.5 * fade, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${ring.color},${0.05 + 0.75 * fade})`;
          ctx.shadowColor = `rgba(${ring.glow},1)`; ctx.shadowBlur = 16 * fade; ctx.fill();
        }
        const [x, y] = point(g, ring, base);
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.shadowBlur = 22; ctx.fill();
      }
    }
    for (const s of sparkles) {
      const ring = rings[s.ring];
      const [x, y] = point(g, ring, s.t + now * ring.speed * 0.35, s.off);
      const a = 0.25 + 0.75 * Math.abs(Math.sin(now * 0.002 + s.tw));
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ring.color},${a})`; ctx.shadowColor = `rgba(${ring.glow},1)`; ctx.shadowBlur = 10; ctx.fill();
    }
    ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over';
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (now - last < 33) return;
    last = now; draw(now);
  }
  resize(); draw(performance.now());
  addEventListener('resize', () => { resize(); draw(performance.now()); }, {passive: true});
  if (!reduced) raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden && !reduced) raf = requestAnimationFrame(loop);
  });
})();
