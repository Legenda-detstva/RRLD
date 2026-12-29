(() => {
'use strict';

/* =========================================================
   Данные карты
   ========================================================= */
const KEY = 'legendary-detective-v1';
const S = 40, SQ3 = Math.sqrt(3), HW = SQ3 * S / 2;
const PLOTS = 31;                                   // участков в поселении (как на карте вики)
const PLOT_POINTS = {"1": [0.6605, 0.2988], "2": [0.7337, 0.307], "3": [0.6302, 0.1686], "4": [0.7047, 0.1779], "5": [0.8058, 0.2023], "6": [0.8465, 0.2953], "7": [0.8547, 0.386], "8": [0.443, 0.207], "9": [0.2767, 0.157], "10": [0.164, 0.1837], "11": [0.114, 0.286], "12": [0.2535, 0.257], "13": [0.3012, 0.2988], "14": [0.2465, 0.4058], "15": [0.1442, 0.3581], "16": [0.1174, 0.4221], "17": [0.157, 0.5395], "18": [0.2395, 0.6535], "19": [0.1895, 0.7093], "20": [0.1535, 0.7744], "21": [0.2802, 0.8186], "22": [0.336, 0.7477], "23": [0.7953, 0.5744], "24": [0.7814, 0.6686], "25": [0.8953, 0.6081], "26": [0.8942, 0.6942], "27": [0.6605, 0.7744], "28": [0.7116, 0.8988], "29": [0.7919, 0.8709], "30": [0.4233, 0.8686], "31": [0.5837, 0.2837]};                // центры домов на скриншоте (доли ширины и высоты)
const PLOT_SIZE = 860, PLOT_R = 27;
// соты вокруг звезды (блокпост): дома только слева, за забором
const BLOCK_CELLS = new Set([33, 39, 45, 46]);
const BLOCK = {"w": 860, "h": 849, "pts": {"1": [0.2627, 0.1099], "2": [0.1635, 0.1671], "3": [0.2504, 0.2426], "4": [0.2974, 0.2851], "5": [0.2395, 0.3958], "6": [0.1151, 0.4119], "7": [0.1534, 0.5277], "8": [0.2323, 0.6428], "9": [0.1823, 0.6963], "10": [0.1418, 0.763]}, "fence": "M277.5 0.0 L286.9 69.1 L295.6 99.6 L295.6 150.6 L299.9 171.1 L307.4 188.6 L307.4 224.0 L296.8 249.5 L257.0 298.7 L244.6 326.1 L239.0 370.9 L224.6 416.9 L229.0 453.0 L253.9 504.1 L261.4 537.0 L260.7 560.7 L197.3 623.5 L168.0 673.9 L141.3 700.1 L74.7 701.9 L65.3 706.3 L23.0 706.3 L0.0 729.3"};
const layoutKey = n => BLOCK_CELLS.has(n) ? 'block' : 'std';
const LAYOUTS = {
  std:   { w: PLOT_SIZE, h: PLOT_SIZE, count: PLOTS, r: PLOT_R, pts: PLOT_POINTS, img: () => window.SETTLEMENT_IMG || '' },
  block: { w: BLOCK.w, h: BLOCK.h, count: 10, r: 24, pts: BLOCK.pts, fence: BLOCK.fence, img: () => window.BLOCK_IMG || '' }
};
const FILL_COLORS = ['#c3f52a', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7', '#f5f5f7'];

// Хайлендс (новая раскладка): ряд, смещение в половинках соты.
// Числа — соты 1–51, слова — постройки района.
const ROWS = [
  [[1,-1]],
  [[2,-6],[3,-4],[4,-2],[5,0],[6,2],[7,4],[8,6],[9,8]],
  [[10,-7],[11,-5],[12,-3],[13,-1],[14,1],[15,3],['bag',5],[16,7]],
  [[17,-6],['flask',-4],['sprout',-2],[18,0],[19,2],[20,4],[21,6]],
  [[22,-5],[23,-3],[24,-1],[25,1],['sprout',3],['pills',5],[26,7]],
  [[27,-6],[28,-4],['tent',-2],['base',0],[29,2],[30,4],[31,6]],
  [[32,-5],[33,-3],['base',-1],['base',1],[34,3],[35,5],[36,7]],
  [[37,-8],[38,-6],['crate',-4],['star',-2],[39,0],[40,2],[41,4],[42,6],[43,8]],
  [[44,-5],[45,-3],[46,-1],[47,1],[48,3],[49,5]],
  [[50,-2],['flask',0],[51,2]]
];

const POI = {
  star:  '<polygon points="0,-14 4,-5 14,-4.5 6.5,2 9,12 0,6.5 -9,12 -6.5,2 -14,-4.5 -4,-5"/>',
  flask: '<path d="M-4.5 -13h9v2.2h-1.6v6.3l8.2 13.8a2.4 2.4 0 0 1-2 3.7h-16.6a2.4 2.4 0 0 1-2-3.7l8.2-13.8v-6.3h-1.7z"/>',
  crate: '<g fill="none" stroke="#8f7bb5" stroke-width="2.4"><rect x="-12" y="-12" width="24" height="24" rx="2"/><path d="M-12 4L4 -12M-12 12L12 -12M-4 12L12 -4"/></g>',
  pills: '<g transform="rotate(-40)"><rect x="-14" y="-12" width="28" height="11" rx="5.5"/><rect x="-14" y="2" width="28" height="11" rx="5.5" opacity=".85"/></g>',
  sprout:'<path d="M-1 14V0" stroke="#8f7bb5" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-1 3C-3-8-11-10-15-8-14 3-7 7-1 3z"/><path d="M0 -1C1-11 8-15 14-13 14-3 7 2 0-1z"/>',
  tent:  '<path d="M-15 11L-6 -8h12L15 11z"/><path d="M-4 11V5q4-5 8 0v6z" fill="#20202a"/>',
  bag:   '<rect x="-14" y="-6" width="28" height="19" rx="3"/><path d="M-5 -6v-5h10v5" fill="none" stroke="#8f7bb5" stroke-width="2.6"/><rect x="-14" y="1" width="28" height="2.4" fill="#20202a"/>'
};

const STATUSES = {
  unknown: { name: 'Не указан',           color: '#4a4a56', op: 0 },
  normal:  { name: 'Обычный клан',        color: '#ffffff', op: .24 },
  suspect: { name: 'Подозрительный клан', color: '#ffe600', op: .34 },
  cheater: { name: 'Читеры',              color: '#ff2f4f', op: .40 }
};
const QUALITY = [
  { id: 'trailer', name: 'Трейлер',       icon: 'trailer' },
  { id: 'small',   name: 'Небольшой дом', icon: 'house' },
  { id: 'mansion', name: 'Особняк',       icon: 'mansion' }
];
const FENCES = [
  { id: 'none',     name: 'Нет',           icon: 'cross' },
  { id: 'farm',     name: 'Фермерский',    icon: 'wheat' },
  { id: 'chain',    name: 'Сетчатый',      icon: 'chain' },
  { id: 'metal',    name: 'Металлический', icon: 'bolt' },
  { id: 'concrete', name: 'Бетонный',      icon: 'brick' }
];
const FARMS = {
  plant: { name: 'Плантация (теплица)', short: 'Плантация',   icon: 'plant' },
  lab:   { name: 'Лаборатория',         short: 'Лаборатория', icon: 'lab' }
};
const RAID = { none: 'Нет', us: 'Мы', other: 'Другие' };
const LANGS = [
  { id: 'ru', name: 'Русский' },
  { id: 'en', name: 'Английский' },
  { id: 'tr', name: 'Турецкий' },
  { id: 'ar', name: 'Арабский' },
  { id: 'xx', name: 'Язык не разобрать' }
];
const star5 = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R; return (cx + k * Math.cos(a)).toFixed(2) + ',' + (cy + k * Math.sin(a)).toFixed(2); }).join(' ');
const FLAG_BODY = {
  ru: '<rect width="24" height="5.4" fill="#fff"/><rect y="5.3" width="24" height="5.5" fill="#0039a6"/><rect y="10.6" width="24" height="5.4" fill="#d52b1e"/>',
  en: '<rect width="24" height="16" fill="#012169"/><path d="M0 0L24 16M24 0L0 16" stroke="#fff" stroke-width="3.2"/><path d="M0 0L24 16M24 0L0 16" stroke="#c8102e" stroke-width="1.3"/><path d="M12 0V16M0 8H24" stroke="#fff" stroke-width="5"/><path d="M12 0V16M0 8H24" stroke="#c8102e" stroke-width="2.8"/>',
  tr: '<rect width="24" height="16" fill="#e30a17"/><circle cx="9" cy="8" r="4.6" fill="#fff"/><circle cx="10.4" cy="8" r="3.7" fill="#e30a17"/><polygon points="' + star5(15.6, 8, 2.3, .95) + '" fill="#fff"/>',
  ar: '<rect width="24" height="16" fill="#006c35"/><rect x="5" y="4.4" width="14" height="1.7" rx=".8" fill="#fff"/><rect x="7" y="7.3" width="10" height="1.4" rx=".7" fill="#fff"/><rect x="4" y="10.9" width="16" height="1.2" rx=".6" fill="#fff"/>',
  xx: '<rect width="24" height="16" fill="#e6e6ee"/><text x="12" y="13" font-size="12" font-weight="800" text-anchor="middle" fill="#4b4b60" font-family="sans-serif">?</text>'
};
const flagSVG = (id, h = 13) => `<svg class="flag" viewBox="0 0 24 16" width="${(h * 1.5).toFixed(1)}" height="${h}" aria-hidden="true">${FLAG_BODY[id] || ''}</svg>`;
const flagNested = (id, x, y, w) => `<svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${(w * 2 / 3).toFixed(1)}" viewBox="0 0 24 16" overflow="hidden"><g>${FLAG_BODY[id] || ''}</g><rect width="24" height="16" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="1.2"/></svg>`;

// обычные эмодзи — рисуются шрифтом системы, отдельные файлы не нужны
const EMO = {
  heli: '🚁', sport: '🏎️', suv: '🚙', car: '🚗', star: '⭐',
  plant: '🌿', lab: '🧪', unlock: '🔓', home: '🏠', user: '👤', warn: '⚠️',
  brick: '🧱', chain: '🔗', bolt: '🔩', wheat: '🌾', trailer: '🏕️', house: '🏡', mansion: '🏰',
  plus: '➕', cross: '❌', pencil: '✏️', knife: '🔪', gear: '⚙️', spy: '🕵️', handshake: '🤝'
};
const VEH_ICONS = ['heli', 'sport', 'suv', 'car', 'star'];
const DEFAULT_VEH = [
  { id: 'heli',    icon: 'heli',  name: 'Вертолёт' },
  { id: 'buletti', icon: 'sport', name: 'Buletti' },
  { id: 'royale',  icon: 'suv',   name: 'Royal E' }
];

/* =========================================================
   Состояние: несколько вайпов, у каждого свои соты
   ========================================================= */
const uid = (p = 'v') => p + Math.random().toString(36).slice(2, 7);
const blank = () => ({ clan: '', clanSeen: {}, status: 'unknown', notes: '', attacks: [], houses: {} });
const blankHouse = () => ({ occupied: false, vacant: false, color: '', seen: {}, ours: [], langs: [], nicks: '', quality: '', fence: '', raid: { state: 'none', by: '' }, farms: [], vehicles: [], notes: '' });
const newWipe = o => Object.assign({ id: uid('w'), name: '', serverId: '', start: '', days: 7 }, o);
function canon(v) {                       // одинаковая запись данных независимо от порядка ключей
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
}
const BLANK_CANON = canon(blank());

function defaults() {
  const w = newWipe({ id: 'w1', name: 'Мой сервер' });
  return { version: 5, myClan: '', vehicles: DEFAULT_VEH.map(v => ({ ...v })),
           wipes: [w], byWipe: { w1: {} }, active: 'w1',
           ui: { filters: [], mode: 'any', search: '' } };
}
function normCell(raw, validVeh, migrate) {
  const c = Object.assign(blank(), raw || {});
  delete c.layout;
  if (c.status === 'clean' || c.status === 'ally' || c.status === 'own') c.status = 'normal';
  delete c.mine;
  if (!STATUSES[c.status]) c.status = 'unknown';
  c.clan = String(c.clan || '');
  if (migrate && c.status === 'unknown' && c.clan.trim()) c.status = 'normal';    // раньше «обычный» был статусом по умолчанию
  c.clanSeen = c.clanSeen && typeof c.clanSeen === 'object' ? c.clanSeen : {};
  if (c.clanAt) { splitClans(c.clan).forEach(n => { const k = n.toLowerCase(); if (!c.clanSeen[k]) c.clanSeen[k] = c.clanAt; }); }
  delete c.clanAt;
  c.attacks = Array.isArray(c.attacks) ? c.attacks : [];
  c.houses = c.houses || {};
  for (const h in c.houses) {
    const hh = Object.assign(blankHouse(), c.houses[h]);
    hh.raid = Object.assign({ state: 'none', by: '' }, hh.raid);
    hh.farms = Array.isArray(hh.farms) ? hh.farms : [];
    hh.seen = hh.seen && typeof hh.seen === 'object' ? hh.seen : {};
    hh.ours = Array.isArray(hh.ours) ? hh.ours : [];
    hh.langs = Array.isArray(hh.langs) ? hh.langs : [];
    hh.vehicles = (Array.isArray(hh.vehicles) ? hh.vehicles : []).map(v => v === 'lambo' ? 'buletti' : v).filter(v => !validVeh || validVeh.has(v));
    c.houses[h] = hh;
  }
  return c;
}
function normCells(raw, validVeh, migrate, ownOut) {
  const out = {};
  for (const n in (raw || {})) {
    const r = raw[n];
    if (ownOut && r && (r.status === 'own' || r.mine) && splitClans(r.clan).length === 1) ownOut.push(splitClans(r.clan)[0]);
    out[n] = normCell(r, validVeh, migrate);
  }
  return out;
}
function normalize(src) {
  const o = Object.assign(defaults(), src || {});
  const oldVer = !src || (src.version || 1) < 4;
  const migrate = !src || (src.version || 1) < 5;
  const ownFound = [];
  o.version = 5;
  o.ui = Object.assign(defaults().ui, src && src.ui);
  const savedVeh = src && Array.isArray(src.vehicles) && src.vehicles.length ? src.vehicles : null;
  o.vehicles = (oldVer || !savedVeh ? DEFAULT_VEH : savedVeh).map(v => ({ ...v }));
  const validVeh = new Set(o.vehicles.map(v => v.id));
  o.ui.filters = (o.ui.filters || []).map(f => f === 'veh:lambo' ? 'veh:buletti' : f).filter(f => f !== 'raid:other' && f !== 'status:ally').filter(f => !f.startsWith('veh:') || validVeh.has(f.slice(4)));
  if (src && Array.isArray(src.wipes) && src.wipes.length) {
    o.wipes = src.wipes.map(w => newWipe(w));
    o.byWipe = {};
    o.wipes.forEach(w => { o.byWipe[w.id] = normCells(src.byWipe && src.byWipe[w.id], validVeh, migrate, ownFound); });
  } else {                                           // перенос старых данных: один вайп
    const w = newWipe({ id: 'w1', name: 'Мой сервер', start: (src && src.wipe && src.wipe.start) || '', days: Math.max(1, Math.min(30, parseInt(src && src.wipeDays) || 7)) });
    o.wipes = [w];
    o.byWipe = { w1: normCells(src && src.cells, validVeh, migrate, ownFound) };
    o.active = 'w1';
  }
  delete o.cells; delete o.wipe; delete o.wipeDays;
  if (ownFound.length) {                               // кланы бывших «своих» сот остаются нашими
    const list = splitClans(o.myClan);
    ownFound.forEach(n => { if (!list.some(x => x.toLowerCase() === n.toLowerCase())) list.push(n); });
    o.myClan = list.join(', ');
  }
  return o;
}
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return normalize(JSON.parse(raw)); } catch (e) { /* ignore */ }
  return defaults();
}
let state = load();
// state.cells — «окно» на соты выбранного вайпа (в сохранение не попадает)
function bind() {
  if (!state.wipes.length) state.wipes.push(newWipe({ name: 'Мой сервер' }));
  state.wipes.forEach(w => { if (!state.byWipe[w.id]) state.byWipe[w.id] = {}; });
  if (!state.wipes.some(w => w.id === state.active)) state.active = state.wipes[state.wipes.length - 1].id;
  Object.defineProperty(state, 'cells', { value: state.byWipe[state.active], enumerable: false, writable: true, configurable: true });
}
bind();
const curWipe = () => state.wipes.find(w => w.id === state.active);

