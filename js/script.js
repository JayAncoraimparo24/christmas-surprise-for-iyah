(() => {
  'use strict';

  const PHOTO_PATHS = ['assets/images/iyah-photo.jpg', 'assets/images/iyah-photo-2.jpg'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (selector) => document.querySelector(selector);
  const scenes = [...document.querySelectorAll('.scene')];

  /* ---------- Flow control ---------- */
  // Each user action starts a new "flow"; stale timers from an older flow are ignored.
  let flowToken = 0;
  let currentScene = 'welcome';
  const beginFlow = () => ++flowToken;
  const delay = (ms, token) =>
    new Promise((resolve) => setTimeout(() => resolve(token === flowToken), reducedMotion.matches ? Math.min(ms, 120) : ms));

  function showScene(name) {
    scenes.forEach((scene) => {
      const isActive = scene.dataset.scene === name;
      scene.hidden = !isActive;
      scene.classList.remove('is-leaving');
    });
    currentScene = name;
    document.body.dataset.scene = name;
    window.scrollTo(0, 0);
    const scene = document.getElementById(`scene-${name}`);
    (scene.querySelector('[data-focus]') || scene.querySelector('[data-title]'))?.focus({ preventScroll: true });
  }

  async function leaveTo(name, token) {
    document.getElementById(`scene-${currentScene}`).classList.add('is-leaving');
    if (!(await delay(400, token))) return;
    showScene(name);
  }

  /* ---------- Floating hearts ---------- */
  const heartsLayer = $('#hearts');
  const HEART_PATH = 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z';
  const HEART_COLORS = ['#B83E4A', '#B83E4A', '#D8B978', '#F8EFE3'];

  function spawnHearts(count, anchor) {
    if (reducedMotion.matches) return;
    const rect = anchor.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const size = 14 + Math.random() * 12;
      const dur = 1.8 + Math.random() * 1.2;
      const heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      heart.setAttribute('viewBox', '0 0 24 24');
      heart.classList.add('float-heart');
      heart.style.cssText =
        `left:${rect.left + rect.width * (0.2 + Math.random() * 0.6)}px;top:${rect.top + rect.height * 0.4}px;` +
        `--size:${size}px;--dur:${dur}s;--delay:${i * 0.12}s;--drift:${(Math.random() - 0.5) * 70}px;` +
        `color:${HEART_COLORS[i % HEART_COLORS.length]}`;
      heart.innerHTML = `<path d="${HEART_PATH}"/>`;
      heart.addEventListener('animationend', () => heart.remove());
      heartsLayer.appendChild(heart);
    }
  }

  /* ---------- Snowfall (canvas, small particle count, pauses when hidden) ---------- */
  const canvas = $('#snow');
  const ctx = canvas.getContext('2d');
  let flakes = [];
  let snowFrame = 0;

  function resizeSnow() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = window.innerWidth < 640 ? 28 : 55;
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1 + Math.random() * 1.8,
      speed: 0.25 + Math.random() * 0.55,
      sway: Math.random() * Math.PI * 2,
    }));
  }

  function drawSnow() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (const f of flakes) {
      f.y += f.speed;
      f.sway += 0.01;
      f.x += Math.sin(f.sway) * 0.3;
      if (f.y > window.innerHeight + 4) { f.y = -4; f.x = Math.random() * window.innerWidth; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    snowFrame = requestAnimationFrame(drawSnow);
  }

  function syncSnow() {
    cancelAnimationFrame(snowFrame);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!reducedMotion.matches && !document.hidden) drawSnow();
  }

  /* ---------- Christmas lights (soft glow, no flashing) ---------- */
  function buildLights() {
    const host = $('#lights');
    const width = window.innerWidth;
    const gap = width < 640 ? 40 : 52;
    const colors = ['#B83E4A', '#D8B978', '#F8EFE3'];
    let wire = `M0 6`;
    let bulbs = '';
    for (let x = 0, i = 0; x < width + gap; x += gap, i++) {
      wire += ` Q${x + gap / 2} 20 ${x + gap} 6`;
      const color = colors[i % colors.length];
      const cx = x + gap / 2 + Math.sin(i * 12.9) * 5;
      bulbs +=
        `<circle class="bulb-glow" cx="${cx}" cy="22" r="7" fill="${color}" style="animation-delay:${(i * 0.7) % 4.5}s"/>` +
        `<rect x="${cx - 2}" y="13" width="4" height="5" fill="#252A30"/>` +
        `<circle cx="${cx}" cy="22" r="4.5" fill="${color}"/>`;
      // Every fifth segment (fewer on phones) gets a small hanging bauble
      if (i % (width < 640 ? 9 : 5) === 3) {
        const bx = x + gap;
        const drop = 30 + (i % 3) * 8;
        bulbs +=
          `<g class="bauble"><line x1="${bx}" y1="6" x2="${bx}" y2="${drop}" stroke="#D8B978" stroke-width="1"/>` +
          `<circle cx="${bx}" cy="${drop + 8}" r="8" fill="${i % 2 ? '#B83E4A' : '#D8B978'}"/>` +
          `<rect x="${bx - 2.5}" y="${drop - 1}" width="5" height="3" fill="#8a6f3a"/>` +
          `<circle cx="${bx - 2.5}" cy="${drop + 5}" r="2" fill="#fff" opacity=".35"/></g>`;
      }
    }
    host.innerHTML = `<svg viewBox="0 0 ${width} 66" preserveAspectRatio="xMinYMin slice"><path d="${wire}" fill="none" stroke="#252A30" stroke-width="1.5"/>${bulbs}</svg>`;
  }

  /* ---------- Music ---------- */
  const audio = $('#bg-music');
  const musicButton = $('#music-toggle');
  const muteButton = $('#mute-toggle');
  const toast = $('#toast');
  let toastTimer = 0;
  audio.volume = 0.5;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3500);
  }

  async function toggleMusic() {
    if (!audio.paused) { audio.pause(); return; }
    try {
      await audio.play();
    } catch (error) {
      if (error.name === 'NotAllowedError') return;
      musicButton.disabled = muteButton.disabled = true;
      showToast('Music is not available yet. Add assets/music/christmas-instrumental.mp3');
    }
  }

  function toggleMute() {
    audio.muted = !audio.muted;
    muteButton.dataset.state = audio.muted ? 'muted' : 'sound';
    muteButton.setAttribute('aria-label', audio.muted ? 'Unmute music' : 'Mute music');
  }

  audio.addEventListener('play', () => { musicButton.dataset.state = 'playing'; musicButton.setAttribute('aria-label', 'Pause Christmas music'); });
  audio.addEventListener('pause', () => { musicButton.dataset.state = 'paused'; musicButton.setAttribute('aria-label', 'Play Christmas music'); });

  /* ---------- Photo (optional, falls back to illustration) ---------- */
  // To add a photo: put the file in assets/images/ and add its path to PHOTO_PATHS.
  const photoElement = $('#photo-image');
  const galleryNav = $('#gallery-nav');
  let availablePhotos = [];
  let photoIndex = 0;

  function showPhoto(index) {
    photoIndex = (index + availablePhotos.length) % availablePhotos.length;
    photoElement.classList.add('is-swapping');
    setTimeout(() => {
      photoElement.src = availablePhotos[photoIndex];
      photoElement.alt = `Photo of Iyah (${photoIndex + 1} of ${availablePhotos.length})`;
      $('#photo-count').textContent = `${photoIndex + 1} / ${availablePhotos.length}`;
      photoElement.classList.remove('is-swapping');
    }, reducedMotion.matches ? 0 : 180);
  }

  async function loadPhotos() {
    const probes = PHOTO_PATHS.map((path) => new Promise((resolve) => {
      const probe = new Image();
      probe.onload = () => resolve(path);
      probe.onerror = () => resolve(null);
      probe.src = path;
    }));
    availablePhotos = (await Promise.all(probes)).filter(Boolean);
    if (!availablePhotos.length) return;
    photoElement.src = availablePhotos[0];
    photoElement.alt = `Photo of Iyah (1 of ${availablePhotos.length})`;
    photoElement.hidden = false;
    $('#photo-fallback').setAttribute('hidden', ''); // SVG elements have no .hidden property
    galleryNav.hidden = availablePhotos.length < 2;
    $('#photo-count').textContent = `1 / ${availablePhotos.length}`;
  }

  $('#photo-prev').addEventListener('click', () => showPhoto(photoIndex - 1));
  $('#photo-next').addEventListener('click', () => showPhoto(photoIndex + 1));
  // Swipe on the polaroid for touch users
  let swipeStartX = null;
  const polaroid = document.querySelector('.polaroid');
  polaroid.addEventListener('pointerdown', (event) => { swipeStartX = event.clientX; });
  polaroid.addEventListener('pointerup', (event) => {
    if (swipeStartX === null || availablePhotos.length < 2) return;
    const distance = event.clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(distance) > 40) showPhoto(photoIndex + (distance < 0 ? 1 : -1));
  });

  /* ---------- Interactions ---------- */
  const giftButton = $('#gift-button');
  const envelopeButton = $('#envelope-button');

  async function openGift() {
    if (giftButton.classList.contains('is-open')) return;
    const token = beginFlow();
    giftButton.classList.add('is-open');
    giftButton.setAttribute('aria-label', 'Gift opened');
    spawnHearts(6, giftButton);
    if (!(await delay(1800, token))) return;
    leaveTo('envelope', token);
  }

  async function openEnvelope() {
    if (envelopeButton.classList.contains('is-open')) return;
    const token = beginFlow();
    envelopeButton.classList.add('is-open');
    envelopeButton.setAttribute('aria-label', 'Envelope opened');
    spawnHearts(8, envelopeButton);
    if (!(await delay(1800, token))) return;
    leaveTo('letter', token);
  }

  function resetExperience() {
    giftButton.classList.remove('is-open');
    giftButton.setAttribute('aria-label', 'Open the gift');
    envelopeButton.classList.remove('is-open');
    envelopeButton.setAttribute('aria-label', 'Open the envelope');
    heartsLayer.replaceChildren();
  }

  const actions = {
    start: () => leaveTo('gift', beginFlow()),
    'to-photo': () => leaveTo('photo', beginFlow()),
    'to-final': () => leaveTo('final', beginFlow()),
    'to-memories': () => leaveTo('memories', beginFlow()),
    replay: () => { beginFlow(); resetExperience(); showScene('welcome'); },
  };

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-action]');
    if (trigger) actions[trigger.dataset.action]?.();
  });
  giftButton.addEventListener('click', openGift);
  envelopeButton.addEventListener('click', openEnvelope);
  musicButton.addEventListener('click', toggleMusic);
  muteButton.addEventListener('click', toggleMute);
  $('#skip-button').addEventListener('click', () => { beginFlow(); showScene('letter'); });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resizeSnow(); buildLights(); }, 200);
  });
  document.addEventListener('visibilitychange', syncSnow);
  reducedMotion.addEventListener('change', syncSnow);

  /* ---------- Init ---------- */
  window.lucide?.createIcons();
  resizeSnow();
  syncSnow();
  buildLights();
  loadPhotos();
})();
