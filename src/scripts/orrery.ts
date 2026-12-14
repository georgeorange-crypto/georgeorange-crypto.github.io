import score from '../data/melody.json';
// Orthographic projection in a 600-unit square. Positive Z faces the viewer.
// All orbits share the rotation of the instrument. Each has its own inclination.
const { sin, cos, PI } = Math;
const tau = PI * 2;
type Point = [number, number, number];
type Ring = [number, number, number, number, number, number, number];
// radius, inclination, position angle, orbital phase, satellite size, speed, palette
const orbits: Ring[][] = [
  [
    [188, 0.2, -0.42, 3.5, 16, 0.049, 0],
    [174, 1.18, 1.04, 4.62, 8, 0.084, 1],
    [274, 1.34, -0.42, 0.51, 12, 0.034, 2],
    [134, 0.64, -0.76, 1.34, 9, 0.062, 0],
    [102, 1.03, 0.41, 3.41, 5, 0.145, 1],
    [202, 1.41, -0.45, 2.93, 4, 0.046, 2],
  ],
  [
    [188, 0.18, 0.28, 1.92, 12, 0.059, 0],
    [198, 1.03, -0.84, 1.49, 18, 0.04, 1],
    [276, 1.31, 0.23, 2.83, 10, 0.052, 2],
    [155, 1.2, 0.36, 1, 8, 0.078, 1],
    [128, 1.05, 0.53, 2.58, 5, 0.102, 0],
    [95, 0.91, 0.71, 3.74, 4, 0.12, 2],
  ],
  [
    [188, 0.12, -0.38, 1.7, 13, 0.039, 0],
    ...Array.from({ length: 5 }, (_, i): Ring => [172, 1.15, (PI * i) / 5, 2.87, 6 + i, 0.062, i % 3]),
  ],
];

function project(
  r: number,
  angle: number,
  tilt: number,
  turn: number,
  yaw: number,
  pitch: number,
): Point {
  const a = r * cos(angle),
    b = r * sin(angle) * cos(tilt),
    c = r * sin(angle) * sin(tilt);
  const x = a * cos(turn) - b * sin(turn),
    y = a * sin(turn) + b * cos(turn);
  const z = c * cos(yaw) - x * sin(yaw);
  return [x * cos(yaw) + c * sin(yaw), y * cos(pitch) - z * sin(pitch), z * cos(pitch) + y * sin(pitch)];
}

// A seeded stipple is cached on each globe. No image downloads or GPU context.
function globe(index: number, dark: boolean) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 320;
  const g = tile.getContext('2d')!;
  const colors = [
    ['#f6dcac', '#ac8757', '#583927'],
    ['#f4a366', '#d95a35', '#a52f1a'],
    ['#b5c6c6', '#4b6066', '#15242a'],
    dark ? ['#fff6da', '#ffce95', '#d47658'] : ['#ffae61', '#ed6337', '#c13621'],
    ['#c1dbdb', '#47819a', '#1d3c57'],
    ['#f4cc99', '#ce7557', '#782934'],
  ][index];
  const gradient = g.createRadialGradient(86, 63, 0, 126, 112, 211);
  colors.forEach((color, i) => gradient.addColorStop(i / 2, color));
  g.fillStyle = gradient;
  g.fillRect(0, 0, 320, 320);
  const data = g.getImageData(0, 0, 320, 320);
  let seed = 2187;
  for (let p = 0; p < data.data.length; p += 4) {
    seed = (seed * 16807) % 2147483647;
    const noise = (seed / 2147483647 - 0.5) * 67;
    for (let i = 0; i < 3; i++) data.data[p + i] += noise;
  }
  g.putImageData(data, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  g.beginPath();
  g.arc(160, 160, 159, 0, tau);
  g.fill();
  return tile;
}