let saveFailed = false;
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { if (!saveFailed) { saveFailed = true; toast('Браузер не даёт сохранить данные — сделайте экспорт'); } }
  if (cloudOn && synced) detectChanges();
}

const cellOf = n => state.cells[n] || blank();
const ensure = n => state.cells[n] || (state.cells[n] = blank());
const houseOf = (n, h) => (cellOf(n).houses[h]) || blankHouse();
const ensureHouse = (n, h) => { const c = ensure(n); return c.houses[h] || (c.houses[h] = blankHouse()); };

/* =========================================================
   Утилиты
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const pad = n => String(n).padStart(2, '0');
const emo = name => `<span class="emo" aria-hidden="true">${EMO[name] || ''}</span>`;
const vehOf = id => state.vehicles.find(v => v.id === id);
const sameName = (a, b) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
function splitClans(s) { return String(s || '').split(/[,;]+/).map(x => x.trim()).filter(Boolean); }
// статус соты; если клан вписан, а статус не выбран (старые вайпы), это «Обычный клан»
function effStatus(c) {
  return c.status !== 'unknown' ? c.status : splitClans(c.clan).length ? 'normal' : 'unknown';
}
const ourClans = () => splitClans(state.myClan);
const isOurClan = name => ourClans().some(x => sameName(x, name));
function absorbOwn(raw) {                 // чужие строки со старым статусом «Свой клан»
  if (!raw || (raw.status !== 'own' && !raw.mine)) return;
  const cl = splitClans(raw.clan);
  if (cl.length !== 1) return;                        // на соте несколько кланов: непонятно, какой наш
  const list = ourClans();
  if (!list.some(x => sameName(x, cl[0]))) list.push(cl[0]);
  state.myClan = list.join(', ');
}
function toggleOurClan(name) {
  const list = ourClans().filter(x => !sameName(x, name));
  if (list.length === ourClans().length) list.push(name);
  state.myClan = list.join(', ');
}
function touchClans(c) {                  // когда клан впервые появился в базе
  const now = Date.now(), next = {};
  splitClans(c.clan).forEach(n => { const k = n.toLowerCase(); next[k] = (c.clanSeen && c.clanSeen[k]) || now; });
  c.clanSeen = next;
}
const fmtDT = ts => new Date(ts).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const fmtStart = w => w.start ? new Date(w.start).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'дата не задана';
const stamp = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const nowLocalInput = () => { const d = new Date(); d.setSeconds(0, 0); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };

let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

function oursPlayersHTML(h) {
  return splitNicks(h.nicks).map(n => segBtn(`data-act="ourplayer" data-v="${esc(n.toLowerCase())}"`, (h.ours || []).includes(n.toLowerCase()), '✓ ' + esc(n))).join('');
}
function oursRowHTML(c) {
  const cl = splitClans(c.clan);
  return cl.length ? cl.map(x => segBtn(`data-act="ours" data-v="${esc(x)}"`, isOurClan(x), emo('star') + esc(x) + (isOurClan(x) ? ' — наш клан' : ' — отметить нашим'))).join('') : '';
}
function houseHasData(h) {
  return !!(h.occupied || h.vacant || (h.langs && h.langs.length) || h.nicks || h.quality || h.fence || h.notes || h.farms.length || h.vehicles.length || h.raid.state !== 'none');
}
function touchNicks(h) {                 // запоминаем, когда ник впервые появился в базе
  const now = Date.now(), next = {};
  splitNicks(h.nicks).forEach(n => { const k = n.toLowerCase(); next[k] = (h.seen && h.seen[k]) || now; });
  h.seen = next;
  h.ours = (h.ours || []).filter(k => next[k]);      // галочка остаётся только у ников, которые ещё в списке
}
const splitNicks = s => String(s || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);

// игроки, которых заметили на соте, с номерами участков
function playersOf(n) {
  const map = new Map();
  Object.keys(cellOf(n).houses).map(Number).sort((a, b) => a - b).forEach(pn => {
    splitNicks(cellOf(n).houses[pn].nicks).forEach(nick => {
      const k = nick.toLowerCase();
      if (!map.has(k)) map.set(k, { nick, plots: [], ours: false });
      const e = map.get(k); e.plots.push(pn);
      if ((cellOf(n).houses[pn].ours || []).includes(k)) e.ours = true;
    });
  });
  return [...map.values()];
}

// что есть в соте / в доме — для фильтров
function cellFlags(c) {
  const f = new Set(), es = effStatus(c);
  if (es !== 'unknown') f.add('status:' + es);
  if (splitClans(c.clan).some(isOurClan)) f.add('ours');
  if (es === 'cheater') f.add('cheater');
  if (c.attacks.some(a => !a.avenged)) f.add('attacked');
  return f;
}
function houseFlags(h) {
  const f = new Set();
  h.vehicles.forEach(v => f.add('veh:' + v));
  if (h.fence) f.add('fence:' + h.fence);
  if (h.raid.state === 'us') f.add('raid:us:house');
  if (h.raid.state === 'other') f.add('raid:other:house');
  h.farms.forEach(fm => {
    f.add('farm:' + fm.type);
    if (fm.raid === 'us') f.add('raid:us:' + fm.type);
    if (fm.raid === 'other') f.add('raid:other:' + fm.type);
  });
  return f;
}
function groupOf(id) {
  if (id.startsWith('status:') || id === 'cheater' || id === 'attacked' || id === 'ours') return 'cell';
  return id.startsWith('veh:') ? 'veh' : id.startsWith('farm:') ? 'farm' : id.startsWith('fence:') ? 'fence'
       : id.startsWith('raid:us:') ? 'us' : id.startsWith('raid:other:') ? 'other' : 'misc';
}
function activeGroups() {                 // выбранные метки по группам
  const g = {};
  state.ui.filters.forEach(id => { (g[groupOf(id)] = g[groupOf(id)] || []).push(id); });
  return g;
}
const hasHouseFilters = () => Object.keys(activeGroups()).some(k => k !== 'cell');
// дом подходит, если в каждой выбранной группе у него есть хотя бы одна из меток
function houseMatches(h) {
  const g = activeGroups(), f = houseFlags(h);
  return Object.keys(g).filter(k => k !== 'cell').every(k => g[k].some(id => f.has(id)));
}
function haystack(c, n) {
  const parts = [n, c.clan, c.notes];
  c.attacks.forEach(a => parts.push(a.who, a.note));
  Object.values(c.houses).forEach(h => {
    parts.push(h.nicks, h.notes, h.raid.by);
    h.farms.forEach(f => parts.push(f.by));
  });
  return parts.join(' ').toLowerCase();
}
function isFiltering() { return state.ui.filters.length > 0 || state.ui.search.trim() !== ''; }
function matches(n) {
  const c = cellOf(n), ui = state.ui, g = activeGroups();
  if (g.cell) { const f = cellFlags(c); if (!g.cell.some(id => f.has(id))) return false; }
  if (hasHouseFilters() && !Object.values(c.houses).some(houseMatches)) return false;
  const q = ui.search.trim().toLowerCase();
  return !q || haystack(c, n).includes(q);
}

/* =========================================================
   Общая база клана (Supabase): без аккаунтов, вход по паролю клана
   ========================================================= */
