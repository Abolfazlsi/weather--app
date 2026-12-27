/* ============================================================
   Weather App — static frontend
   All data below is MOCK data. To connect a real backend,
   replace the values in DATA with your API responses and call
   the render functions after fetching.
   ============================================================ */

'use strict';

/* ---------------- Mock data ---------------- */

const DATA = {
  // Full profiles for every city (used when a city is opened)
  cityProfiles: {
    surat:     { name: 'Surat',     condition: 'Mostly Sunny', temp: 23, hi: 23, lo: 17, precipitation: '30%', humidity: '20%', wind: '9km/h',   icon: 'ic-mostly-sunny' },
    mumbai:    { name: 'Mumbai',    condition: 'Rainy',        temp: 29, hi: 29, lo: 26, precipitation: '78%', humidity: '84%', wind: '14km/h',  icon: 'ic-rain-sun' },
    chennai:   { name: 'Chennai',   condition: 'Cold',         temp: 24, hi: 24, lo: 21, precipitation: '40%', humidity: '55%', wind: '10km/h',  icon: 'ic-night-rain' },
    manali:    { name: 'Manali',    condition: 'Snowy',        temp: 12, hi: 12, lo: 4,  precipitation: '65%', humidity: '80%', wind: '18km/h',  icon: 'ic-rain-sun' },
    delhi:     { name: 'Delhi',     condition: 'Sunny',        temp: 9,  hi: 9,  lo: 3,  precipitation: '10%', humidity: '42%', wind: '12km/h',  icon: 'ic-sun-cloud-l' },
    kolkata:   { name: 'Kolkata',   condition: 'Snowy',        temp: 9,  hi: 9,  lo: 2,  precipitation: '60%', humidity: '78%', wind: '12km/h',  icon: 'ic-rain-sun' },
    hyderabad: { name: 'Hyderabad', condition: 'Rainy',        temp: 9,  hi: 9,  lo: 6,  precipitation: '70%', humidity: '75%', wind: '16km/h',  icon: 'ic-rain-sun' },
  },

  // Cities shown on the search screen (order + labels match the design)
  searchList: ['surat', 'mumbai', 'chennai', 'manali'],
  searchLabels: { surat: 'Cloudy', mumbai: 'Rainy', chennai: 'Cold', manali: 'Snowy' },

  // Row under "Other Cities" on the home screen
  otherCities: [
    { id: 'delhi',     label: 'Sunny' },
    { id: 'kolkata',   label: 'Snowy' },
    { id: 'hyderabad', label: 'Rainy' },
  ],

  // Hourly forecast cards (home screen)
  hourly: [
    { time: '10 AM', temp: 23, icon: 'ic-sun-cloud-l' },
    { time: '12 AM', temp: 23, icon: 'ic-rain-sun' },
    { time: '1 PM',  temp: 23, icon: 'ic-rain-sun' },
    { time: '3 PM',  temp: 23, icon: 'ic-thunder' },
    { time: '5 PM',  temp: 23, icon: 'ic-night-rain' },
    { time: '10 PM', temp: 23, icon: 'ic-night-rain' },
  ],

  // 7-day forecast rows
  week: [
    { day: 'Monday',    condition: 'Sunny',   icon: 'ic-sun-cloud-l', hi: 31, lo: 51 },
    { day: 'Tuesday',   condition: 'Cloudy',  icon: 'ic-rain-sun',    hi: 31, lo: 51 },
    { day: 'Wednesday', condition: 'Thunder', icon: 'ic-thunder',     hi: 31, lo: 51 },
    { day: 'Thursday',  condition: 'Thunder', icon: 'ic-thunder',     hi: 31, lo: 51 },
    { day: 'Friday',    condition: 'Rain',    icon: 'ic-night-rain',  hi: 31, lo: 51 },
    { day: 'Saturday',  condition: 'Rain',    icon: 'ic-night-rain',  hi: 31, lo: 51 },
  ],

  feedbackOptions: [
    { key: 'sunny',   label: 'Sunny',   icon: 'ic-sunny' },
    { key: 'cloudy',  label: 'Cloudy',  icon: 'ic-rain-sun' },
    { key: 'rain',    label: 'Rain',    icon: 'ic-night-rain' },
    { key: 'snow',    label: 'Snow',    icon: 'ic-snow-cloud' },
    { key: 'storm',   label: 'Storm',   icon: 'ic-storm-cloud' },
    { key: 'thunder', label: 'Thunder', icon: 'ic-thunder' },
  ],
};

