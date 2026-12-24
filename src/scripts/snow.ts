/**
 * Accueil : quelques flocons qui tombent lentement devant la rivière (activés dans Sanity : « Page d'accueil » → « Mode hiver »).
 * Points doux bleu pâle, qui se lisent sur le papier comme sur l'eau. Quelques cristaux dessinés au trait.
 */
export {};

interface Flake {
  x: number;
  y: number;
  /** profondeur, de 0 (loin : petit, lent, pâle) à 1 (près) */
  z: number;
  r: number;
  vy: number;
  sway: number;
  freq: number;
  phase: number;
  spin: number;
  /** écart dû au curseur : il se creuse et se résorbe en douceur */
  dx: number;
  dy: number;
  crystal: boolean;
}

const canvas = document.querySelector<HTMLCanvasElement>('[data-snow]');
const ctx = canvas?.getContext('2d');
// « réduire les animations » : pas de neige
if (canvas && ctx && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const SPRITE = 64;
  const sprite = (draw: (c: CanvasRenderingContext2D) => void) => {
    const el = document.createElement('canvas');
    el.width = el.height = SPRITE;
    const c = el.getContext('2d')!;
    c.translate(SPRITE / 2, SPRITE / 2);
    draw(c);
    return el;
  };
  const dot = sprite((c) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, SPRITE / 2);
    g.addColorStop(0, 'rgba(178, 207, 248, 1)');
    g.addColorStop(0.45, 'rgba(178, 207, 248, 0.95)');
    g.addColorStop(1, 'rgba(178, 207, 248, 0)');
    c.fillStyle = g;
    c.fillRect(-SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
  });
  const crystal = sprite((c) => {
    c.strokeStyle = '#8fb5f0';
    c.lineWidth = 4;
    c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -28);
      c.moveTo(-8, -25);
      c.lineTo(0, -17);
      c.lineTo(8, -25);
      c.stroke();
      c.rotate(Math.PI / 3);
    }
  });

  // le curseur écarte à peine les flocons proches, comme un souffle
  const RADIUS = 120;
  const PUSH = 16;
  const pointer = { x: -9999, y: -9999 };

  let w = 0;
  let h = 0;
  let dpr = 1;
  let flakes: Flake[] = [];
  let raf = 0;
  let last = 0;
  let t = 0;

  const make = (): Flake => {
    const z = Math.random() ** 1.6; // surtout des flocons lointains
    const isCrystal = z > 0.35 && Math.random() < 0.3;
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      z,
      r: isCrystal ? 5 + z * 3.5 : 2 + z * 3.4,
      vy: 14 + z * 26,
      sway: 8 + Math.random() * 16,
      freq: 0.25 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.5,
      dx: 0,
      dy: 0,
      crystal: isCrystal,
    };
  };

  const resize = () => {
    const pw = w;
    const ph = h;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // les flocons déjà là gardent leur place relative
    if (pw && ph) {
      for (const f of flakes) {
        f.x *= w / pw;
        f.y *= h / ph;
      }
    }
    const count = Math.max(24, Math.min(90, Math.round((w * h) / 15000)));
    flakes = flakes.slice(0, count);
    while (flakes.length < count) flakes.push(make());
  };

  const frame = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    t += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const wind = 5 + Math.sin(t * 0.13) * 7; // une brise qui va et vient
    const ease = 1 - Math.exp(-dt * 2.5);
    for (const f of flakes) {
      f.y += f.vy * dt;
      f.x += wind * (0.4 + f.z) * dt;
      if (f.y > h + 12) {
        f.y = -12;
        f.x = Math.random() * w;
      }
      if (f.x > w + 30) f.x = -30;
      else if (f.x < -30) f.x = w + 30;
      const x0 = f.x + Math.sin(t * f.freq + f.phase) * f.sway;
      const px = x0 - pointer.x;
      const py = f.y - pointer.y;
      const d = Math.hypot(px, py) || 1;
      const push = d < RADIUS ? (1 - d / RADIUS) * PUSH * (0.5 + f.z * 0.5) : 0;
      f.dx += ((px / d) * push - f.dx) * ease;
      f.dy += ((py / d) * push - f.dy) * ease;
      const x = x0 + f.dx;
      const y = f.y + f.dy;
      // le flocon s'efface en approchant du bas, là où se trouvent les textes
      const fade = Math.max(0, Math.min(1, (h - f.y) / (h * 0.22)));
      ctx.globalAlpha = (0.5 + f.z * 0.4) * fade;
      if (f.crystal) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(f.phase + t * f.spin);
        ctx.drawImage(crystal, -f.r, -f.r, f.r * 2, f.r * 2);
        ctx.restore();
      } else ctx.drawImage(dot, x - f.r, y - f.r, f.r * 2, f.r * 2);
    }
    raf = requestAnimationFrame(frame);
  };

  const sync = () => {
    cancelAnimationFrame(raf);
    last = 0;
    if (!document.hidden) raf = requestAnimationFrame(frame);
  };

  resize();
  new ResizeObserver(resize).observe(canvas);
  // souris seulement : au doigt, le dernier point touché resterait actif
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
  });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.x = pointer.y = -9999;
  });
  document.addEventListener('visibilitychange', sync);
  sync();
  canvas.classList.add('is-on');
}
