import { DURATION, routes, CABIN_FADE } from './routes.js';
import { pictures, makeRenderer, createTrip } from './scene.js';
import { soundtrack } from './sound.js';

const $ = (id) => document.getElementById(id);
const { body } = document,
  canvas = $('screen'),
  controls = $('controls');
const cards = [...document.querySelectorAll('[data-route]')];
const pages = [...document.querySelectorAll('[data-page]')];
const seats = [...document.querySelectorAll('[data-subject]')];
// Only two local values travel between visits. A missing or blocked store still
// leaves an in-memory album for this window. Never persist an image or a voice.
const albumKey = 'home.bay.album';
const sketches = ['rain', 'wings', 'apples', 'depot', 'paint'];
let album = { next: 0, sketch: null };
function openAlbum() {
  try {
    const saved = JSON.parse(localStorage.getItem(albumKey));
    if (Number.isSafeInteger(saved?.next) && saved.next >= 0 && saved.next <= 1000000)
      album = { next: saved.next, sketch: sketches.includes(saved.sketch) ? saved.sketch : null };
  } catch {
    /* Private browsing can disable storage. */
  }
}
function remember(trip, t) {
  const { route, movie } = trip;
  if (route.endless) {
    if (t < 35) return;
    const day = movie.calendarDay(t);
    if (day === trip.savedDay) return;
    trip.savedDay = day;
    album.next = day >= 1000000 ? 1 : day + 1;
  } else {
    if (t < 158 || trip.savedDay !== undefined || !sketches.includes(route.id)) return;
    trip.savedDay = 0;
    album.sketch = route.id;
  }
  try {
    localStorage.setItem(albumKey, JSON.stringify(album));
  } catch {
    /* The current session keeps the album. */
  }
}
openAlbum();
function selectPage(id) {
  for (const tab of pages) {
    const show = tab.dataset.page === id;
    $(tab.dataset.page).hidden = !show;
    tab.setAttribute('aria-pressed', String(show));
  }
}
function selectSeat(id) {
  for (const button of seats) button.setAttribute('aria-pressed', String(id === button.dataset.subject));
}
const compact = matchMedia('(pointer: coarse)').matches || navigator.hardwareConcurrency <= 4;
const pressed = (id) => $(id).getAttribute('aria-pressed') === 'true';
let active = null,
  renderer,
  animation,
  hide,
  pointer;
