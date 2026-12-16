// Cubo arrastrable: gira hacia donde lo sueltas con inercia y en ~3 s vuelve a su giro normal.
(() => {
  const cubo = document.querySelector('.cube');
  if (!cubo) return;
  const BASE_X = -24, BASE_VY = 360 / 14;          // grados/s del giro normal (14 s por vuelta)
  let rx = BASE_X, ry = 0, vx = 0, vy = BASE_VY;  // ángulos y velocidades en grados/s
  let arrastrando = false, px = 0, py = 0, pt = 0, ultimo = performance.now();

  cubo.style.animation = 'none';
  const pinta = () => { cubo.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; };

  function paso(t) {
    const dt = Math.min((t - ultimo) / 1000, 0.05);
    ultimo = t;
    if (!arrastrando) {
      const k = 1 - Math.exp(-dt / 0.9);            // ~3 s hasta casi el giro normal
      vx += (0 - vx) * k;
      vy += (BASE_VY - vy) * k;
      rx += vx * dt;
      ry += vy * dt;
      if (Math.abs(vx) < 20) rx += ((((BASE_X - rx) % 360) + 540) % 360 - 180) * k;   // al frenar, vuelve a la inclinación por el camino corto
      ry %= 360;
    }
    pinta();
    requestAnimationFrame(paso);
  }

  cubo.addEventListener('pointerdown', e => {
    arrastrando = true; px = e.clientX; py = e.clientY; pt = e.timeStamp;
    vx = vy = 0;
    cubo.setPointerCapture(e.pointerId);
    cubo.classList.add('arrastrando');
  });
  cubo.addEventListener('pointermove', e => {
    if (!arrastrando) return;
    const dx = e.clientX - px, dy = e.clientY - py, dt = Math.max((e.timeStamp - pt) / 1000, 0.008);
    ry += dx * 0.6; rx -= dy * 0.6;
    vy = vy * 0.5 + (dx * 0.6 / dt) * 0.5;          // velocidad suavizada para el lanzamiento
    vx = vx * 0.5 + (-dy * 0.6 / dt) * 0.5;
    px = e.clientX; py = e.clientY; pt = e.timeStamp;
  });
  const suelta = e => {
    if (!arrastrando) return;
    arrastrando = false;
    cubo.classList.remove('arrastrando');
    if (e.timeStamp - pt > 80) { vx = 0; vy = 0; }   // se quedó quieto antes de soltar: sin lanzamiento
    const tope = 900;
    vx = Math.max(-tope, Math.min(tope, vx));
    vy = Math.max(-tope, Math.min(tope, vy));
  };
  cubo.addEventListener('pointerup', suelta);
  cubo.addEventListener('pointercancel', suelta);
  requestAnimationFrame(paso);
})();
