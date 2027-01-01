// Still wet pavement photo plus fine, depth-scaled rain and small impact details.
export function createWetGround(source) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 155; // source rows 745-900
  const pavement = canvas.getContext('2d');
  const random = Math.random;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const makeGroundY = () => 765 + random() * 130;
  const drops = Array.from({ length: 300 }, () => {
    const baseLength = 15 + random() * 25;
    const groundY = makeGroundY();
    return {
      x: random() * 1600,
      y: random() * Math.min(765, groundY),
      baseLength,
      speed: 150 + random() * 330,
      baseOpacity: 0.1 + random() * 0.2,
      slant: 0.1 + random() * 0.1,
      groundY,
      width: 0.85 + random() * 0.15,
    };
  });
  const splashes = [];
  const ripples = [];
  let lastFrame = 0;

  function update(_time, src = source) {
    if (!pavement || !src) return false;
    try {
      pavement.clearRect(0, 0, canvas.width, canvas.height);
      pavement.drawImage(src, 0, 745, 1600, 155, 0, 0, 1600, 155);
      return true;
    } catch {
      return false;
    }
  }

  function rain(ctx) {
    const now = performance.now();
    const dt = lastFrame ? clamp((now - lastFrame) / 1000, 0, 0.05) : 1 / 60;
    lastFrame = now;

    for (const drop of drops) {
      const oldBottom = drop.y + drop.baseLength;
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * drop.slant * dt;
      const newBottom = drop.y + drop.baseLength;

      if (oldBottom < drop.groundY && newBottom >= drop.groundY) {
        const count = 2 + Math.floor(random() * 3);
        for (let i = 0; i < count; i++) {
          splashes.push({
            x: drop.x + (random() - 0.5) * 5,
            y: drop.groundY,
            vx: (random() - 0.5) * 22,
            vy: -(32 + random() * 48),
            age: 0,
            duration: 0.2,
            opacity: 0.12 + random() * 0.13,
          });
        }
        if (random() < 0.55) {
          ripples.push({ x: drop.x, y: drop.groundY, age: 0, duration: 0.42 });
        }
      }

      if (drop.y > 910) {
        drop.groundY = makeGroundY();
        drop.y = -drop.baseLength - random() * 160;
        drop.x = random() * 1800;
        drop.speed = 150 + random() * 330;
        drop.baseLength = 15 + random() * 25;
        drop.baseOpacity = 0.1 + random() * 0.2;
        drop.slant = 0.1 + random() * 0.1;
      }

      const depth = clamp((drop.y + 100) / 900, 0, 1);
      const length = drop.baseLength * (0.42 + depth * 0.58);
      const opacity = drop.baseOpacity * (0.75 + depth * 0.25);
      ctx.strokeStyle = `rgba(190,210,230,${opacity})`;
      ctx.lineWidth = drop.width;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - length * drop.slant, drop.y + length);
      ctx.stroke();
    }

    for (let i = splashes.length - 1; i >= 0; i--) {
      const splash = splashes[i];
      splash.age += dt;
      if (splash.age >= splash.duration) {
        splashes.splice(i, 1);
        continue;
      }
      splash.vy += 260 * dt;
      splash.x += splash.vx * dt;
      splash.y += splash.vy * dt;
      const alpha = splash.opacity * (1 - splash.age / splash.duration);
      ctx.fillStyle = `rgba(220,230,238,${alpha})`;
      ctx.fillRect(splash.x, splash.y, 0.9, 0.9);
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const ripple = ripples[i];
      ripple.age += dt;
      if (ripple.age >= ripple.duration) {
        ripples.splice(i, 1);
        continue;
      }
      const progress = ripple.age / ripple.duration;
      ctx.beginPath();
      ctx.ellipse(ripple.x, ripple.y, 1.5 + progress * 8, 0.45 + progress * 1.8, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(210,225,238,${0.12 * (1 - progress)})`;
      ctx.lineWidth = 0.55;
      ctx.stroke();
    }
  }

  update(0, source);
  return { canvas, update, rain };
}