export function instrument(canvas: HTMLCanvasElement, audio: HTMLAudioElement, signal: AbortSignal) {
  const ctx = canvas.getContext('2d');
  const motion = document.querySelector<HTMLButtonElement>('[data-motion]')!;
  if (!ctx) {
    motion.hidden = true;
    return;
  }
  canvas.hidden = false;
  canvas.previousElementSibling?.setAttribute('hidden', '');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const c = ctx;
  let angle = 0,
    tilt = 0,
    time = 0,
    scene = 0,
    paused = reduced.matches,
    visible = true;
  let dragging = false,
    lastX = 0,
    lastY = 0,
    frame = 0,
    last = 0,
    dark = false;
  let tiles: HTMLCanvasElement[] = [];
  const on = { signal };

  function stroke(path: Path2D, width: number, color: string, alpha = 1) {
    c.globalAlpha = alpha;
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(path);
  }
  function line(x: number, y: number, u: number, v: number, width: number, color: string, alpha = 1) {
    const p = new Path2D();
    p.moveTo(x, y);
    p.lineTo(u, v);
    stroke(p, width, color, alpha);
  }
  function ring(radius: number, width: number, color: string, opacity: number) {
    const p = new Path2D();
    p.arc(0, 0, radius, 0, tau);
    stroke(p, width, color, opacity);
  }
  function draw() {
    const night = document.documentElement.dataset.theme === 'dark';
    if (tiles.length === 0 || night !== dark) {
      dark = night;
      tiles = Array.from({ length: 6 }, (_, i) => globe(i, dark));
    }
    const ink = dark ? '#f7ead1' : '#343e3c',
      brass = dark ? '#edc68b' : '#976a39';
    const red = dark ? '#ffb38d' : '#ad4025';
    c.setTransform(canvas.width / 600, 0, 0, canvas.height / 600, canvas.width / 2, canvas.height / 2);
    c.clearRect(-300, -300, 600, 600);
    const glow = c.createRadialGradient(0, 0, 30, 0, 0, 235);
    glow.addColorStop(0, dark ? '#edad794d' : '#ffd58b85');
    glow.addColorStop(1, '#ffdfad00');
    c.globalAlpha = 1;
    c.fillStyle = glow;
    c.fillRect(-240, -240, 480, 480);

    // Fixed celestial dial, four cardinal points and engraved five-degree divisions.
    ring(206, 0.72, brass, 0.72);
    ring(211, 0.54, brass, 0.68);
    ring(151, 0.64, ink, 0.4);
    ring(79, 0.7, brass, 0.65);
    c.setLineDash([2, 5]);
    ring(224, 0.8, ink, 0.48);
    ring(117, 0.85, brass, 0.78);
    line(0, -265, 0, 259, 0.8, ink, 0.58);
    line(-246, 0, 246, 0, 0.7, ink, 0.48);
    c.setLineDash([]);
    const short = new Path2D(),
      long = new Path2D();
    for (let i = 0; i < 360; i += 2) {
      const path = i % 10 ? short : long;
      const x = cos((i * PI) / 180),
        y = sin((i * PI) / 180),
        r = i % 10 ? 202 : i % 30 ? 198 : 193;
      path.moveTo(x * r, y * r);
      path.lineTo(x * 206, y * 206);
    }
    stroke(short, 0.74, ink, 0.65);
    stroke(long, 1, brass, 0.93);
    for (let i = 0; i < 4; i++) {
      c.save();
      c.rotate((i * PI) / 2);
      c.globalAlpha = 1;
      c.fillStyle = i === 0 ? red : ink;
      const k = i === 0 ? 1.45 : 0.85;
      c.translate(0, -224);
      c.scale(k, k);
      c.fill(new Path2D('M0 -11 Q1 -1 7 0 Q1 1 0 11 Q-1 1 -7 0 Q-1 -1 0 -11'));
      c.restore();
    }
    const yaw = angle + sin(time * 0.087) * 0.075,
      pitch = tilt + sin(time * 0.063) * 0.05;
    const tracks = orbits[scene].map(([r, inc, turn, start, size, speed, palette], index) => {
      const p = (a: number) => project(r, a, inc, turn, yaw, pitch);
      const paths = [new Path2D(), new Path2D()];
      let before = p(0);
      for (let i = 1; i <= 180; i++) {
        const now = p((tau * i) / 180);
        const side = now[2] >= 0 ? 1 : 0;
        const path = paths[side];
        if (i === 1 || before[2] >= 0 !== now[2] >= 0) path.moveTo(before[0], before[1]);
        path.lineTo(now[0], now[1]);
        before = now;
      }
      return { paths, center: p(start + time * speed), size, palette, index };
    });
    function layer(side: number) {
      for (const { paths, index } of tracks) {
        if (index === 4) c.setLineDash([4, 3]);
        stroke(
          paths[side],
          index === 2 ? 1.45 : index === 1 ? 1.15 : 0.94,
          index % 2 ? brass : ink,
          side ? 0.88 : 0.55,
        );
        c.setLineDash([]);
      }
      for (const {
        center: [x, y, z],
        size: r,
        palette,
        index,
      } of tracks) {
        if ((z >= 0 ? 1 : 0) !== side) continue;
        c.globalAlpha = 1;
        c.drawImage(tiles[palette], x - r, y - r, r * 2, r * 2);
        if (index === 0 || index === 2) {
          c.save();
          c.translate(x, y);
          ring(r + 4, 0.83, ink, 0.7);
          c.restore();
        }
      }
    }
    layer(0);
    // A long breath every bar of the score, only while the user is listening.
    const phase = (Math.max(0, audio.currentTime - 0.13) * tau) / score[scene].bar;
    const radius = 56 + (!paused && !audio.paused ? 2 * (1 - cos(phase)) : 0);
    c.globalAlpha = 1;
    c.drawImage(tiles[scene + 3], -radius, -radius, 2 * radius, 2 * radius);
    ring(radius + 5, 0.8, red, 0.62);
    layer(1);
  }
  function loop(now: number) {
    if (!last || now - last >= 1000 / 24) {
      time += Math.min((now - (last || now)) / 1000, 0.08);
      last = now;
      draw();
    }
    frame = requestAnimationFrame(loop);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last = 0;
    motion.classList.toggle('still', paused);
    const zh = document.documentElement.lang.startsWith('zh');
    motion.setAttribute(
      'aria-label',
      paused ? (zh ? '继续动画' : 'Resume motion') : zh ? '暂停动画' : 'Pause motion',
    );
    if (visible && !document.hidden && !paused && !dragging) frame = requestAnimationFrame(loop);
    draw();
  }
  function position() {
    canvas.setAttribute('aria-valuenow', String(Math.round(((((angle * 180) / PI) % 360) + 360) % 360)));
    draw();
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary) return;
      canvas.setPointerCapture(e.pointerId);
      lastX = e.clientX;
      lastY = e.clientY;
      dragging = true;
      schedule();
    },
    on,
  );
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!dragging || !e.isPrimary) return;
      angle += ((e.clientX - lastX) * tau) / canvas.clientWidth;
      tilt += ((e.clientY - lastY) * tau) / canvas.clientWidth;
      lastX = e.clientX;
      lastY = e.clientY;
      position();
    },
    on,
  );
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      dragging = false;
      schedule();
    },
    on,
  );
  canvas.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Home' || e.key === 'End') {
        angle = tilt = 0;
      } else if (['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp'].includes(e.key)) {
        angle += ['ArrowLeft', 'ArrowDown'].includes(e.key) ? -PI / 18 : PI / 18;
      } else return;
      e.preventDefault();
      position();
    },
    on,
  );
  motion.addEventListener(
    'click',
    () => {
      paused = !paused;
      schedule();
    },
    on,
  );
  reduced.addEventListener(
    'change',
    () => {
      paused = reduced.matches;
      schedule();
    },
    on,
  );
  document.addEventListener('visibilitychange', schedule, on);
  const resize = new ResizeObserver(() => {
    const w = Math.min(
      1520,
      Math.round(canvas.clientWidth * Math.max(1.5, Math.min(devicePixelRatio, 2))),
    );
    canvas.width = canvas.height = w;
    draw();
  });
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(canvas);
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
  });
  return (i: number) => {
    if (scene !== i) {
      angle = tilt = 0;
      scene = i;
      position();
    }
    schedule();
  };
}