const CLOUD = window.CLOUD || {};
const cloudOn = !!(CLOUD.url && CLOUD.key);
let cloudPass = '';
try { cloudPass = localStorage.getItem('cd-pass') || ''; } catch (e) { /* ignore */ }
const snap = {};                 // ключ -> JSON так, как он лежит на сервере
const dirty = new Set();         // что изменили у себя и ещё не отправили
const held = new Map();          // чужие правки открытой соты: применим после закрытия окна
let since = '1970-01-01T00:00:00Z', flushSeq = 0, synced = false, pulling = false, pushTimer = null;
let syncState = cloudOn ? (cloudPass ? 'connecting' : 'nopass') : 'off';
const SYNC_TXT = { nopass: 'Введите пароль клана', connecting: 'Подключаюсь…', ok: 'Общая карта · онлайн', saving: 'Сохраняю…', offline: 'Нет связи, повторю', badpass: 'Неверный пароль', nosetup: 'База ещё не настроена' };

function setSync(s) {
  syncState = s;
  const el = $('#sync'); if (!el) return;
  if (!cloudOn) { el.hidden = true; return; }
  el.hidden = false;
  el.className = 'sync ' + (s === 'ok' ? 'ok' : (s === 'saving' || s === 'connecting') ? s : 'bad');
  el.innerHTML = '<i></i>' + SYNC_TXT[s];
}

async function rpc(fn, args) {
  const r = await fetch(CLOUD.url.replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, {
    method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args)
  });
  if (!r.ok) {
    let msg = ''; try { msg = (await r.json()).message || ''; } catch (e) { /* ignore */ }
    throw new Error(msg || ('HTTP ' + r.status));
  }
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

const metaOf = () => ({ myClan: state.myClan, vehicles: state.vehicles, wipes: state.wipes });
function keyVal(k) {
  if (k === 'meta') return metaOf();
  const m = /^cell:([^:]+):(\d+)$/.exec(k); if (!m) return null;
  const c = state.byWipe[m[1]] && state.byWipe[m[1]][m[2]];
  return !c || canon(c) === BLANK_CANON ? null : c;
}
const keySnap = k => { const v = keyVal(k); return v === null ? null : canon(v); };
function currentKeys() {
  const keys = new Set(['meta', ...Object.keys(snap)]);
  for (const w in state.byWipe) for (const n in state.byWipe[w]) keys.add(`cell:${w}:${n}`);
  return keys;
}
function detectChanges() {
  currentKeys().forEach(k => {
    const cur = keySnap(k);
    if (cur !== (snap[k] ?? null)) { snap[k] = cur; markDirty(k); }
  });
}
function markDirty(k) {
  dirty.add(k); setSync('saving');
  clearTimeout(pushTimer); pushTimer = setTimeout(flush, 700);
}
async function flush() {
  if (!cloudOn || !cloudPass || !synced || !dirty.size) return;
  flushSeq++;
  for (const k of [...dirty]) {
    dirty.delete(k);
    try {
      const v = keyVal(k);
      if (v === null) await rpc('cd_del', { p_pw: cloudPass, p_k: k });
      else await rpc('cd_put', { p_pw: cloudPass, p_k: k, p_d: v });
      held.delete(k);
    } catch (e) { dirty.add(k); syncError(e); return; }
  }
  flushSeq++;
  if (dirty.size) { clearTimeout(pushTimer); pushTimer = setTimeout(flush, 300); } else setSync('ok');
}
function syncError(e) {
  const m = String((e && e.message) || '');
  if (/bad password/i.test(m)) { cloudPass = ''; try { localStorage.removeItem('cd-pass'); } catch (_) { /* ignore */ } setSync('badpass'); }
  else if (/could not find the function|PGRST202|HTTP 404/i.test(m)) setSync('nosetup');
  else setSync('offline');
}
const hasLocalData = () => Object.values(state.byWipe).some(b => Object.values(b).some(c => canon(c) !== BLANK_CANON));

function firstSync(rows) {
  const localHas = hasLocalData();
  if (!rows.length) { synced = true; try { localStorage.setItem('cd-synced', '1'); } catch (e) { /* ignore */ } detectChanges(); return; }
  let wasSynced = false; try { wasSynced = !!localStorage.getItem('cd-synced'); } catch (e) { /* ignore */ }
  if (localHas && !wasSynced) { download(`legendary-detective-local-backup-${stamp()}.json`); toast('Подключились к общей карте. Прежние данные этого устройства сохранены в файл.'); }
  for (const w in state.byWipe) for (const n in state.byWipe[w]) delete state.byWipe[w][n];   // сервер главнее
  applyRows(rows);
  synced = true; try { localStorage.setItem('cd-synced', '1'); } catch (e) { /* ignore */ }
}

function applyRows(rows) {
  let touched = false;
  for (const r of rows) if (r.u > since) since = r.u;
  rows.filter(r => r.k === 'meta').forEach(r => {
    const m = r.d || {};
    const next = {
      myClan: typeof m.myClan === 'string' ? m.myClan : state.myClan,
      vehicles: Array.isArray(m.vehicles) && m.vehicles.length ? m.vehicles.map(v => ({ ...v })) : state.vehicles,
      wipes: Array.isArray(m.wipes) && m.wipes.length ? m.wipes.map(w => newWipe(w)) : state.wipes
    };
    if (canon(next) === snap.meta) return;               // ничего нового
    state.myClan = next.myClan; state.vehicles = next.vehicles; state.wipes = next.wipes;
    for (const w in state.byWipe) if (!state.wipes.some(x => x.id === w)) delete state.byWipe[w];
    bind();
    snap.meta = canon(metaOf()); touched = true;
  });
  rows.filter(r => r.k !== 'meta').forEach(r => {
    const m = /^cell:([^:]+):(\d+)$/.exec(r.k); if (!m) return;
    const wid = m[1], n = m[2];
    if (ctx && ctx.kind === 'cell' && state.active === wid && String(ctx.n) === n) { held.set(r.k, r); return; }
    if (!r.gone) absorbOwn(r.d);
    const val = r.gone ? null : normCell(r.d);
    const incoming = val && canon(val) !== BLANK_CANON ? canon(val) : null;
    if (incoming === (snap[r.k] ?? null)) return;        // такие данные у нас уже есть
    const bucket = state.byWipe[wid] || (state.byWipe[wid] = {});
    if (incoming === null) delete bucket[n]; else bucket[n] = val;
    snap[r.k] = incoming; touched = true;
  });
  if (touched) {
    save(); renderAll();
    if (ctx && ctx.kind === 'summary' && !ctx.rvForm) modal.innerHTML = summaryHTML();   // не стираем то, что человек вводит
  }
}
function applyHeld() {
  if (!held.size) return;
  const rows = [...held.values()].filter(r => !dirty.has(r.k)); held.clear();
  if (rows.length) applyRows(rows);
}

async function pull() {
  if (!cloudOn || !cloudPass || pulling || dirty.size) return;
  pulling = true; const seq = flushSeq;
  try {
    const rows = await rpc('cd_get', { p_pw: cloudPass, p_since: since });
    if (seq !== flushSeq || dirty.size) return;        // как раз что-то отправляли: применим при следующем опросе
    if (!synced) firstSync(rows); else applyRows(rows);
    setSync('ok');
  } catch (e) { syncError(e); }
  finally { pulling = false; }
}
function askPass() {
  const p = window.prompt('Общий пароль клана:', '');
  if (p === null || !p.trim()) return;
  cloudPass = p.trim(); try { localStorage.setItem('cd-pass', cloudPass); } catch (e) { /* ignore */ }
  setSync('connecting'); pull();
}
$('#sync').addEventListener('click', askPass);

/* =========================================================
   Карта Хайлендса
   ========================================================= */
const hexes = [];
ROWS.forEach((row, r) => row.forEach(([id, xh]) => hexes.push({ id, xh, row: r, x: xh * HW, y: r * 1.5 * S })));
const occ = new Set(hexes.map(h => h.row + ',' + h.xh));
const DIRS = [[0, 2], [1, 1], [1, -1], [0, -2], [-1, -1], [-1, 1]];
const vtx = (h, i) => [h.x + S * Math.cos((60 * i - 30) * Math.PI / 180), h.y + S * Math.sin((60 * i - 30) * Math.PI / 180)];
const hexPts = (h, k = 1) => [0, 1, 2, 3, 4, 5].map(i => { const [px, py] = vtx(h, i); return ((px - h.x) * k + h.x).toFixed(1) + ',' + ((py - h.y) * k + h.y).toFixed(1); }).join(' ');
const shortClan = (s, max = 11) => { s = (s || '').trim(); return s.length > max ? s.slice(0, max - 1) + '…' : s; };