const STORAGE_KEY = 'wx.selectedCity';
const THEME_KEY = 'wx.theme';
let selectedCityId = null;
let selectedFeedback = null;
let themePref = 'auto';

/* ---------------- Time-of-day themes ---------------- */

// morning 05:00–10:00 · day 10:00–14:00 · afternoon 14:00–17:00
// sunset 17:00–19:30 · night otherwise
const THEME_META_COLOR = { morning: '#4C42A8', day: '#2B2FA6', afternoon: '#33307E', sunset: '#3A2C74', night: '#141233' };
const THEME_LABEL = { morning: 'Morning', day: 'Day', afternoon: 'Afternoon', sunset: 'Sunset', night: 'Night' };

function resolveAutoTheme() {
  const now = new Date();
  const m = now.getHours() * 60 + now.getMinutes();
  if (m >= 300 && m < 600) return 'morning';
  if (m < 840) return 'day';
  if (m < 1020) return 'afternoon';
  if (m < 1170) return 'sunset';
  return 'night';
}

function activeTheme() {
  return themePref === 'auto' ? resolveAutoTheme() : themePref;
}

function applyTheme() {
  const t = activeTheme();
  document.body.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_META_COLOR[t]);
  document.querySelectorAll('.theme-opt').forEach((b) => {
    const on = b.dataset.themeOpt === themePref;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

function setThemePref(pref, { announce = false } = {}) {
  themePref = pref;
  try { localStorage.setItem(THEME_KEY, pref); } catch (e) { /* private mode */ }
  applyTheme();
  if (announce) showToast(pref === 'auto' ? `Auto theme — ${THEME_LABEL[activeTheme()]}` : `${THEME_LABEL[pref]} theme`);
}

/* ---------------- Tiny helpers ---------------- */

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let toastTimer = null;
function showToast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.remove('hidden');
  el.classList.remove('toast-show');
  void el.offsetWidth; // restart animation
  el.classList.add('toast-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

/* ---------------- Renderers ---------------- */

function renderHero(profile) {
  $('#home-city').textContent = profile.name;
  $('#hero-cond').textContent = profile.condition;
  const temp = $('#hero-temp');
  temp.textContent = `${profile.temp}°`;
  temp.classList.remove('pop-in');
  void temp.offsetWidth; // restart animation
  temp.classList.add('pop-in');
  $('#hero-icon-use').setAttribute('href', `#${profile.icon}`);
  $('#hero-precip').textContent = profile.precipitation;
  $('#hero-hum').textContent = profile.humidity;
  $('#hero-wind').textContent = profile.wind;
}

function renderForecastCard(profile) {
  $('#fc-icon-use').setAttribute('href', `#${profile.icon}`);
  $('#fc-hi').textContent = `${profile.hi}°`;
  $('#fc-lo').textContent = `${profile.lo}°`;
  $('#fc-precip').textContent = profile.precipitation;
  $('#fc-hum').textContent = profile.humidity;
  $('#fc-wind').textContent = profile.wind;
}

function renderHourly() {
  $('#hourly-row').innerHTML = DATA.hourly.map((h) => `
    <div class="snap-start shrink-0 w-[72px] rounded-xl bg-white/[0.14] px-2 py-3 text-center shadow-[0_10px_24px_rgba(22,14,66,0.22)]">
      <p class="whitespace-nowrap text-[12.5px] font-semibold text-white/95">${esc(h.time)}</p>
      <svg class="mx-auto my-1.5 h-[38px] w-10"><use href="#${h.icon}"/></svg>
      <p class="text-[14.5px] font-bold">${h.temp}°</p>
    </div>`).join('');
}

function renderOtherCities() {
  $('#cities-row').innerHTML = DATA.otherCities.map((c) => {
    const p = DATA.cityProfiles[c.id];
    return `
    <button type="button" data-city="${c.id}"
      class="city-card snap-start shrink-0 rounded-2xl bg-white/[0.14] p-3 text-left transition hover:bg-white/[0.2] active:scale-[0.97] w-[168px] shadow-[0_10px_24px_rgba(22,14,66,0.22)]">
      <span class="flex items-center gap-2.5">
        <svg class="h-[42px] w-11 shrink-0"><use href="#${p.icon}"/></svg>
        <span class="min-w-0">
          <span class="block truncate text-[15px] font-bold leading-tight">${esc(p.name)}</span>
          <span class="mt-0.5 block text-[12px] font-medium text-white/75">${esc(c.label)}</span>
        </span>
        <span class="ml-auto pr-1 text-[17px] font-bold">${p.temp}°</span>
      </span>
    </button>`;
  }).join('');
}

function renderSearchList(entries) {
  // entries: [{ id, profile }]
  $('#search-list').innerHTML = entries.map(({ id, profile: p }) => `
    <button type="button" data-city="${id}"
      class="city-card relative block w-full cursor-pointer text-left">
      <span class="flex h-[76px] flex-col justify-center rounded-3xl bg-white/[0.14] pl-6 pr-[118px] transition hover:bg-white/[0.2] active:scale-[0.98] shadow-[0_12px_30px_rgba(22,14,66,0.22)]">
        <span class="text-[22px] font-bold leading-tight">${esc(p.name)}</span>
        <span class="mt-0.5 text-[15px] font-medium text-white/70">${esc(DATA.searchLabels[id] || p.condition)}</span>
      </span>
      <svg class="pointer-events-none absolute -top-7 right-2 h-[102px] w-[106px]"><use href="#${p.icon}"/></svg>
    </button>`).join('');
}

function renderWeek() {
  $('#week-list').innerHTML = DATA.week.map((d) => `
    <div class="flex items-center py-3">
      <span class="w-[104px] shrink-0 text-[17px] font-semibold">${esc(d.day)}</span>
      <span class="flex flex-1 items-center gap-2.5">
        <svg class="h-[38px] w-10 shrink-0"><use href="#${d.icon}"/></svg>
        <span class="text-[15px] font-medium text-white/75">${esc(d.condition)}</span>
      </span>
      <span class="flex shrink-0 items-center gap-6 text-[16.5px] font-bold">
        <span>+${d.hi}°</span><span>+${d.lo}°</span>
      </span>
    </div>`).join('');
}

function renderFeedbackGrid() {
  $('#feedback-grid').innerHTML = DATA.feedbackOptions.map((o) => `
    <button type="button" data-feedback="${o.key}" aria-pressed="false"
      class="fb-opt flex flex-col items-center gap-3 rounded-3xl py-2 transition active:scale-95">
      <span class="fb-circle grid h-[88px] w-[88px] place-items-center rounded-full bg-[#14103f]/50 ring-1 ring-white/5 transition">
        <svg class="h-[54px] w-[58px]"><use href="#${o.icon}"/></svg>
      </span>
      <span class="text-[16px] font-semibold">${esc(o.label)}</span>
    </button>`).join('');
}

/* ---------------- Selecting a city ---------------- */

function openCity(id, { silent = false } = {}) {
  const p = DATA.cityProfiles[id];
  if (!p) return;
  selectedCityId = id;
  try { localStorage.setItem(STORAGE_KEY, id); } catch (e) { /* private mode */ }
  renderHero(p);
  renderForecastCard(p);
  if (!silent) showToast(`Weather for ${p.name}`);
}

/* ---------------- Router ---------------- */

// Active bottom-nav tab per route (matches the reference design)
const TAB_PER_ROUTE = { '/': 'home', '/search': 'search', '/forecast': 'search', '/feedback': 'profile' };

function currentRoute() {
  const h = (location.hash || '#/').replace(/^#/, '');
  return h === '' || h === '/' ? '/' : h;
}

function applyRoute() {
  const route = currentRoute();
  const map = { '/': 'view-home', '/search': 'view-search', '/forecast': 'view-forecast', '/feedback': 'view-feedback' };
  const viewId = map[route] || 'view-home';

  document.querySelectorAll('.view').forEach((v) => {
    const on = v.id === viewId;
    v.classList.toggle('active', on);
    if (on) {
      // re-trigger the entrance animation
      v.classList.remove('active');
      void v.offsetWidth;
      v.classList.add('active');
    }
  });

  // bottom nav active state
  const tab = TAB_PER_ROUTE[route] || 'home';
  document.querySelectorAll('.nav-tab').forEach((b) => {
    const on = b.dataset.nav === tab;
    b.classList.toggle('bg-white/[0.22]', on);
    b.classList.toggle('shadow-inner', on);
    b.setAttribute('aria-current', on ? 'page' : 'false');
  });

  closeMenu();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

window.addEventListener('hashchange', applyRoute);

/* ---------------- Search filtering ---------------- */

function filterCities(q) {
  const query = q.trim().toLowerCase();
  if (!query) {
    $('#search-empty').classList.add('hidden');
    renderSearchList(DATA.searchList.map((id) => ({ id, profile: DATA.cityProfiles[id] })));
    return;
  }
  const hits = Object.entries(DATA.cityProfiles)
    .filter(([, p]) => p.name.toLowerCase().includes(query) || p.condition.toLowerCase().includes(query))
    .map(([id, profile]) => ({ id, profile }));
  $('#search-q').textContent = q.trim();
  $('#search-empty').classList.toggle('hidden', hits.length > 0);
  renderSearchList(hits);
}

/* ---------------- Live date / time ---------------- */

function updateClock() {
  const now = new Date();
  const date = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(now);
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  $('#hero-date').textContent = `${date} | ${time}`;
  applyTheme(); // keep the auto theme in sync with the real clock
}
setInterval(updateClock, 30_000);

/* ---------------- Menu popover ---------------- */

function closeMenu() {
  $('#menu-pop')?.classList.add('hidden');
  $('#btn-menu')?.setAttribute('aria-expanded', 'false');
}

/* ---------------- Reduced motion: strip SMIL icon animations ---------------- */

function stripSvgMotion() {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('svg animate, svg animateTransform, svg animateMotion').forEach((el) => el.remove());
}

/* ---------------- Event wiring ---------------- */

function bindEvents() {
  // grid menu
  $('#btn-menu').addEventListener('click', (e) => {
    e.stopPropagation();
    const pop = $('#menu-pop');
    const open = pop.classList.toggle('hidden') === false;
    $('#btn-menu').setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#menu-pop') && !e.target.closest('#btn-menu')) closeMenu();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  $('#menu-pop').querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

  // refresh
  $('#btn-refresh').addEventListener('click', () => {
    const ic = $('#ic-refresh');
    ic.classList.add('animate-spin');
    setTimeout(() => ic.classList.remove('animate-spin'), 750);
    updateClock();
    showToast('Forecast updated');
  });

  // sky theme picker (menu popover)
  document.querySelectorAll('.theme-opt').forEach((b) => {
    b.addEventListener('click', () => setThemePref(b.dataset.themeOpt, { announce: true }));
  });

  // open a city (search results + other-city cards)
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.city-card');
    if (card && card.dataset.city) {
      openCity(card.dataset.city);
      location.hash = '#/';
    }
  });

  // search input
  $('#search-input').addEventListener('input', (e) => filterCities(e.target.value));

  // location button (no backend in the static demo)
  $('#btn-loc').addEventListener('click', () => {
    showToast('Location search needs the backend — type a city instead');
    $('#search-input').focus();
  });

  // bottom nav
  document.querySelectorAll('.nav-tab').forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.route) { location.hash = b.dataset.route; return; }
      if (b.dataset.nav === 'profile') showToast('The profile screen is not part of this static demo');
      if (b.dataset.nav === 'alerts') showToast('Notifications are not part of this static demo');
    });
  });

  // feedback selection
  $('#feedback-grid').addEventListener('click', (e) => {
    const opt = e.target.closest('.fb-opt');
    if (!opt) return;
    selectedFeedback = opt.dataset.feedback;
    document.querySelectorAll('.fb-opt').forEach((o) => {
      const on = o === opt;
      o.setAttribute('aria-pressed', String(on));
      o.querySelector('.fb-circle').classList.toggle('bg-white/[0.16]', on);
      o.querySelector('.fb-circle').classList.toggle('ring-2', on);
      o.querySelector('.fb-circle').classList.toggle('ring-white/80', on);
      o.querySelector('.fb-circle').classList.toggle('bg-[#14103f]/50', !on);
    });
  });

  // submit feedback (mock — no backend call)
  $('#btn-submit').addEventListener('click', () => {
    if (!selectedFeedback) { showToast('Please pick a weather condition first'); return; }
    const label = DATA.feedbackOptions.find((o) => o.key === selectedFeedback)?.label || '';
    showToast(`Thanks! Your "${label}" feedback was recorded`);
  });
}

/* ---------------- Init ---------------- */

function init() {
  renderHourly();
  renderOtherCities();
  renderSearchList(DATA.searchList.map((id) => ({ id, profile: DATA.cityProfiles[id] })));
  renderWeek();
  renderFeedbackGrid();

  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* ignore */ }
  openCity(saved && DATA.cityProfiles[saved] ? saved : 'surat', { silent: true });

  try { themePref = localStorage.getItem(THEME_KEY) || 'auto'; } catch (e) { themePref = 'auto'; }
  if (!['auto', 'morning', 'day', 'afternoon', 'sunset', 'night'].includes(themePref)) themePref = 'auto';

  updateClock();
  applyTheme();
  stripSvgMotion();
  bindEvents();
  applyRoute();
}

document.addEventListener('DOMContentLoaded', init);