const viewNames = ['Кино', 'От первого лица', 'Следом', 'Спереди', 'В домике', 'Общий план'];
const viewOrder = [0, 5, 3, 2, 1, 4];
function visit(id) {
  changeView(id === 'auto' ? 0 : 1, id);
}
function describeView(index) {
  const button = $('camera');
  const name =
    index === 4
      ? { camper: 'В домике', boat: 'В каюте', train: 'В купе' }[active.route.cabin]
      : viewNames[index];
  button.querySelector('span').textContent = name;
  button.title = 'Сменить ракурс. Сейчас — ' + name;
  button.setAttribute('aria-label', button.title);
}
function changeView(index, subject) {
  if (!active?.movie || pressed('listen') || $('camera').hidden) return;
  if (!index) subject = 'auto';
  else if (index === 4) subject = active.route.cabin;
  else if (!subject)
    subject = active.subject === 'auto' ? active.movie.subjectAt(active.audio.time()) : active.subject;
  if (index === active.camera && subject === active.subject) return;
  active.transition = playing()
    ? { from: active.camera, subject: active.subject, time: active.audio.time() }
    : null;
  active.subject = subject;
  if (subject) selectSeat(subject);
  active.camera = index;
  active.held = false;
  pointer = null;
  active.look.x = active.look.y = 0;
  describeView(index);
  refresh();
}
const phase = () => body.dataset.phase;
const playing = () => phase() === 'playing';
function wake() {
  clearTimeout(hide);
  body.classList.remove('quiet');
  if (playing()) hide = setTimeout(() => body.classList.add('quiet'), 3200);
}
function icon(id, name, label) {
  const button = $(id);
  button.querySelector('use').setAttribute('href', '#' + name);
  button.title = label;
  button.setAttribute('aria-label', label);
}
function setPhase(state) {
  body.dataset.phase = state;
  const home = state === 'home',
    running = state === 'playing' || state === 'paused';
  $('home').hidden = !home;
  $('trip').hidden = home;
  $('leave').hidden = home;
  $('pause').hidden = !running;
  $('camera').hidden = !running || !!active?.settling;
  $('full').hidden = home || !document.fullscreenEnabled;
  if (state === 'paused') icon('pause', 'play-icon', 'Продолжить');
  else icon('pause', 'pause-icon', 'Пауза');
  $('seats').hidden = $('camera').hidden;
  const arrived = active?.route.arrived;
  $('notice').textContent = state === 'ended' ? arrived : state === 'paused' ? 'Пауза' : '';
  wake();
}
function size() {
  if (!renderer || !active) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  // Limit pixel cost on the phone even when its foldable display changes shape.
  const budget = compact ? 1024 * 576 : 1920 * 1080;
  const scale = Math.min(devicePixelRatio, Math.sqrt(budget / (w * h)));
  const width = Math.round(w * scale),
    height = Math.round(h * scale);
  if (width === canvas.width && height === canvas.height) return;
  renderer.setSize(width, height, false);
  if (active.held || !playing()) {
    active.held = false;
    refresh();
  }
}
function showMovie() {
  if (!active?.preparePicture || active.movie) return;
  renderer ??= makeRenderer(canvas);
  size();
  active.movie = active.preparePicture();
  active.preparePicture = null;
}
function draw() {
  const { movie, audio, camera, look } = active;
  const t = phase() === 'ended' ? DURATION : audio.time();
  if (!active.settling && !active.route.endless && t >= CABIN_FADE) {
    active.settling = true;
    $('seats').hidden = $('camera').hidden = true;
  }
  if (!pointer && playing()) {
    const k = Math.exp(-Math.min(0.2, t - look.time) * 3.3);
    look.x *= k;
    look.y *= k;
    if (Math.abs(look.x) + Math.abs(look.y) < 0.00001) look.x = look.y = 0;
  }
  look.time = t;
  active.held = movie.draw(t, camera, look, active.transition, active.subject);
  remember(active, t);
}
function refresh() {
  cancelAnimationFrame(animation);
  if (phase() === 'loading' || !active?.movie || active.held || pressed('listen')) return;
  draw();
  if (playing() && !active.held) animation = requestAnimationFrame(refresh);
}
function finish() {
  if (!active) return;
  pointer = null;
  setPhase('ended');
  refresh();
  active.audio.close();
}
function leave() {
  if (!active) return;
  const { audio, movie, card } = active;
  if (phase() !== 'ended') audio?.close();
  active = null;
  pointer = null;
  cancelAnimationFrame(animation);
  movie?.dispose();
  $('listen').disabled = false;
  setPhase('home');
  card.focus({ preventScroll: true });
}
async function start(card) {
  if (active) return;
  const selected = routes[card.dataset.route];
  const route = { ...selected, visit: selected.endless ? album.next : 0, sketch: album.sketch };
  $('error').hidden = true;
  const trip = {
    card,
    route,
    subject: 'auto',
    camera: 0,
    look: { x: 0, y: 0, time: 0 }
  };
  active = trip;
  describeView(0);
  selectSeat('auto');
  const title = card.textContent.trim();
  canvas.setAttribute('aria-label', title + '. Путешествие.');
  $('destination').textContent = title;
  $('postcard').style.backgroundImage = getComputedStyle(card, '::before').backgroundImage;
  const progress = $('preparation');
  progress.value = 0;
  let loaded = 0,
    total = 0;
  // The score and its optional lines finish together. All other steps are scene files.
  function advance(fileCount) {
    if (active !== trip) return;
    if (fileCount) total = fileCount + 1;
    loaded++;
    if (total) progress.value = loaded / total;
  }
  setPhase('loading');
  try {
    const audio = (trip.audio = soundtrack(route, () => {
      if (active === trip) finish();
    }));
    audio.narrate(pressed('voice'));
    audio.mute(pressed('mute'));
    const [begin, maps] = await Promise.all([audio.prepare().finally(advance), pictures(route, advance)]);
    if (active !== trip) return;
    trip.preparePicture = () => createTrip(renderer, route, maps, compact);
    if (!pressed('listen')) {
      showMovie();
      trip.movie.warmUp();
      // Present the first frame under the postcard. Hidden tabs can stop requesting frames.
      if (!document.hidden) {
        await new Promise((ready) => {
          function finishPaint() {
            document.removeEventListener('visibilitychange', finishPaint);
            ready();
          }
          document.addEventListener('visibilitychange', finishPaint);
          requestAnimationFrame(() => requestAnimationFrame(finishPaint));
        });
        if (active !== trip) return;
      }
    }
    begin();
    setPhase('playing');
    if (document.hidden && !pressed('listen')) pause();
    else refresh();
  } catch (error) {
    if (active !== trip) return;
    console.error(error);
    leave();
    $('error').textContent = 'Не удалось начать поездку. Попробуйте ещё раз или выберите «Только звук».';
    $('error').hidden = false;
  }
}
function pause() {
  if (!playing() && phase() !== 'paused') return;
  const stop = playing();
  active.audio.pause(stop);
  setPhase(stop ? 'paused' : 'playing');
  refresh();
}
function toggle(id) {
  if (phase() === 'ended') return;
  const value = !pressed(id);
  if (id === 'listen' && !value) {
    try {
      showMovie();
    } catch (error) {
      console.error(error);
      $('listen').disabled = true;
      $('notice').textContent = 'На этом устройстве доступен только звук.';
      return;
    }
  }
  $(id).setAttribute('aria-pressed', String(value));
  if (id === 'voice') {
    $('voice').title = value ? 'Выключить рассказчика' : 'Включить рассказчика';
    active?.audio.narrate(value);
  } else if (id === 'mute') {
    icon(id, value ? 'silent' : 'sound', value ? 'Включить звук' : 'Выключить звук');
    active?.audio.mute(value);
  } else {
    body.classList.toggle('listening', value);
    $('listen').title = value ? 'Показать поездку' : 'Только звук';
    refresh();
  }
  wake();
}
function fullscreen() {
  if (!document.fullscreenEnabled) return;
  const result = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
  result.catch(() => {
    $('notice').textContent = 'Полноэкранный режим недоступен';
  });
}
document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement) icon('full', 'contract', 'Выйти из полноэкранного режима');
  else icon('full', 'expand', 'На весь экран');
});
for (const card of cards) card.onclick = () => start(card);
for (const tab of pages) tab.onclick = () => selectPage(tab.dataset.page);
for (const seat of seats) seat.onclick = () => visit(seat.dataset.subject);
$('seats').addEventListener('click', (e) => {
  if (e.detail && $('seats').contains(document.activeElement)) document.activeElement.blur();
});
for (const id of ['voice', 'mute', 'listen']) $(id).onclick = () => toggle(id);
$('full').onclick = fullscreen;
$('leave').onclick = leave;
$('pause').onclick = pause;
$('camera').onclick = () => changeView(viewOrder[(viewOrder.indexOf(active.camera) + 1) % viewOrder.length]);
controls.addEventListener('click', (e) => {
  if (e.detail && controls.contains(document.activeElement)) document.activeElement.blur();
});
window.addEventListener('resize', size);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing() && !pressed('listen')) pause();
});
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  if (!active) return;
  leave();
  $('error').textContent = 'Изображение прервалось. Попробуйте ещё раз или выберите «Только звук».';
  $('error').hidden = false;
});
window.addEventListener('pointermove', wake);
window.addEventListener('pointerdown', wake);
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
  wake();
  if (!active && ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    const visible = cards.filter((card) => !card.parentNode.hidden);
    if (pages.includes(document.activeElement) && e.key !== 'ArrowDown') {
      const tab =
        pages[
          (pages.indexOf(document.activeElement) + (e.key === 'ArrowRight' ? 1 : -1) + pages.length) %
            pages.length
        ];
      tab.click();
      tab.focus();
      return;
    }
    const current = visible.indexOf(document.activeElement);
    const across = e.key === 'ArrowRight' || e.key === 'ArrowLeft';
    const columns = getComputedStyle(visible[0].parentNode).gridTemplateColumns.split(' ').length;
    const step = (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) * (across ? 1 : columns);
    if (e.key === 'ArrowUp' && current >= 0 && current < columns)
      pages.find((t) => t.getAttribute('aria-pressed') === 'true').focus();
    else visible[current < 0 ? 0 : (current + step + visible.length) % visible.length].focus();
    return;
  }
  if (!active && ['PageDown', 'PageUp'].includes(e.code)) {
    e.preventDefault();
    const current = pages.findIndex((t) => t.getAttribute('aria-pressed') === 'true');
    const tab = pages[(current + (e.code === 'PageDown' ? 1 : -1) + pages.length) % pages.length];
    tab.click();
    $(tab.dataset.page).querySelector('button').focus();
  } else if (active && ['Escape', 'Backspace'].includes(e.key)) {
    e.preventDefault();
    leave();
  } else if (
    active &&
    e.code === 'Space' &&
    !controls.contains(document.activeElement) &&
    !$('seats').contains(document.activeElement)
  ) {
    e.preventDefault();
    pause();
  } else if (e.code === 'KeyF') fullscreen();
  else if (e.code === 'KeyA') $('listen').click();
  else if (e.code === 'KeyM') $('mute').click();
  else if (e.code === 'KeyN') $('voice').click();
  else if (active && ['KeyV', 'ArrowRight', 'ArrowLeft'].includes(e.code)) {
    e.preventDefault();
    const i = seats.findIndex((s) => s.dataset.subject === active.subject);
    visit(seats[(i + (e.code === 'ArrowLeft' ? -1 : 1) + seats.length) % seats.length].dataset.subject);
  } else if (active && e.code === 'KeyC') $('camera').click();
  else if (/^Digit[0-5]$/.test(e.code)) changeView(Number(e.code.at(-1)));
});
canvas.onpointerdown = (e) => {
  if (!playing() || pointer) return;
  canvas.setPointerCapture(e.pointerId);
  pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, a: active.look.x, b: active.look.y };
};
canvas.onpointermove = (e) => {
  if (e.pointerId !== pointer?.id || !playing()) return;
  const limit = (v, m) => Math.max(-m, Math.min(m, v));
  active.look.x = limit(pointer.a + ((e.clientX - pointer.x) * 2.65) / canvas.clientWidth, 1.049);
  active.look.y = limit(pointer.b + ((e.clientY - pointer.y) * 1.6) / canvas.clientHeight, 0.56);
  if (active.held) {
    active.held = false;
    refresh();
  }
};
canvas.onlostpointercapture = () => {
  pointer = null;
};