function renderMap() {
  const filtering = isFiltering();
  let cellsSvg = '';
  const baseHexes = hexes.filter(h => h.id === 'base');

  hexes.forEach(h => {
    if (typeof h.id === 'number') {
      const n = h.id, c = cellOf(n);
      const es = effStatus(c), st = STATUSES[es];
      const style = es === 'unknown' ? 'fill:#25252b;stroke:#3f3f4b' : `fill:${st.color};fill-opacity:${st.op};stroke:${st.color}`;
      const dim = filtering && !matches(n);
      const hit = filtering && !dim;
      const clans = splitClans(c.clan), hasClan = clans.length > 0;
      let g = `<g class="cell${dim ? ' dim' : ''}" data-n="${n}" tabindex="0" role="button" aria-label="Сота ${n}${hasClan ? ', ' + esc(c.clan) : ''}">`;
      g += `<polygon class="hex" points="${hexPts(h)}" style="${style}"/>`;
      if (hit) g += `<polygon class="hit" points="${hexPts(h)}"/>`;
      g += `<text class="num" x="${h.x}" y="${clans.length > 1 ? h.y - 9 : hasClan ? h.y - 2 : h.y + 7}">${n}</text>`;
      if (clans.length === 1) g += `<text class="clan${isOurClan(clans[0]) ? ' ours' : ''}" x="${h.x}" y="${h.y + 14}">${esc(shortClan(clans[0]))}</text>`;
      else if (clans.length > 1) {
        const more = clans.length > 2 ? ' +' + (clans.length - 2) : '';
        g += `<text class="clan small${isOurClan(clans[0]) ? ' ours' : ''}" x="${h.x}" y="${h.y + 7}">${esc(shortClan(clans[0], 10))}</text><text class="clan small${isOurClan(clans[1]) ? ' ours' : ''}" x="${h.x}" y="${h.y + 18}">${esc(shortClan(clans[1], 9) + more)}</text>`;
      }
      if (c.attacks.some(a => !a.avenged)) {
        g += `<g transform="translate(${h.x + 19} ${h.y - 24})"><circle r="11.5" fill="#1b1b21" stroke="#ff9f1c" stroke-width="1.6"/><text class="kn" y="4.6">${EMO.knife}</text></g>`;
      }
      g += '</g>';
      cellsSvg += g;
    } else if (h.id !== 'base') {
      cellsSvg += `<g class="poi"><polygon points="${hexPts(h)}" fill="#1f1f27" style="stroke:#34344a"/><g class="ico" transform="translate(${h.x} ${h.y}) scale(.9)">${POI[h.id]}</g></g>`;
    }
  });

  // центральная постройка из трёх сот
  if (baseHexes.length) {
    const cx = baseHexes.reduce((a, h) => a + h.x, 0) / baseHexes.length;
    const cy = baseHexes.reduce((a, h) => a + h.y, 0) / baseHexes.length;
    const polys = baseHexes.map(h => `<polygon points="${hexPts(h)}" fill="#2a2638" stroke="#2a2638" stroke-width="1.5"/>`).join('');
    cellsSvg += `<g class="poi">${polys}<g transform="translate(${cx} ${cy + 2})"><path d="M-24 -2L0 -16L24 -4V14H-24z" fill="#46395f" stroke="#a98be0" stroke-width="2.5" stroke-linejoin="round"/><rect x="-8" y="2" width="16" height="12" fill="#1d1a26"/></g></g>`;
  }

  // граница района
  let d = '';
  hexes.forEach(h => DIRS.forEach(([dr, dx], i) => {
    if (!occ.has((h.row + dr) + ',' + (h.xh + dx))) {
      const a = vtx(h, i), b = vtx(h, (i + 1) % 6);
      d += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
    }
  }));

  const minX = Math.min(...hexes.map(h => h.x)) - HW - 10, maxX = Math.max(...hexes.map(h => h.x)) + HW + 10;
  const minY = Math.min(...hexes.map(h => h.y)) - S - 10, maxY = Math.max(...hexes.map(h => h.y)) + S + 10;
  const svg = $('#map');
  svg.setAttribute('viewBox', `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);
  svg.innerHTML = cellsSvg + `<path class="outline" d="${d}"/>`;
}

$('#map').addEventListener('click', e => {
  const g = e.target.closest('.cell'); if (g) openCell(Number(g.dataset.n));
});
$('#map').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('cell')) {
    e.preventDefault(); openCell(Number(e.target.dataset.n));
  }
});

/* =========================================================
   Списки: замеченные кланы и игроки
   ========================================================= */
function renderLists() {
  const clans = new Map(), players = new Map();
  for (let n = 1; n <= 51; n++) {
    const c = cellOf(n), es = effStatus(c);
    splitClans(c.clan).forEach(cn => {
      const k = cn.toLowerCase(), ts = (c.clanSeen && c.clanSeen[k]) || 0;
      if (!clans.has(k)) clans.set(k, { name: cn, cells: [], color: STATUSES[es].color, ts, ours: isOurClan(cn) });
      const e = clans.get(k); if (!e.cells.includes(n)) e.cells.push(n); e.ts = Math.min(e.ts, ts);
    });
    Object.keys(c.houses).map(Number).sort((a, b) => a - b).forEach(pn => {
      const h = c.houses[pn];
      splitNicks(h.nicks).forEach(nick => {
        const k = nick.toLowerCase(), ts = (h.seen && h.seen[k]) || 0;
        if (!players.has(k)) players.set(k, { nick, places: [], ts, ours: false });
        const e = players.get(k); e.places.push({ n, plot: pn }); e.ts = Math.min(e.ts, ts);
        if ((h.ours || []).includes(k)) e.ours = true;
      });
    });
  }
  const filtering = isFiltering();
  const newest = (a, b, nameA, nameB) => (b.ts - a.ts) || nameA.localeCompare(nameB, 'ru');   // сверху последние добавленные
  const cl = [...clans.values()].sort((a, b) => newest(a, b, a.name, b.name));
  const pl = [...players.values()].sort((a, b) => newest(a, b, a.nick, b.nick));
  $('#clanCnt').textContent = cl.length || '';
  $('#plCnt').textContent = pl.length || '';
  $('#clanList').innerHTML = cl.length ? cl.map(x => `
    <div class="li${filtering && !x.cells.some(matches) ? ' dim' : ''}">
      <button type="button" class="nm${x.ours ? ' ours' : ''}" data-n="${x.cells[0]}"><i class="dot" style="background:${x.color}"></i>${esc(x.name)}</button>
      <div class="places">${x.cells.map(n => `<button type="button" class="pl-chip" data-n="${n}">сота ${n}</button>`).join('')}</div>
    </div>`).join('') : '<p class="empty">Пока никого не заметили.</p>';
  $('#plList').innerHTML = pl.length ? pl.map(x => `
    <div class="li${filtering && !x.places.some(p => matches(p.n)) ? ' dim' : ''}">
      <button type="button" class="nm${x.ours ? ' ours' : ''}" data-n="${x.places[0].n}" data-h="${x.places[0].plot}">${x.ours ? '<span class="okmark">✓</span>' : emo('user')} ${esc(x.nick)}</button>
      <div class="places">${x.places.map(p => `<button type="button" class="pl-chip" data-n="${p.n}" data-h="${p.plot}">сота ${p.n} · уч. ${p.plot}</button>`).join('')}</div>
    </div>`).join('') : '<p class="empty">Пока никого не заметили.</p>';
}
$('.stage').addEventListener('click', e => {
  const b = e.target.closest('.side [data-n]'); if (!b) return;
  openCell(Number(b.dataset.n), b.dataset.h ? Number(b.dataset.h) : null);
});

/* =========================================================
   Фильтры
   ========================================================= */
function filterDefs() {
  return [
    { g: 'Соседи', items: [
      { id: 'status:normal', icon: 'user', label: 'Обычный клан' },
      { id: 'status:suspect', icon: 'spy', label: 'Подозрительный клан' },
      { id: 'cheater', icon: 'warn', label: 'Читеры' },
      { id: 'ours', icon: 'star', label: 'Наш клан' },
      { id: 'attacked', icon: 'knife', label: 'Нападали на нас' }] },
    { g: 'Техника', items: state.vehicles.map(v => ({ id: 'veh:' + v.id, icon: v.icon, label: v.name })) },
    { g: 'Постройки', items: [{ id: 'farm:plant', icon: 'plant', label: 'Плантации' }, { id: 'farm:lab', icon: 'lab', label: 'Лаборатории' }] },
    { g: 'Заборы', items: FENCES.map(f => ({ id: 'fence:' + f.id, icon: f.icon, label: f.id === 'none' ? 'Без забора' : f.name })) },
    { g: 'Мы вскрыли', items: [{ id: 'raid:us:house', icon: 'home', label: 'Дом' }, { id: 'raid:us:lab', icon: 'lab', label: 'Лабу' }, { id: 'raid:us:plant', icon: 'plant', label: 'Плантацию' }] },
    { g: 'Вскрыли другие', items: [{ id: 'raid:other:house', icon: 'home', label: 'Дом' }, { id: 'raid:other:lab', icon: 'lab', label: 'Лабу' }, { id: 'raid:other:plant', icon: 'plant', label: 'Плантацию' }] }
  ];
}
function renderFilters() {
  $('#filters').innerHTML = filterDefs().map(grp => `
    <div class="fgroup"><span>${grp.g}:</span>${grp.items.map(it => `
      <button class="chip ${state.ui.filters.includes(it.id) ? 'on' : ''}" data-f="${esc(it.id)}">${emo(it.icon)}${esc(it.label)}</button>`).join('')}
    </div>`).join('');
}
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  const id = b.dataset.f, a = state.ui.filters;
  state.ui.filters = a.includes(id) ? a.filter(x => x !== id) : [...a, id];
  save(); renderFilters(); renderMap(); renderLists();
});
$('#clearFilters').onclick = () => { state.ui.filters = []; state.ui.search = ''; $('#search').value = ''; save(); renderFilters(); renderMap(); renderLists(); };
$('#search').addEventListener('input', e => { state.ui.search = e.target.value; save(); renderMap(); renderLists(); });

/* =========================================================
   Вайп: время считается на лету
   ========================================================= */
function buildWipeBar() {
  const n = curWipe().days;
  $('#wbar').innerHTML = Array.from({ length: n }, () => '<div class="wseg"><i></i></div>').join('');
  $('#wdays').innerHTML = Array.from({ length: n }, (_, i) => `<span>Д${i + 1}</span>`).join('');
}
function dur(ms) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
  return (d ? d + ' д ' : '') + `${pad(h)}:${pad(m)}:${pad(s)}`;
}
function tickWipe() {
  const w = curWipe(), n = w.days;
  const startMs = w.start ? new Date(w.start).getTime() : NaN;
  const segs = document.querySelectorAll('#wbar .wseg');
  const days = document.querySelectorAll('#wdays span');
  const now = Date.now();
  let title = 'Задайте дату старта вайпа', meta = 'Откройте список вайпов справа сверху и нажмите карандаш, чтобы задать дату и время старта', frac = 0;
  if (!isNaN(startMs)) {
    const endMs = startMs + n * 864e5;
    frac = Math.max(0, Math.min(1, (now - startMs) / (endMs - startMs)));
    const endTxt = new Date(endMs).toLocaleString('ru-RU', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    if (now < startMs) { title = `До старта <small>${dur(startMs - now)}</small>`; meta = `Конец вайпа: ${endTxt}`; }
    else if (now >= endMs) { title = 'Вайп завершён'; meta = `Закончился ${endTxt}. Новый вайп создаётся в списке справа сверху.`; }
    else {
      const day = Math.min(n, Math.floor(frac * n) + 1);
      title = `День ${day} из ${n} <small>· осталось ${dur(endMs - now)}</small>`;
      meta = `Прошло ${dur(now - startMs)} · конец вайпа: ${endTxt}`;
    }
  }
  if (segs.length !== n) buildWipeBar();
  document.querySelectorAll('#wbar .wseg').forEach((s, i) => {
    const f = Math.max(0, Math.min(1, frac * n - i));
    s.firstElementChild.style.width = (f * 100).toFixed(2) + '%';
  });
  const cur = (!isNaN(startMs) && frac > 0 && frac < 1) ? Math.floor(frac * n) : -1;
  document.querySelectorAll('#wdays span').forEach((d, i) => d.classList.toggle('now', i === cur));
  $('#wipeNow').innerHTML = title;
  $('#wipeMeta').textContent = meta;
  $('#wbar').setAttribute('aria-valuenow', Math.round(frac * 100));
}

/* выпадающий список вайпов */
const wMenu = $('#wselMenu'), wBtn = $('#wselBtn');
function renderWipeSelect() {
  const w = curWipe();
  $('#wselMain').textContent = (w.name || 'Без названия') + (w.serverId ? ' · ' + w.serverId : '');
  $('#wselSub').textContent = 'старт ' + fmtStart(w);
  const list = [...state.wipes].sort((a, b) => (b.start || '').localeCompare(a.start || ''));
  wMenu.innerHTML = list.map(x => `
    <div class="wsel-item ${x.id === state.active ? 'active' : ''}" role="option" aria-selected="${x.id === state.active}" tabindex="0" data-w="${esc(x.id)}">
      <span><b>${esc(x.name || 'Без названия')}</b>${x.serverId ? `<span class="sid">${esc(x.serverId)}</span>` : ''}</span>
      <button type="button" class="wedit" data-edit="${esc(x.id)}" aria-label="Изменить вайп">${emo('pencil')}</button>
      <small>старт ${fmtStart(x)}</small>
    </div>`).join('') + `
    <div class="wsel-foot">
      <button type="button" class="btn" data-wact="new">${emo('plus')} Новый вайп</button>
      <button type="button" class="btn" data-wact="settings">${emo('gear')} Настройки</button>
    </div>`;
}
function toggleWipeMenu(open) {
  const show = open === undefined ? wMenu.hidden : open;
  wMenu.hidden = !show; wBtn.setAttribute('aria-expanded', String(show));
}
wBtn.addEventListener('click', e => { e.stopPropagation(); toggleWipeMenu(); });
wMenu.addEventListener('click', e => {
  e.stopPropagation();
  const ed = e.target.closest('[data-edit]');
  if (ed) { toggleWipeMenu(false); return openWipeModal(ed.dataset.edit); }
  const act = e.target.closest('[data-wact]');
  if (act) { toggleWipeMenu(false); return act.dataset.wact === 'new' ? openWipeModal(null) : openSettings(); }
  const it = e.target.closest('.wsel-item');
  if (it) { state.active = it.dataset.w; bind(); save(); toggleWipeMenu(false); renderAll(); }
});
wMenu.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('wsel-item')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('click', () => toggleWipeMenu(false));

/* =========================================================
   Статистика и подвал
   ========================================================= */
function renderStats() {
  let filled = 0, cheaters = 0, raided = 0, attacks = 0;
  for (let n = 1; n <= 51; n++) {
    const c = cellOf(n);
    if (c.clan || c.notes || c.status !== 'unknown' || Object.values(c.houses).some(houseHasData)) filled++;
    if (c.status === 'cheater') cheaters++;
    if (c.attacks.some(a => !a.avenged)) attacks++;
    Object.values(c.houses).forEach(h => { if (h.raid.state === 'us') raided++; h.farms.forEach(f => { if (f.raid === 'us') raided++; }); });
  }
  attacks += cellOf(0).attacks.filter(a => !a.avenged).length;
  $('#statLine').textContent = `Хайлендс · изучено ${filled} из 51 · читеров ${cheaters} · мы вскрыли ${raided} · мстить: ${attacks}`;
}
function renderLegend() {
  const sw = (color, op) => `<i class="sw" style="border-color:${color}"><b style="background:${color};opacity:${op}"></b></i>`;
  $('#legend').innerHTML = `
    <b>УСЛОВНЫЕ ОБОЗНАЧЕНИЯ</b>
    <span class="lg">${sw('#4a4a56', 0)}нет данных</span>
    ${['normal', 'suspect', 'cheater'].map(id => `<span class="lg">${sw(STATUSES[id].color, STATUSES[id].op + .12)}${STATUSES[id].name}</span>`).join('')}
    <span class="lg"><b class="glow-name">Название</b> наш клан</span>
    <span class="lg"><i class="ck-mini">✓</i>в доме живёт наш игрок</span>
    <span class="lg">${flagSVG('ru', 11)}${flagSVG('en', 11)}${flagSVG('tr', 11)}${flagSVG('ar', 11)}язык игроков в доме</span>
    <span class="lg" style="color:var(--text)">${emo('knife')} Нападали на нас</span>
    <span class="lg">${sw('#4df2ff', 0)}подходит под фильтр</span>
    <span class="lg"><i class="ring" style="border-color:var(--purple);background:#9455e688"></i>дом заселён</span>
    <span class="lg"><i class="ring" style="border-color:var(--us);background:#7ddc3c88"></i>дом вскрыли мы</span>
    <span class="lg"><i class="ring" style="border-color:var(--other);background:#ff9f1c88"></i>дом вскрыли другие</span>
    <span class="lg"><i class="ring" style="border-color:#f5f5f7;background:#f5f5f7aa"></i>участок пустой</span>
    <span class="lg"><i class="ring" style="border-color:var(--line-2)"></i>нет записей</span>`;
}

/* =========================================================
   Окна
   ========================================================= */
const overlay = $('#overlay'), modal = $('#modal');
let ctx = null;   // {kind:'cell'|'summary'|'settings'|'wipe', ...}

function openModal() { overlay.hidden = false; document.body.style.overflow = 'hidden'; }
function closeModal() { overlay.hidden = true; document.body.style.overflow = ''; ctx = null; renderMap(); renderLists(); renderStats(); applyHeld(); }
overlay.addEventListener('mousedown', e => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!overlay.hidden) closeModal(); else toggleWipeMenu(false);
});

/* --- окно соты --- */
function openCell(n, house) {
  ctx = { kind: 'cell', n, mode: 'view', tab: 'cell', house: house || null };
  renderCellModal(); openModal();
}
const segBtn = (attrs, on, label, extra = '') => `<button type="button" class="opt ${extra} ${on ? 'on' : ''}" ${attrs}>${label}</button>`;

// клан и замеченные игроки — всегда на виду
function intelHTML(n) {
  const c = cellOf(n), es = effStatus(c), st = STATUSES[es], pl = playersOf(n), clans = splitClans(c.clan);
  return `<div class="intel">
    <div class="intel-row"><span class="lbl">${clans.length > 1 ? 'Кланы' : 'Клан'}</span>${clans.length ? clans.map(x => `<span class="clan-name${isOurClan(x) ? ' ours' : ''}">${esc(x)}</span>`).join('<span class="none">,</span>') : '<span class="none">не указан</span>'}
      ${es !== 'unknown' ? `<span class="badge" style="background:${st.color};${es === 'cheater' ? '' : 'color:#1b1b21'}">${st.name}</span>` : ''}</div>
    <div class="intel-row"><span class="lbl">Замечены</span>${pl.length ? pl.map(p => `<span class="tag${p.ours ? ' ours' : ''}">${p.ours ? '✓ ' : ''}${esc(p.nick)} <small>уч. ${p.plots.join(', ')}</small></span>`).join('') : '<span class="none">пока никого</span>'}</div>
  </div>`;
}

function plotState(h) {
  return h.raid.state === 'us' || h.farms.some(f => f.raid === 'us') ? 'us'
       : h.raid.state === 'other' || h.farms.some(f => f.raid === 'other') ? 'other'
       : houseHasData(h) ? 'data' : '';
}
function plotColor(h) {
  if (h.color) return h.color;
  if (h.vacant) return '#f5f5f7';
  const s = plotState(h);
  return s === 'us' ? '#7ddc3c' : s === 'other' ? '#ff9f1c' : '#9455e6';
}
function plotsHTML(n) {
  const c = cellOf(n), L = LAYOUTS[layoutKey(n)];
  let g = L.fence ? `<path class="fence" d="${L.fence}"/>` : '';
  for (let i = 1; i <= L.count; i++) {
    const h = c.houses[i] || blankHouse(), [fx, fy] = L.pts[i];
    const cx = fx * L.w, cy = fy * L.h;
    const langs = (h.langs || []).slice(0, 3), fw = 21, gap = 3;
    const fx0 = cx - (langs.length * fw + (langs.length - 1) * gap) / 2;
    g += `<g class="pm${houseHasData(h) ? ' on' : ''}${ctx.house === i ? ' sel' : ''}${hasHouseFilters() && houseMatches(h) ? ' flt' : ''}" data-act="house" data-h="${i}" style="--c:${plotColor(h)}" role="button" aria-label="Участок ${i}"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${L.r}"/>`
      + (langs.length ? `<g class="langs">${langs.map((l, k) => flagNested(l, fx0 + k * (fw + gap), cy + L.r + 2, fw)).join('')}</g>` : '')
      + ((h.ours || []).length ? `<g class="ck" transform="translate(${(cx + L.r * .8).toFixed(1)} ${(cy - L.r * .8).toFixed(1)})"><circle r="12" fill="#22c55e" stroke="#0b3d1c" stroke-width="2"/><path d="M-5.5 0.5L-1.5 4.5L6 -4" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g>` : '')
      + '</g>';
  }
  return g;
}
function layoutHTML(n) {
  const L = LAYOUTS[layoutKey(n)], block = layoutKey(n) === 'block';
  return `<div class="plots-head"><b>Участки поселения</b></div>
    <p class="hint">${block ? 'Эта сота рядом с блокпостом: дома стоят слева, за забором (жирная белая линия). ' : ''}Нажмите на дом на схеме. Дом с записями или отметкой «заселён» закрашивается.</p>
    <div class="plotmap"><img src="${L.img()}" alt="Схема поселения с участками"><svg id="plots" viewBox="0 0 ${L.w} ${L.h}">${plotsHTML(n)}</svg></div>`;
}

