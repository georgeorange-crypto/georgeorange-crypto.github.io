import { movements } from '../data/edition';

let scene = 0;
let lifetime: AbortController;
let volume = 0.6;

export function mount() {
  lifetime?.abort();
  lifetime = new AbortController();
  const { signal } = lifetime;
  const on = { signal };
  document.addEventListener('astro:before-swap', () => lifetime.abort(), { signal, once: true });
  const root = document.documentElement;
  const zh = root.lang.startsWith('zh');
  const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
    document.querySelector<T>(selector)!;
  const audio = get<HTMLAudioElement>('#soundtrack');
  const listen = get('[data-listen]');
  const options = get('[data-options]');
  const player = get('#player');
  const position = get<HTMLInputElement>('[data-position]');
  const gain = get<HTMLInputElement>('[data-volume]');
  const menu = get('.menu');
  const nav = get('nav');
  const theme = get('.theme');
  let redraw: ((i: number) => void) | undefined;
  function setMenu(open: boolean) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('active', open);
    if (open) nav.querySelector('a')?.focus({ preventScroll: true });
  }
  function showPlayer(open: boolean) {
    options.setAttribute('aria-expanded', String(open));
    listen.setAttribute('aria-expanded', String(open));
    player.hidden = !open;
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('active')), on);
  document.addEventListener(
    'click',
    (e) => {
      const target = e.target as Element;
      if (!target.closest('.music')) showPlayer(false);
      if (!target.closest('.menu')) setMenu(false);
    },
    on,
  );
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape') return;
      if (!player.hidden) {
        showPlayer(false);
        listen.focus();
      }
      if (nav.classList.contains('active')) {
        setMenu(false);
        menu.focus();
      }
    },
    on,
  );
  document.addEventListener(
    'focusin',
    (e) => {
      const target = e.target as Element;
      if (!target.closest('.music')) showPlayer(false);
      if (!target.closest('nav,.menu')) setMenu(false);
    },
    on,
  );
  theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  theme.addEventListener(
    'click',
    () => {
      const dark = root.dataset.theme !== 'dark';
      root.dataset.theme = dark ? 'dark' : 'light';
      theme.setAttribute('aria-pressed', String(dark));
      try {
        localStorage.setItem('theme', root.dataset.theme);
      } catch {}
      redraw?.(scene);
    },
    on,
  );
  const clock = get('time[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
    });
    const tick = () => {
      clock.textContent = fmt.format(new Date());
    };
    tick();
    const timer = setInterval(tick, 10000);
    signal.addEventListener('abort', () => clearInterval(timer));
  }
  const canvas = get<HTMLCanvasElement>('.orrery canvas');
  if (canvas && 'IntersectionObserver' in window && 'ResizeObserver' in window) {
    import('./orrery').then(({ instrument }) => {
      if (signal.aborted) return;
      redraw = instrument(canvas, audio, signal);
      redraw?.(scene);
    });
  } else if (canvas) get('[data-motion]').hidden = true;
  function playing() {
    document.querySelector('.music')!.classList.toggle('playing', !audio.paused);
    listen.setAttribute('aria-pressed', String(!audio.paused));
    document.querySelectorAll<HTMLElement>('[data-select]').forEach((el) => {
      if (!audio.paused && Number(el.dataset.select) === scene) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });
  }
  function progress() {
    const seconds = Math.floor(audio.currentTime);
    const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    position.value = String(audio.duration ? (audio.currentTime / audio.duration) * 1000 : 0);
    position.setAttribute('aria-valuetext', time);
    get('[data-time]').textContent = time;
    document.querySelectorAll<HTMLInputElement>('[data-seek]').forEach((input) => {
      const current = Number(input.dataset.seek) === scene;
      input.value = String(current ? Math.max(0, audio.currentTime - 0.17) : 0);
      input.closest('.part')?.classList.toggle('active', current && !audio.paused);
    });
  }
  function artwork() {
    const piece = movements[scene];
    document
      .querySelectorAll('[data-piece]')
      .forEach((el) => (el.textContent = zh ? piece.zh : piece.en));
    if (canvas) {
      get('[data-number]').textContent = '0' + (scene + 1);
      const images = document.querySelectorAll<HTMLImageElement>('.landscape img');
      const image = images[scene];
      const reveal = () => {
        if (images[scene] !== image || signal.aborted) return;
        images.forEach((img) => img.setAttribute('aria-hidden', String(img !== image)));
      };
      if (!image.src) image.src = image.dataset.src!;
      if (image.complete) reveal();
      else image.addEventListener('load', reveal, { once: true, signal });
      redraw?.(scene);
    }
    playing();
  }
  function play() {
    const src = '/music/' + movements[scene].id + '.mp3';
    if (audio.getAttribute('src') !== src) audio.src = src;
    get('[data-error]').hidden = true;
    audio.play().catch((error) => {
      if (error.name === 'AbortError' || signal.aborted) return;
      get('[data-error]').hidden = false;
      showPlayer(true);
      playing();
    });
  }
  function select(index: number, resume = !audio.paused) {
    scene = (index + movements.length) % movements.length;
    get('[data-error]').hidden = true;
    if (resume) play();
    else if (audio.hasAttribute('src')) {
      audio.removeAttribute('src');
      audio.load();
    }
    artwork();
    progress();
  }
  function toggle() {
    if (audio.paused) play();
    else audio.pause();
  }
  audio.volume = volume;
  gain.value = String(volume * 100);
  gain.addEventListener('input', () => (audio.volume = volume = gain.valueAsNumber / 100), on);
  position.addEventListener(
    'input',
    () => {
      if (audio.duration) audio.currentTime = (position.valueAsNumber * audio.duration) / 1000;
    },
    on,
  );
  listen.addEventListener(
    'click',
    () => {
      toggle();
      showPlayer(!audio.paused);
    },
    on,
  );
  options.addEventListener('click', () => showPlayer(player.hidden), on);
  get('[data-play]').addEventListener('click', toggle, on);
  get('[data-dismiss]').addEventListener(
    'click',
    () => {
      showPlayer(false);
      listen.focus();
    },
    on,
  );
  document
    .querySelectorAll<HTMLElement>('[data-step]')
    .forEach((el) => el.addEventListener('click', () => select(scene + Number(el.dataset.step)), on));
  document.querySelectorAll<HTMLElement>('[data-select]').forEach((el) =>
    el.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        const index = Number(el.dataset.select);
        if (scene === index) toggle();
        else select(index, true);
      },
      on,
    ),
  );
  document.querySelectorAll<HTMLInputElement>('[data-seek]').forEach((el) =>
    el.addEventListener(
      'input',
      () => {
        const i = Number(el.dataset.seek),
          target = el.valueAsNumber + 0.17;
        if (i !== scene || !audio.hasAttribute('src')) select(i, true);
        else if (audio.paused) play();
        audio.currentTime = target;
      },
      on,
    ),
  );
  audio.addEventListener('timeupdate', progress, on);
  audio.addEventListener('play', playing, on);
  audio.addEventListener('pause', playing, on);
  audio.addEventListener(
    'ended',
    () => {
      if (scene < movements.length - 1) select(scene + 1, true);
      else {
        audio.currentTime = 0;
        playing();
      }
    },
    on,
  );
  artwork();
  progress();
}