function houseSummaryHTML(n, hn) {
  const h = houseOf(n, hn);
  const q = QUALITY.find(x => x.id === h.quality), f = FENCES.find(x => x.id === h.fence);
  const vehs = h.vehicles.map(vehOf).filter(Boolean);
  const rows = [];
  if (h.vacant) rows.push(['Участок', '⬜ пустой']); else if (h.occupied) rows.push(['Участок', emo('home') + ' заселён']);
  if ((h.langs || []).length) rows.push(['Язык', h.langs.map(l => flagSVG(l, 12) + ' ' + (LANGS.find(x => x.id === l) || {}).name).join('<br>')]);
  if (h.nicks) rows.push(['Ники', splitNicks(h.nicks).map(x => (h.ours || []).includes(x.toLowerCase()) ? `<span class="okmark">✓</span> <b class="ours-txt">${esc(x)}</b>` : `${emo('user')} ${esc(x)}`).join('<br>')]);
  if (q) rows.push(['Дом', `${emo(q.icon)} ${q.name}`]);
  if (f) rows.push(['Забор', `${emo(f.icon)} ${f.name}`]);
  if (h.farms.length) rows.push(['Постройки', h.farms.map(fm => `<div>${emo(FARMS[fm.type].icon)} ${FARMS[fm.type].short}${fm.raid !== 'none' ? ` — вскрыли ${fm.raid === 'us' ? 'мы' : 'другие'}${fm.by ? ' (' + esc(fm.by) + ')' : ''}` : ''}</div>`).join('')]);
  if (vehs.length) rows.push(['Техника', vehs.map(v => `${emo(v.icon)} ${esc(v.name)}`).join(', ')]);
  if (h.raid.state !== 'none') rows.push(['Дом вскрыт', `${emo('unlock')} ${h.raid.state === 'us' ? 'вскрыли мы' : 'вскрыли другие'}${h.raid.by ? ': ' + esc(h.raid.by) : ''}`]);
  if (h.notes) rows.push(['Заметка', esc(h.notes)]);
  return `<div class="box"><h3>Участок ${hn}</h3>${rows.length ? `<dl class="kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : '<p class="hint" style="margin:0">Пока ничего не записано.</p>'}</div>`;
}

function viewPanelHTML(n) {
  const c = cellOf(n);
  const hasData = c.clan || c.notes || c.attacks.length || Object.values(c.houses).some(houseHasData);
  const open = c.attacks.filter(a => !a.avenged);
  const noted = Object.values(c.houses).filter(houseHasData).length;
  let html = '<div class="panel">';
  html += `<div class="box"><h3>Сота ${n}</h3><dl class="kv">
    <dt>Участков с записями</dt><dd>${noted} из ${LAYOUTS[layoutKey(n)].count}</dd>
    ${c.notes ? `<dt>Заметки</dt><dd>${esc(c.notes)}</dd>` : ''}
    ${c.attacks.length ? `<dt>Нападения</dt><dd>${emo('knife')} ${c.attacks.length}, мстить: ${open.length}${open.length ? ' (' + open.map(a => esc(a.who)).join(', ') + ')' : ''}</dd>` : ''}
  </dl></div>`;
  html += ctx.house ? houseSummaryHTML(n, ctx.house) : '<p class="hint">Выберите участок слева, чтобы посмотреть записи.</p>';
  html += `<div class="actions"><button class="btn primary" data-act="edit">${emo('pencil')} ${hasData ? 'Изменить информацию' : 'Добавить информацию'}</button></div></div>`;
  return html;
}

function editPanelHTML(n) {
  const c = cellOf(n);
  const tabs = [['cell', 'Сота'], ['house', ctx.house ? 'Участок ' + ctx.house : 'Участок'], ['atk', 'Нападения']];
  let body = '';
  if (ctx.tab === 'cell') {
    body = `
      <div class="field"><label for="f-clan">Клан (если на соте два, через запятую)</label><input type="text" id="f-clan" data-f="clan" value="${esc(c.clan)}" placeholder="Например: Волки, Тихие" autocomplete="off">
        <div class="opts" id="clanOurs">${oursRowHTML(c)}</div></div>
      <div class="field"><label for="f-status">Статус клана (для всей соты)</label>
        <select id="f-status" data-f="status">${Object.entries(STATUSES).map(([id, s]) => `<option value="${id}" ${c.status === id ? 'selected' : ''}>${s.name}</option>`).join('')}</select></div>
      <div class="field"><label for="f-notes">Заметки по соте</label><textarea id="f-notes" data-f="notes" placeholder="Что важно знать о соседях">${esc(c.notes)}</textarea></div>`;
  } else if (ctx.tab === 'house') {
    body = ctx.house ? houseFormHTML(n, ctx.house) : '<p class="hint" style="margin:0">Нажмите на дом на схеме слева, и здесь появится его карточка.</p>';
  } else {
    body = attacksHTML(n);
  }
  return `<div class="panel">
    <div class="tabs">${tabs.map(([id, t]) => `<button type="button" data-act="tab" data-t="${id}" class="${ctx.tab === id ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="form">${body}</div>
    <div class="actions"><button class="btn primary" data-act="view">Готово</button></div></div>`;
}

function houseFormHTML(n, hn) {
  const h = houseOf(n, hn);
  return `
    <div class="field"><span class="lbl">Состояние участка</span><div class="opts">
      ${segBtn('data-act="occ" data-v="occupied"', h.occupied, emo('home') + 'Дом заселён')}
      ${segBtn('data-act="occ" data-v="vacant"', h.vacant, '⬜ Пустой участок')}</div></div>
    <div class="field"><span class="lbl">Заливка дома на схеме</span><div class="opts">
      <button type="button" class="opt ${!h.color ? 'on' : ''}" data-act="color" data-v="">Авто</button>
      ${FILL_COLORS.map(col => `<button type="button" class="swc ${h.color === col ? 'on' : ''}" data-act="color" data-v="${col}" style="background:${col}" aria-label="Цвет ${col}"></button>`).join('')}</div></div>
    <div class="field"><label for="h-nicks">Ники игроков (через запятую)</label>
      <input type="text" id="h-nicks" data-hf="nicks" value="${esc(h.nicks)}" autocomplete="off"></div>

    <div class="field" id="oursPlayers" style="${splitNicks(h.nicks).length ? '' : 'display:none'}"><span class="lbl">Кто из них наш (зелёная галочка на доме)</span><div class="opts" id="oursPlayersRow">${oursPlayersHTML(h)}</div></div>

    <div class="field"><span class="lbl">На каком языке говорили (можно несколько)</span><div class="opts">
      ${LANGS.map(l => segBtn(`data-act="lang" data-v="${l.id}"`, (h.langs || []).includes(l.id), flagSVG(l.id, 13) + ' ' + l.name)).join('')}</div></div>

    <div class="field"><span class="lbl">Качество дома</span><div class="opts">
      ${QUALITY.map(q => segBtn(`data-act="seg" data-k="quality" data-v="${q.id}"`, h.quality === q.id, emo(q.icon) + q.name)).join('')}</div></div>

    <div class="field"><span class="lbl">Забор</span><div class="opts">
      ${FENCES.map(f => segBtn(`data-act="seg" data-k="fence" data-v="${f.id}"`, h.fence === f.id, emo(f.icon) + f.name)).join('')}</div></div>

    <div class="field"><span class="lbl">Дом вскрыт</span><div class="opts">
      ${Object.entries(RAID).map(([id, t]) => segBtn(`data-act="seg" data-k="raid" data-v="${id}"`, h.raid.state === id, t, id)).join('')}</div>
      ${h.raid.state !== 'none' ? `<input type="text" data-hf="raidby" value="${esc(h.raid.by)}" placeholder="${h.raid.state === 'us' ? 'Кто из наших вскрыл (по желанию)' : 'Ник или клан, кто вскрыл'}" autocomplete="off">` : ''}</div>

    <div class="field"><span class="lbl">Фермы и постройки</span>
      ${h.farms.map((fm, i) => `<div class="farm"><div class="farm-h"><span>${emo(FARMS[fm.type].icon)} ${FARMS[fm.type].name}</span>
        <button type="button" class="del" data-act="delfarm" data-i="${i}" aria-label="Удалить постройку">×</button></div>
        <div class="opts">${Object.entries(RAID).map(([id, t]) => segBtn(`data-act="farmraid" data-i="${i}" data-v="${id}"`, fm.raid === id, id === 'none' ? 'Не вскрыта' : 'Вскрыли: ' + t.toLowerCase(), id)).join('')}</div>
        ${fm.raid !== 'none' ? `<input type="text" class="farmby" style="width:100%" data-farmby="${i}" value="${esc(fm.by)}" placeholder="Кто вскрыл (ник или клан)" autocomplete="off">` : ''}</div>`).join('')}
      <div class="opts">
        <button type="button" class="opt" data-act="addfarm" data-t="plant">${emo('plus')} Плантация</button>
        <button type="button" class="opt" data-act="addfarm" data-t="lab">${emo('plus')} Лаборатория</button></div></div>

    <div class="field"><span class="lbl">Техника</span><div class="opts">
      ${state.vehicles.map(v => segBtn(`data-act="veh" data-id="${esc(v.id)}"`, h.vehicles.includes(v.id), emo(v.icon) + esc(v.name))).join('')}</div></div>

    <div class="field"><label for="h-notes">Заметка по участку</label><textarea id="h-notes" data-hf="notes">${esc(h.notes)}</textarea></div>
    <div class="actions"><button type="button" class="btn danger small" data-act="clearhouse">Очистить участок ${hn}</button></div>`;
}

function attacksHTML(n) {
  const c = cellOf(n);
  return `<p class="hint" style="margin:0 0 10px">Кто нападал на нашу соту. Пока есть неотомщённые, на соте на карте рисуется нож.</p>
    ${c.attacks.length ? c.attacks.map((a, i) => `<div class="atk ${a.avenged ? 'done' : ''}"><span class="ki emo">${EMO.knife}</span><div style="flex:1">
      <div class="who">${esc(a.who)}</div>${a.note ? `<div>${esc(a.note)}</div>` : ''}<div class="meta">${fmtDT(a.t)}</div>
      <label class="check"><input type="checkbox" data-avenge="${i}" ${a.avenged ? 'checked' : ''}> Отомстили</label></div>
      <button type="button" class="del" data-act="delatk" data-i="${i}" aria-label="Удалить запись">×</button></div>`).join('') : '<p class="empty">Пока никого.</p>'}
    <div class="add-atk"><input type="text" id="atkWho" placeholder="Ник или клан" autocomplete="off">
      <input type="text" id="atkNote" placeholder="Что сделали (по желанию)" autocomplete="off">
      <div class="actions"><button type="button" class="btn primary small" data-act="addatk">${emo('plus')} Записать нападение</button></div></div>`;
}

function renderCellModal() {
  const n = ctx.n;
  modal.className = 'dialog';
  modal.innerHTML = `
    <div class="m-head"><div style="min-width:0"><h2>Сота ${n}</h2><div id="mSub">${intelHTML(n)}</div></div>
      <button type="button" class="x" data-act="close" aria-label="Закрыть">×</button></div>
    <div class="m-body"><div id="layBox">${layoutHTML(n)}</div><div id="sidePanel">${ctx.mode === 'edit' ? editPanelHTML(n) : viewPanelHTML(n)}</div></div>`;
}
function refreshSide() { const el = $('#sidePanel'); if (el) el.innerHTML = ctx.mode === 'edit' ? editPanelHTML(ctx.n) : viewPanelHTML(ctx.n); }
function refreshPlots() {
  const g = $('#plots'); if (g) g.innerHTML = plotsHTML(ctx.n);
}
function refreshIntel() { const el = $('#mSub'); if (el) el.innerHTML = intelHTML(ctx.n); }
function changed() { save(); renderMap(); renderLists(); }

/* --- окно вайпа: название, ID и календарь --- */
function openWipeModal(id) {
  const w = id ? state.wipes.find(x => x.id === id) : newWipe({ start: nowLocalInput() });
  ctx = { kind: 'wipe', id, draft: { ...w } };
  modal.className = 'dialog small';
  modal.innerHTML = wipeFormHTML(); openModal();
  const f = $('#w-name'); if (f) f.focus();
}
function wipeFormHTML() {
  const d = ctx.draft;
  return `<div class="m-head"><div><h2>${ctx.id ? 'Настройка вайпа' : 'Новый вайп'}</h2></div><button type="button" class="x" data-act="close" aria-label="Закрыть">×</button></div>
  <div class="wform">
    <div class="field"><label for="w-name">Название сервера</label><input type="text" id="w-name" data-w="name" value="${esc(d.name)}" placeholder="Например, Pine Rocas" autocomplete="off"></div>
    <div class="field"><label for="w-id">ID сервера</label><input type="text" id="w-id" data-w="serverId" value="${esc(d.serverId)}" placeholder="Например, EU-0 3773" autocomplete="off"></div>
    <div class="two">
      <div class="field"><label for="w-start">Старт вайпа: дата и время</label><input type="datetime-local" id="w-start" data-w="start" value="${esc(d.start)}"></div>
      <div class="field"><label for="w-days">Дней в вайпе</label><input type="number" id="w-days" data-w="days" min="1" max="30" value="${d.days}"></div>
    </div>
    <div class="actions"><button type="button" class="btn primary" data-act="wsave">Сохранить</button><button type="button" class="btn" data-act="close">Отмена</button>
      ${ctx.id && state.wipes.length > 1 ? '<button type="button" class="btn danger" data-act="wdelete" style="margin-left:auto">Удалить вайп</button>' : ''}</div>
  </div>`;
}

/* --- сводка --- */
function collectRaids() {
  const res = { house: [], lab: [], plant: [] };
  Object.keys(state.cells).map(Number).sort((a, b) => a - b).forEach(n => {
    const c = state.cells[n];
    Object.keys(c.houses).map(Number).sort((a, b) => a - b).forEach(h => {
      const hh = c.houses[h];
      if (hh.raid.state === 'us') res.house.push({ n, h, by: hh.raid.by });
      hh.farms.forEach(f => { if (f.raid === 'us') res[f.type].push({ n, h, by: f.by }); });
    });
  });
  return res;
}
const sRow = (n, h, label, by, done) => `<button type="button" class="s-row ${done ? 'done' : ''}" data-act="goto" data-n="${n}" data-h="${h || ''}"><span class="n">Сота ${n}</span><span>${label}</span><span class="by">${by}</span></button>`;

function revengeItems() {
  const items = [];
  Object.keys(state.cells).forEach(k => state.cells[k].attacks.forEach((a, i) => items.push({ n: Number(k), i, a })));
  return items.sort((x, y) => (x.a.avenged ? 1 : 0) - (y.a.avenged ? 1 : 0) || y.a.t - x.a.t);
}
function summaryHTML() {
  const tab = ctx.sumTab;
  let body = '';
  if (tab === 'us') {
    const r = collectRaids();
    const groups = [['Дома', 'house', 'home'], ['Лаборатории', 'lab', 'lab'], ['Плантации', 'plant', 'plant']];
    body = groups.map(([t, k, ic]) => `<div class="s-group"><h3>${emo(ic)} ${t} (${r[k].length})</h3>${r[k].length ? r[k].map(x => sRow(x.n, x.h, 'участок ' + x.h, esc([cellOf(x.n).clan, x.by].filter(Boolean).join(' · ')))).join('') : '<p class="empty">Пока ничего.</p>'}</div>`).join('');
  } else {
    const items = revengeItems();
    body = `<div class="s-group"><h3>${emo('knife')} Кому мстить</h3>
      ${items.length ? items.map(({ n, i, a }) => `<div class="atk ${a.avenged ? 'done' : ''}"><span class="ki emo">${EMO.knife}</span><div style="flex:1">
        <div class="who">${esc(a.who)}</div>${a.note ? `<div>${esc(a.note)}</div>` : ''}
        <div class="meta">${fmtDT(a.t)} · ${n ? `<button type="button" class="pl-chip" data-act="goto" data-n="${n}">сота ${n}</button>` : 'добавлено вручную'}</div>
        <label class="check"><input type="checkbox" data-sum-avenge="${n}:${i}" ${a.avenged ? 'checked' : ''}> Отомстили</label></div>
        <button type="button" class="del" data-act="sumdel" data-n="${n}" data-i="${i}" aria-label="Удалить запись">×</button></div>`).join('') : '<p class="empty">Пока никого.</p>'}
      ${ctx.rvForm ? `<div class="add-atk"><input type="text" id="rvWho" placeholder="Ник игрока" autocomplete="off">
        <input type="text" id="rvNote" placeholder="За какое событие" autocomplete="off">
        <div class="actions"><button type="button" class="btn primary small" data-act="rvsave">Сохранить</button><button type="button" class="btn small" data-act="rvcancel">Отмена</button></div></div>`
        : `<div class="actions" style="margin-top:10px"><button type="button" class="btn primary" data-act="rvadd">${emo('plus')} Добавить</button></div>`}
    </div>`;
  }
  const tabs = [['us', 'Мы вскрыли'], ['atk', 'Кому мстить']];
  const w = curWipe();
  return `<div class="m-head"><div><h2>Сводка</h2><div class="intel"><div class="intel-row"><span class="tag">${esc((w.name || 'Без названия') + (w.serverId ? ' · ' + w.serverId : ''))}</span></div></div></div><button type="button" class="x" data-act="close" aria-label="Закрыть">×</button></div>
    <div class="s-tabs">${tabs.map(([id, t]) => `<button type="button" data-act="sumtab" data-t="${id}" class="${tab === id ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="s-body"><div class="s-box">${body}</div></div>`;
}
function openSummary() { ctx = { kind: 'summary', sumTab: 'us' }; modal.className = 'dialog narrow'; modal.innerHTML = summaryHTML(); openModal(); }
$('#btnSummary').onclick = openSummary;

/* --- настройки --- */
function settingsHTML() {
  return `<div class="m-head"><div><h2>Настройки</h2></div><button type="button" class="x" data-act="close" aria-label="Закрыть">×</button></div>
  <div class="s-body" style="padding-top:16px"><div class="s-box" style="border-radius:12px">
    <div class="field"><label for="s-myclan">Название нашего клана (если их несколько, через запятую)</label>
      <input type="text" id="s-myclan" data-s="myClan" value="${esc(state.myClan)}" placeholder="Название будет светиться зелёным" autocomplete="off"></div>
    <div class="field"><span class="lbl">Техника (для карточек участков и фильтров)</span>
      ${state.vehicles.map((v, i) => `<div class="row"><button type="button" class="ic" data-act="cycleicon" data-i="${i}" title="Сменить значок">${emo(v.icon)}</button>
        <input type="text" data-vname="${i}" value="${esc(v.name)}" autocomplete="off"><button type="button" class="del" data-act="delveh" data-i="${i}" aria-label="Удалить">×</button></div>`).join('')}
      <div class="actions"><button type="button" class="btn small" data-act="addveh">${emo('plus')} Добавить технику</button></div></div>
    ${cloudOn ? `<div class="field"><span class="lbl">Общая карта клана</span><div class="actions"><button type="button" class="btn" data-act="askpass">Ввести или сменить пароль клана</button></div>
      <p class="hint">Все, кто знает пароль, видят и меняют одни и те же данные.</p></div>` : ''}
    <div class="field"><span class="lbl">Данные</span><div class="actions">
      <button type="button" class="btn" data-act="export">Экспорт в файл</button>
      <button type="button" class="btn" data-act="import">Импорт из файла</button>
      <button type="button" class="btn danger" data-act="eraseall">Стереть всё</button></div>
      <p class="hint">${cloudOn ? 'Импорт и «Стереть всё» затронут общую карту у всех участников.' : 'Данные хранятся в этом браузере.'}</p></div>
  </div></div>`;
}
function openSettings() { ctx = { kind: 'settings' }; modal.className = 'dialog narrow'; modal.innerHTML = settingsHTML(); openModal(); }

function download(name) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

$('#fileImport').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const data = JSON.parse(rd.result);
      if (!data || (typeof data.cells !== 'object' && typeof data.byWipe !== 'object')) throw new Error('bad');
      if (!confirm('Заменить текущие данные данными из файла?' + (cloudOn ? '\nЭто изменит общую карту у всех.' : ''))) return;
      state = normalize(data); bind(); save(); closeModal(); renderAll(); toast('Данные загружены');
    } catch (err) { alert('Не получилось прочитать файл. Нужен JSON, сохранённый кнопкой «Экспорт».'); }
  };
  rd.readAsText(f); e.target.value = '';
});

/* =========================================================
   События окон
   ========================================================= */
modal.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  if (act === 'close') return closeModal();

  /* --- вайп --- */
  if (ctx.kind === 'wipe') {
    if (act === 'wsave') {
      const d = ctx.draft; d.days = Math.max(1, Math.min(30, parseInt(d.days) || 7)); d.name = d.name.trim(); d.serverId = d.serverId.trim();
      if (ctx.id) Object.assign(state.wipes.find(x => x.id === ctx.id), d);
      else { state.wipes.push(d); state.byWipe[d.id] = {}; state.active = d.id; bind(); }
      save(); closeModal(); renderAll(); toast('Вайп сохранён'); return;
    }
    if (act === 'wdelete') {
      const w = state.wipes.find(x => x.id === ctx.id);
      if (!confirm(`Удалить вайп «${w.name || 'Без названия'}» вместе со всеми его данными?` + (cloudOn ? '\nОн пропадёт и у остальных.' : ''))) return;
      state.wipes = state.wipes.filter(x => x.id !== ctx.id); delete state.byWipe[ctx.id]; bind();
      save(); closeModal(); renderAll(); return;
    }
    return;
  }

  /* --- сводка --- */
  if (act === 'sumtab') { ctx.sumTab = el.dataset.t; ctx.rvForm = false; modal.innerHTML = summaryHTML(); return; }
  if (act === 'rvadd') { ctx.rvForm = true; modal.innerHTML = summaryHTML(); const f = $('#rvWho'); if (f) f.focus(); return; }
  if (act === 'rvcancel') { ctx.rvForm = false; modal.innerHTML = summaryHTML(); return; }
  if (act === 'rvsave') {
    const who = $('#rvWho').value.trim(), note = $('#rvNote').value.trim();
    if (!who) { $('#rvWho').focus(); return; }
    ensure(0).attacks.push({ who, note, t: Date.now(), avenged: false });
    ctx.rvForm = false; changed(); modal.innerHTML = summaryHTML(); return;
  }
  if (act === 'sumdel') {
    const c = state.cells[el.dataset.n];
    if (c) { c.attacks.splice(Number(el.dataset.i), 1); changed(); modal.innerHTML = summaryHTML(); }
    return;
  }
  if (act === 'goto') { const n = Number(el.dataset.n), h = el.dataset.h ? Number(el.dataset.h) : null; closeModal(); return openCell(n, h); }

  /* --- настройки --- */
  if (ctx.kind === 'settings') {
    const i = Number(el.dataset.i);
    if (act === 'cycleicon') { const v = state.vehicles[i]; v.icon = VEH_ICONS[(VEH_ICONS.indexOf(v.icon) + 1) % VEH_ICONS.length]; save(); modal.innerHTML = settingsHTML(); renderFilters(); }
    if (act === 'delveh') {
      const v = state.vehicles[i];
      if (!confirm(`Удалить «${v.name}»? Она пропадёт из карточек участков.`)) return;
      Object.values(state.byWipe).forEach(b => Object.values(b).forEach(c => Object.values(c.houses).forEach(h => { h.vehicles = h.vehicles.filter(x => x !== v.id); })));
      state.ui.filters = state.ui.filters.filter(f => f !== 'veh:' + v.id);
      state.vehicles.splice(i, 1); save(); modal.innerHTML = settingsHTML(); renderFilters(); renderMap();
    }
    if (act === 'addveh') { state.vehicles.push({ id: uid(), icon: 'car', name: 'Новая техника' }); save(); modal.innerHTML = settingsHTML(); renderFilters(); }
    if (act === 'export') { download(`legendary-detective-${stamp()}.json`); toast('Файл сохранён'); }
    if (act === 'import') $('#fileImport').click();
    if (act === 'askpass') askPass();
    if (act === 'eraseall') {
      if (!confirm('Стереть ВСЕ данные, включая все вайпы?' + (cloudOn ? '\nОни пропадут и у остальных участников.' : '') + '\nСначала лучше сделать экспорт.')) return;
      state = defaults(); bind(); save(); closeModal(); renderAll();
    }
    return;
  }

  /* --- сота --- */
  const n = ctx.n;
  if (act === 'house') {
    ctx.house = Number(el.dataset.h);
    if (ctx.mode === 'edit') ctx.tab = 'house';
    refreshPlots(); refreshSide(); return;
  }
  if (act === 'edit') { ctx.mode = 'edit'; ctx.tab = ctx.house ? 'house' : 'cell'; refreshSide(); return; }
  if (act === 'view') { ctx.mode = 'view'; refreshSide(); renderMap(); renderStats(); return; }
  if (act === 'tab') { ctx.tab = el.dataset.t; refreshSide(); return; }

  const c = ensure(n);
  const h = ctx.house && ensureHouse(n, ctx.house);
  const after = () => { changed(); refreshPlots(); refreshIntel(); refreshSide(); };
  if (act === 'seg' && h) {
    const k = el.dataset.k, v = el.dataset.v;
    if (k === 'raid') h.raid.state = v; else h[k] = h[k] === v ? '' : v;
    return after();
  }
  if (act === 'veh' && h) {
    const id = el.dataset.id;
    h.vehicles = h.vehicles.includes(id) ? h.vehicles.filter(x => x !== id) : [...h.vehicles, id];
    return after();
  }
  if (act === 'ours') { toggleOurClan(el.dataset.v); changed(); refreshIntel(); const r = $('#clanOurs'); if (r) r.innerHTML = oursRowHTML(cellOf(n)); return; }
  if (act === 'lang' && h) {
    const k = el.dataset.v;
    h.langs = h.langs.includes(k) ? h.langs.filter(x => x !== k) : [...h.langs, k];
    return after();
  }
  if (act === 'ourplayer' && h) {
    const k = el.dataset.v;
    h.ours = h.ours.includes(k) ? h.ours.filter(x => x !== k) : [...h.ours, k];
    return after();
  }
  if (act === 'occ' && h) {
    if (el.dataset.v === 'occupied') { h.occupied = !h.occupied; if (h.occupied) h.vacant = false; }
    else { h.vacant = !h.vacant; if (h.vacant) h.occupied = false; }
    return after();
  }
  if (act === 'color' && h) { h.color = el.dataset.v; return after(); }
  if (act === 'addfarm' && h) { h.farms.push({ type: el.dataset.t, raid: 'none', by: '' }); return after(); }
  if (act === 'delfarm' && h) { h.farms.splice(Number(el.dataset.i), 1); return after(); }
  if (act === 'farmraid' && h) { h.farms[Number(el.dataset.i)].raid = el.dataset.v; return after(); }
  if (act === 'clearhouse' && h) {
    if (!confirm('Очистить все записи этого участка?')) return;
    c.houses[ctx.house] = blankHouse(); return after();
  }
  if (act === 'addatk') {
    const who = $('#atkWho').value.trim(), note = $('#atkNote').value.trim();
    if (!who) { $('#atkWho').focus(); return; }
    c.attacks.push({ who, note, t: Date.now(), avenged: false }); return after();
  }
  if (act === 'delatk') { c.attacks.splice(Number(el.dataset.i), 1); return after(); }
});

modal.addEventListener('input', e => {
  const t = e.target;
  if (!ctx) return;
  if (ctx.kind === 'wipe') { if (t.dataset.w) ctx.draft[t.dataset.w] = t.value; return; }
  if (ctx.kind === 'settings') {
    if (t.dataset.s === 'myClan') { state.myClan = t.value; save(); renderMap(); }
    if (t.dataset.vname !== undefined) { state.vehicles[Number(t.dataset.vname)].name = t.value; save(); renderFilters(); }
    return;
  }
  if (ctx.kind !== 'cell') return;
  const n = ctx.n;
  if (t.dataset.f === 'clan' || t.dataset.f === 'notes') {
    const c = ensure(n);
    c[t.dataset.f] = t.value;
    if (t.dataset.f === 'clan') {
      touchClans(c);
      if (c.status === 'unknown' && c.clan.trim()) { c.status = 'normal'; const sel = $('#f-status'); if (sel) sel.value = 'normal'; }
    }
    changed(); refreshIntel(); if (t.dataset.f === 'clan') { const r = $('#clanOurs'); if (r) r.innerHTML = oursRowHTML(c); } return;
  }
  if (t.dataset.hf && ctx.house) {
    const h = ensureHouse(n, ctx.house), k = t.dataset.hf;
    if (k === 'raidby') h.raid.by = t.value; else h[k] = t.value;
    if (k === 'nicks') touchNicks(h);
    changed(); refreshIntel();
    if (k === 'nicks') {
      refreshPlots();
      const row = $('#oursPlayersRow'), box = $('#oursPlayers');
      if (row) row.innerHTML = oursPlayersHTML(h);
      if (box) box.style.display = splitNicks(h.nicks).length ? '' : 'none';
    }
    return;
  }
  if (t.dataset.farmby !== undefined && ctx.house) { ensureHouse(n, ctx.house).farms[Number(t.dataset.farmby)].by = t.value; changed(); }
});

modal.addEventListener('change', e => {
  const t = e.target;
  if (ctx && ctx.kind === 'summary' && t.dataset.sumAvenge !== undefined) {
    const [cn, ci] = t.dataset.sumAvenge.split(':'), c = state.cells[cn];
    if (c && c.attacks[ci]) { c.attacks[ci].avenged = t.checked; changed(); modal.innerHTML = summaryHTML(); }
    return;
  }
  if (!ctx || ctx.kind !== 'cell') return;
  const n = ctx.n;
  if (t.dataset.f === 'status') { ensure(n).status = t.value; changed(); refreshIntel(); }
  if (t.dataset.avenge !== undefined) { ensure(n).attacks[Number(t.dataset.avenge)].avenged = t.checked; changed(); refreshSide(); }
});

/* =========================================================
   Запуск
   ========================================================= */
function renderAll() {
  $('#search').value = state.ui.search;
  renderWipeSelect(); buildWipeBar(); tickWipe(); renderFilters(); renderMap(); renderLists(); renderStats(); renderLegend(); setSync(syncState);
}
renderAll();
setInterval(tickWipe, 1000);

if (cloudOn) {
  setInterval(() => { if (document.hidden) return; if (dirty.size) flush(); else pull(); }, 8000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
  if (cloudPass) pull(); else setTimeout(askPass, 500);
}

})();
