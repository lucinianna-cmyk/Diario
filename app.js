/* Diario: palestra, arrampicata e note.
   I dati stanno solo nel tuo Google Sheet: questa pagina li legge e li scrive
   attraverso lo script (Apps Script) che hai installato nel foglio, protetto dalla tua chiave segreta.
   Il vocale è trascritto da Chrome e analizzato qui sul telefono, senza servizi esterni. */
(() => {
'use strict';

const CFG = window.APP_CONFIG || {};
const $view = document.getElementById('view');
const $nav = document.getElementById('nav');

// ---------- utilità ----------
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => (v === '' || v == null || isNaN(+v)) ? null : +v;
const str = (v) => (v == null ? '' : String(v)).trim();
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(4))).map((b) => b.toString(16).padStart(2, '0')).join('');
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const GIORNI = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const GRADI = ['4a','4b','4c','5a','5b','5b+','5c','5c+','6a','6a+','6b','6b+','6c','6c+','7a','7a+','7b','7b+','7c','7c+','8a'];
const SALITE = ['Prima montato', 'Prima con rinvii', 'Seconda'];
const ESITI = ['Chiuso', 'Non chiuso'];
const UMORE_P = ['Bene', 'Così così', 'Distrutta'];
const UMORE_A = ['Combattiva', 'Concentrata', 'Tranquilla', 'Divertita', 'Libera', 'Esitante', 'Paurosa', 'Demotivata'];
const CATEGORIE = ['Pensieri', 'Da fare', 'Falesie', 'Sogni', 'Obiettivi'];
const ICON = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
  chev: '<svg viewBox="0 0 24 24" aria-hidden="true" style="color:#97a1aa;width:18px;height:18px"><path d="M9 6l6 6-6 6"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>',
  chart: '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  dumb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>',
  mount: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20l6-10 4 6 3-4 5 8z"/></svg>',
  note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h6"/></svg>',
  todo: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  filter: '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
};

// date: nel foglio le date sono numeri seriali (giorni dal 30/12/1899)
const EPOCH = Date.UTC(1899, 11, 30);
const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const isoToSerial = (iso) => { const [y, m, d] = iso.split('-').map(Number); return (Date.UTC(y, m - 1, d) - EPOCH) / 86400000; };
const serialToISO = (s) => { if (s == null || s === '') return ''; const d = new Date(EPOCH + Math.round(s * 86400000)); return d.toISOString().slice(0, 10); };
const hmToSerial = (hm) => { const [h, m] = hm.split(':').map(Number); return (h * 60 + m) / 1440; };
const fmtDate = (s, withDay) => { if (s == null || s === '') return ''; const d = new Date(EPOCH + Math.round(s * 86400000)); return (withDay ? GIORNI[d.getUTCDay()] + ' ' : '') + d.getUTCDate() + ' ' + MESI[d.getUTCMonth()] + (d.getUTCFullYear() !== new Date().getFullYear() ? ' ' + d.getUTCFullYear() : ''); };
const yearOf = (s) => new Date(EPOCH + Math.round(s * 86400000)).getUTCFullYear();
const monthOf = (s) => new Date(EPOCH + Math.round(s * 86400000)).getUTCMonth() + 1;
const serialToHM = (s) => { if (s == null || s === '') return ''; const m = Math.round((s % 1) * 1440); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const fmtSec = (s) => { if (s == null || s === '') return '—'; s = +s; if (s < 60) return s + '″'; const m = Math.floor(s / 60), r = s % 60; return m + '′' + (r ? r + '″' : ''); };

function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600); }

// ---------- impostazioni ----------
const settings = () => ({ url: LS.get('scriptUrl', ''), secret: LS.get('secret', ''), apiKey: LS.get('apiKey', ''), model: LS.get('model', CFG.DEFAULT_MODEL || 'claude-sonnet-5-5') });

// ---------- collegamento al foglio (script dentro il tuo Google Sheet) ----------
async function call(action, payload) {
  const { url, secret } = settings();
  if (!url || !secret) throw new Error('Collega il foglio nelle Impostazioni.');
  let r;
  try {
    r = await fetch(url, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ key: secret, action }, payload || {})) });
  } catch (e) { throw new Error('Nessuna connessione con il foglio. Controlla la rete e il link dello script.'); }
  const j = await r.json().catch(() => ({ error: 'Lo script non ha risposto correttamente: controlla che il link finisca con /exec e che l\'accesso sia "Chiunque".' }));
  if (j.error) throw new Error(j.error);
  return j;
}
const batch = (ops) => call('batch', { ops });
const T = (v) => { const s = str(v); return s ? "'" + s : ''; }; // testo forzato: il foglio non lo trasforma in data o numero

// ---------- dati in memoria ----------
let D = null;
const toSerial = (v) => typeof v === 'number' ? v : (/^\d{4}-\d{2}-\d{2}$/.test(str(v)) ? isoToSerial(str(v)) : null);
const toTime = (v) => typeof v === 'number' ? v : (/^\d{1,2}:\d{2}$/.test(str(v)) ? hmToSerial(str(v)) : null);
async function loadAll() {
  const v = (await call('load')).sheets;
  const rows = (arr, fn) => (arr || []).map(fn).filter((o) => o && o.id);
  D = {
    ex: rows(v.Esercizi, (r) => ({ id: str(r[0]), focus: str(r[1]), nome: str(r[2]), img: str(r[3]), serie: num(r[4]), reps: num(r[5]), tempo: num(r[6]), rec: num(r[7]), desc: str(r[8]) })),
    es: rows(v.Esecuzioni, (r) => ({ id: str(r[0]), data: toSerial(r[1]), ora: toTime(r[2]), exId: str(r[3]), esercizio: str(r[4]), carico: num(r[5]), serie: num(r[6]), reps: num(r[7]), tempo: num(r[10]), rec: num(r[11]), umore: str(r[12]), note: str(r[13]), copia: str(r[14]) })),
    ti: rows(v.Tiri, (r) => ({ id: str(r[0]), data: toSerial(r[1]), ora: toTime(r[2]), area: str(r[3]), falesia: str(r[4]), via: str(r[5]), viaId: str(r[6]), grado: str(r[7]), salita: str(r[8]), tent: num(r[9]), esito: str(r[10]), umore: str(r[11]), pro: str(r[12]), contro: str(r[13]), note: str(r[14]), copia: str(r[15]), verif: str(r[16]) })),
    ar: rows(v.Aree, (r) => ({ id: str(r[0]), nome: str(r[1]) })),
    fa: rows(v.Falesie, (r) => ({ id: str(r[0]), areaId: str(r[1]), area: str(r[2]), nome: str(r[3]) })),
    vi: rows(v.Vie, (r) => ({ id: str(r[0]), falesiaId: str(r[1]), falesia: str(r[2]), area: str(r[3]), nome: str(r[4]), grado: str(r[5]) })),
    no: rows(v.Note, (r) => ({ id: str(r[0]), data: toSerial(r[1]), ora: toTime(r[2]), cat: str(r[3]), arg: str(r[4]), tag: str(r[5]), testo: str(r[6]), stato: str(r[7]), orig: str(r[8]) }))
  };
  sortAll();
  LS.set('lastSync', Date.now());
}
function sortAll() {
  const byDate = (a, b) => ((a.data || 0) + (a.ora || 0)) - ((b.data || 0) + (b.ora || 0));
  D.es.sort(byDate); D.ti.sort(byDate); D.no.sort(byDate);
}
const nextId = (prefix, list, pad) => { let m = 0; list.forEach((o) => { const n = parseInt(String(o.id).replace(prefix, ''), 10); if (!isNaN(n) && n > m) m = n; }); return prefix + String(m + 1).padStart(pad, '0'); };
const same = (a, b) => str(a).toLowerCase() === str(b).toLowerCase();
const exById = (id) => D.ex.find((e) => e.id === id);
const replaceIn = (list, obj) => { const i = list.findIndex((x) => x.id === obj.id); if (i >= 0) list[i] = obj; else list.push(obj); sortAll(); };

// ---------- salvataggi (usati da moduli e vocale) ----------
const F_I = '=IF(INDIRECT("H"&ROW())="","",INDIRECT("G"&ROW())*INDIRECT("H"&ROW()))';
const F_J = '=IF(OR(INDIRECT("F"&ROW())="",INDIRECT("I"&ROW())=""),"",INDIRECT("F"&ROW())*INDIRECT("I"&ROW()))';
async function saveEsecuzione(f, editId) {
  const ex = exById(f.exId); if (!ex) throw new Error('Scegli un esercizio');
  const id = editId || uid();
  const row = [id, f.data, f.ora, ex.id, T(ex.nome), f.carico ?? '', f.serie ?? '', f.reps ?? '', F_I, F_J, f.tempo ?? '', f.rec ?? '', T(f.umore), T(f.note), T(f.copia)];
  await batch([editId ? { op: 'update', sheet: 'Esecuzioni', id, row } : { op: 'append', sheet: 'Esecuzioni', row }]);
  replaceIn(D.es, { id, data: isoToSerial(f.data), ora: hmToSerial(f.ora), exId: ex.id, esercizio: ex.nome, carico: f.carico, serie: f.serie, reps: f.reps, tempo: f.tempo, rec: f.rec, umore: f.umore, note: f.note, copia: f.copia });
}
async function saveScheda(f) {
  if (!str(f.nome)) throw new Error('Scrivi il nome dell\'esercizio');
  const id = nextId('EX', D.ex, 3);
  await batch([{ op: 'append', sheet: 'Esercizi', row: [id, T(f.focus), T(f.nome), T(f.img), f.serie ?? '', f.reps ?? '', f.tempo ?? '', f.rec ?? '', T(f.desc)] }]);
  D.ex.push({ id, focus: f.focus, nome: str(f.nome), img: f.img, serie: f.serie, reps: f.reps, tempo: f.tempo, rec: f.rec, desc: f.desc });
  return id;
}
function planPlace(areaName, falesiaName, viaName, grado) {
  areaName = str(areaName); falesiaName = str(falesiaName); viaName = str(viaName);
  if (!areaName || !falesiaName) throw new Error('Indica area e falesia');
  const ops = [], add = [];
  let ar = D.ar.find((a) => same(a.nome, areaName));
  if (!ar) { ar = { id: nextId('AR', D.ar, 3), nome: areaName }; ops.push({ op: 'append', sheet: 'Aree', row: [ar.id, T(ar.nome)] }); add.push(['ar', ar]); }
  let fa = D.fa.find((x) => x.areaId === ar.id && same(x.nome, falesiaName));
  if (!fa) { fa = { id: nextId('FA', D.fa, 3), areaId: ar.id, area: ar.nome, nome: falesiaName }; ops.push({ op: 'append', sheet: 'Falesie', row: [fa.id, fa.areaId, T(fa.area), T(fa.nome)] }); add.push(['fa', fa]); }
  let vi = null;
  if (viaName) {
    vi = D.vi.find((x) => x.falesiaId === fa.id && same(x.nome, viaName));
    if (!vi) { vi = { id: nextId('VI', D.vi, 4), falesiaId: fa.id, falesia: fa.nome, area: ar.nome, nome: viaName, grado }; ops.push({ op: 'append', sheet: 'Vie', row: [vi.id, vi.falesiaId, T(vi.falesia), T(vi.area), T(vi.nome), T(grado)] }); add.push(['vi', vi]); }
  }
  return { ar, fa, vi, ops, commit: () => add.forEach(([k, o]) => D[k].push(o)) };
}
async function saveTiro(f, editId) {
  if (!f.grado) throw new Error('Scegli il grado');
  const pl = planPlace(f.area, f.falesia, f.via, f.grado);
  const { ar, fa, vi } = pl;
  const id = editId || uid();
  const row = [id, f.data, f.ora, T(ar.nome), T(fa.nome), T(vi ? vi.nome : ''), vi ? vi.id : '', T(f.grado), T(f.salita), f.tent ?? 1, T(f.esito), T(f.umore), T(f.pro), T(f.contro), T(f.note), T(f.copia), editId ? T(f.verif) : ''];
  await batch(pl.ops.concat([editId ? { op: 'update', sheet: 'Tiri', id, row } : { op: 'append', sheet: 'Tiri', row }]));
  pl.commit();
  replaceIn(D.ti, { id, data: isoToSerial(f.data), ora: hmToSerial(f.ora), area: ar.nome, falesia: fa.nome, via: vi ? vi.nome : '', viaId: vi ? vi.id : '', grado: f.grado, salita: f.salita, tent: f.tent, esito: f.esito, umore: f.umore, pro: f.pro, contro: f.contro, note: f.note, copia: f.copia, verif: editId ? f.verif : '' });
}
async function deleteRecord(sheetName, listKey, id) {
  await batch([{ op: 'delete', sheet: sheetName, id }]);
  D[listKey] = D[listKey].filter((x) => x.id !== id);
}
async function saveNota(f) {
  if (!str(f.testo)) throw new Error('Scrivi il testo della nota');
  const id = uid(), stato = f.cat === 'Da fare' ? 'Da fare' : '';
  const data = f.data || todayISO(), ora = f.ora || nowHM();
  await batch([{ op: 'append', sheet: 'Note', row: [id, data, ora, T(f.cat), T(f.arg), T(f.tag), T(f.testo), stato, T(f.orig || 'App')] }]);
  replaceIn(D.no, { id, data: isoToSerial(data), ora: hmToSerial(ora), cat: f.cat, arg: f.arg, tag: f.tag, testo: f.testo, stato, orig: f.orig || 'App' });
}
function confirmSheet(msg, okLabel) {
  return new Promise((res) => {
    let done = false;
    sheet(`<h2 style="text-transform:none;letter-spacing:0;font-size:18px">${esc(msg)}</h2><p class="muted" style="margin:0">Il record viene cancellato anche dal Google Sheet.</p><div style="display:flex;gap:10px"><button class="btn" data-close>Annulla</button><button class="btn primary" data-ok>${esc(okLabel || 'Elimina')}</button></div>`,
      (el, close) => el.addEventListener('click', (e) => { if (e.target.closest('[data-ok]')) { done = true; close(); res(true); } }));
    const obs = new MutationObserver(() => { if (!document.querySelector('.sheet-bg')) { obs.disconnect(); if (!done) res(false); } });
    obs.observe(document.body, { childList: true });
  });
}

// ---------- router ----------
const routes = {};
function parseHash() {
  const h = location.hash.replace(/^#\/?/, '') || 'oggi';
  const [path, qs] = h.split('?');
  const parts = path.split('/');
  const params = Object.fromEntries(new URLSearchParams(qs || ''));
  return { name: parts[0], arg: parts[1] ? decodeURIComponent(parts[1]) : null, params };
}
const go = (h) => { if (location.hash === h) render(); else location.hash = h; };
let cleanup = null;
async function render() {
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  document.querySelectorAll('.sheet-bg').forEach((x) => x.remove());
  const r = parseHash();
  window.scrollTo(0, 0);
  if (r.name === 'impostazioni') return guarded(() => routes.impostazioni(r));
  const s0 = settings();
  if (!s0.url || !s0.secret) return guarded(() => routes.impostazioni(r, true));
  if (!D) {
    $nav.hidden = true;
    $view.innerHTML = '<div class="spin" role="progressbar" aria-label="Caricamento"></div><p class="center muted">Carico i dati dal tuo foglio…</p>';
    try { await loadAll(); } catch (e) {
      $view.innerHTML = '<h1>Diario<span class="dot">.</span></h1><div class="err" role="alert">' + esc(e.message) + '</div><div style="display:flex;gap:10px"><a class="btn" href="#/impostazioni">Impostazioni</a><button class="btn primary" id="retry">Riprova</button></div>';
      document.getElementById('retry').onclick = () => render();
      return;
    }
  }
  const fn = routes[r.name] || routes.oggi;
  $nav.hidden = false;
  const tab = { oggi: 'oggi', palestra: 'palestra', esercizio: 'palestra', 'storico-palestra': 'palestra', 'analisi-palestra': 'palestra', arrampicata: 'arrampicata', 'analisi-arrampicata': 'arrampicata', note: 'note' }[r.name];
  $nav.querySelectorAll('a[data-tab]').forEach((a) => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  guarded(() => fn(r));
}
function guarded(fn) { try { const p = fn(); if (p && p.catch) p.catch(showErr); } catch (e) { showErr(e); } }
function showErr(e) {
  console.error(e);
  $view.insertAdjacentHTML('afterbegin', '<div class="err" role="alert">' + esc(e.message || e) + '</div>');
}
window.addEventListener('hashchange', render);

// ---------- componenti ----------
const backBar = (href, title, right) => `<div class="bar"><a class="icon-btn" href="${href}" aria-label="Indietro">${ICON.back}</a><span class="t">${esc(title)}</span>${right || '<span style="width:44px"></span>'}</div>`;
const chip = (label, on, attrs) => `<button type="button" class="chip" aria-pressed="${on ? 'true' : 'false'}" ${attrs || ''}>${esc(label)}</button>`;
const stepper = (key, label, val, hint) => `<div class="stepper"><span class="lbl">${esc(label)}</span><div class="row"><button type="button" data-step="${key}" data-dir="-1" aria-label="Diminuisci ${esc(label)}">−</button><input inputmode="decimal" data-field="${key}" value="${val == null ? '' : esc(val)}" aria-label="${esc(label)}"><button type="button" data-step="${key}" data-dir="1" aria-label="Aumenta ${esc(label)}">+</button></div>${hint ? `<span class="hint" data-hint="${key}">${hint}</span>` : ''}</div>`;
const select = (id, label, options, value) => `<label class="field"><span class="lbl">${esc(label)}</span><select class="input" id="${id}">${options.map((o) => { const v = typeof o === 'string' ? o : o.v; const l = typeof o === 'string' ? o : o.l; return `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select></label>`;
function sheet(html, onMount) {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
  document.body.appendChild(bg);
  const close = () => bg.remove();
  bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-close]')) close(); });
  if (onMount) onMount(bg.firstChild, close);
  const f = bg.querySelector('input,button'); if (f) f.focus();
  return close;
}

// ================= OGGI =================
routes.oggi = () => {
  const d = new Date();
  const items = [];
  const groupBy = (list, key) => { const m = new Map(); list.forEach((o) => { const k = key(o); if (!m.has(k)) m.set(k, []); m.get(k).push(o); }); return m; };
  groupBy(D.ti.slice(-80), (t) => t.data + '|' + t.falesia).forEach((g) => {
    const ok = g.filter((t) => t.esito === 'Chiuso').length;
    items.push({ data: g[0].data, href: '#/arrampicata', ttl: g[0].area + ' · ' + g[0].falesia, sub: g.length + (g.length === 1 ? ' tiro: ' : ' tiri: ') + g.map((t) => t.grado).join(', ') + ' · ' + ok + ' chiusi', badge: 'Arrampicata', cls: '' });
  });
  groupBy(D.es.slice(-80), (e) => e.data).forEach((g) => {
    const top = g.find((e) => e.carico) || g[0];
    items.push({ data: g[0].data, href: '#/esercizio/' + encodeURIComponent(top.exId), ttl: 'Palestra · ' + g.length + ' esercizi', sub: g.slice(0, 3).map((e) => e.esercizio).join(', ') + (g.length > 3 ? '…' : ''), badge: 'Palestra', cls: 'dark' });
  });
  D.no.slice(-6).forEach((n) => items.push({ data: n.data, href: '#/note', ttl: n.arg || n.cat, sub: n.testo.slice(0, 70), badge: n.cat || 'Nota', cls: 'soft' }));
  items.sort((a, b) => (b.data || 0) - (a.data || 0));
  const todo = D.no.filter((n) => n.stato === 'Da fare').length;
  const sync = LS.get('lastSync', 0);
  $view.innerHTML = `
  <div class="head"><div><span class="over">${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}</span><h1>Oggi<span class="dot">.</span></h1></div>
    <a class="icon-btn" href="#/impostazioni" aria-label="Impostazioni">${ICON.gear}</a></div>
  <a class="voice" href="#/vocale"><span class="m">${ICON.mic}</span><span><b>Dimmi cosa hai fatto</b><span>Registra un vocale: ti propongo dove salvarlo.</span></span></a>
  <div class="quick">
    <a href="#/esecuzione">${ICON.dumb}Esecuzione</a>
    <a href="#/tiro">${ICON.mount}Arrampicata</a>
    <a href="#/nota?cat=Pensieri">${ICON.note}Nota</a>
    <a href="#/nota?cat=Da%20fare">${ICON.todo}Da fare</a>
  </div>
  ${todo ? `<a class="note-info" href="#/note?cat=Da%20fare" style="text-decoration:none;color:inherit">${ICON.todo}<span>${todo} ${todo === 1 ? 'cosa' : 'cose'} da fare</span></a>` : ''}
  <div class="head" style="align-items:baseline"><h2>Ultime attività</h2><span class="over">Sincronizzato ${sync ? new Date(sync).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : ''}</span></div>
  <div class="card list">${items.slice(0, 6).map((i) => `<a href="${i.href}"><span style="width:42px;flex-shrink:0;text-align:center;font-size:11px;color:var(--soft);text-transform:uppercase">${fmtDate(i.data).split(' ').slice(0, 2).join('<br>')}</span><span class="grow"><span class="ttl">${esc(i.ttl)}</span><span class="sub">${esc(i.sub)}</span></span><span class="badge ${i.cls}">${esc(i.badge)}</span></a>`).join('') || '<div class="empty">Nessuna attività ancora.</div>'}</div>`;
};

// ================= PALESTRA =================
const st = { pal: { focus: 'Tutti', q: '' } };
routes.palestra = () => {
  const s = st.pal;
  const focusList = ['Tutti', ...Array.from(new Set(D.ex.map((e) => e.focus).filter(Boolean)))];
  const lastOf = {}; const cnt = {};
  D.es.forEach((e) => { lastOf[e.exId] = e; cnt[e.exId] = (cnt[e.exId] || 0) + 1; });
  const draw = () => {
    const q = s.q.toLowerCase();
    const list = D.ex.filter((e) => (s.focus === 'Tutti' || e.focus === s.focus) && (!q || e.nome.toLowerCase().includes(q)));
    document.getElementById('exlist').innerHTML = list.map((e) => {
      const l = lastOf[e.id];
      const def = (e.serie ? e.serie + '×' + (e.reps || '—') : '') + (e.rec ? ' · rec ' + fmtSec(e.rec) : '');
      const last = l ? ' · ultima ' + fmtDate(l.data) + (l.carico ? ' a ' + l.carico + ' kg' : '') : '';
      return `<a href="#/esercizio/${encodeURIComponent(e.id)}">${/^https?:/.test(e.img) ? `<img class="ph" src="${esc(e.img)}" alt="">` : '<span class="ph"></span>'}<span class="grow"><span class="ttl">${esc(e.nome)}</span><span class="sub">${esc(def + last)}</span></span>${ICON.chev}</a>`;
    }).join('') || '<div class="empty">Nessun esercizio trovato.</div>';
  };
  $view.innerHTML = `
  <div class="head"><div><span class="over">${D.ex.length} schede · ${D.es.length} esecuzioni</span><h1>Palestra<span class="dot">.</span></h1></div>
    <div style="display:flex;gap:14px"><a class="link" href="#/storico-palestra">Storico</a><a class="link" href="#/analisi-palestra">${ICON.chart}Analisi</a></div></div>
  <div class="tabs" role="tablist">${focusList.map((f) => `<button role="tab" aria-selected="${f === s.focus}" data-focus="${esc(f)}">${esc(f)}</button>`).join('')}</div>
  <label class="search">${ICON.search}<input class="input" type="search" id="q" placeholder="Cerca esercizio" value="${esc(s.q)}" aria-label="Cerca esercizio"></label>
  <div class="card list" id="exlist"></div>
  <div class="actions"><a class="btn" href="#/scheda">+ Nuova scheda</a><a class="btn primary" href="#/esecuzione">Registra esecuzione</a></div>`;
  draw();
  $view.querySelector('.tabs').onclick = (e) => { const b = e.target.closest('[data-focus]'); if (!b) return; s.focus = b.dataset.focus; $view.querySelectorAll('.tabs button').forEach((x) => x.setAttribute('aria-selected', x === b)); draw(); };
  document.getElementById('q').oninput = (e) => { s.q = e.target.value; draw(); };
};

routes.esercizio = (r) => {
  const e = exById(r.arg); if (!e) return go('#/palestra');
  const hist = D.es.filter((x) => x.exId === e.id).slice(-6).reverse();
  $view.innerHTML = `
  ${backBar('#/palestra', '', `<a class="link" href="#/analisi-palestra?ex=${encodeURIComponent(e.id)}" style="padding-right:10px">${ICON.chart}Andamento</a>`)}
  ${/^https?:/.test(e.img) ? `<img src="${esc(e.img)}" alt="" style="width:100%;max-height:240px;object-fit:cover;border-radius:8px">` : ''}
  <div style="display:flex;flex-direction:column;gap:8px">${e.focus ? `<span class="badge dark" style="align-self:flex-start">${esc(e.focus)}</span>` : ''}<h1 style="font-size:30px">${esc(e.nome)}</h1></div>
  <div class="card params"><div><span>Serie</span><b>${e.serie ?? '—'}</b></div><div><span>Reps</span><b>${e.reps ?? '—'}</b></div><div><span>Recupero</span><b>${fmtSec(e.rec)}</b></div><div><span>Tempo</span><b>${fmtSec(e.tempo)}</b></div></div>
  ${e.desc ? `<p class="desc">${esc(e.desc)}</p>` : '<p class="muted">Nessuna descrizione.</p>'}
  <div class="head" style="align-items:baseline"><h2>Ultime esecuzioni</h2><span class="over">Tocca per modificare</span></div>
  <div class="card list">${hist.map((h) => `<div><a class="rowlink" href="#/esecuzione?edit=${encodeURIComponent(h.id)}&back=${encodeURIComponent('#/esercizio/' + e.id)}" aria-label="Modifica esecuzione del ${fmtDate(h.data)}"><span style="width:62px;font-size:13px;color:var(--soft)">${fmtDate(h.data)}</span><span class="grow"><span class="ttl">${h.carico ? h.carico + ' kg · ' : ''}${h.serie ?? '—'}×${h.reps ?? (h.tempo ? fmtSec(h.tempo) : '—')}</span>${h.note ? `<span class="sub">${esc(h.note)}</span>` : ''}</span></a><a class="link" href="#/esecuzione?copy=${encodeURIComponent(h.id)}" style="font-size:13px">${ICON.copy}Copia</a></div>`).join('') || '<div class="empty">Ancora nessuna esecuzione.</div>'}</div>
  <div class="actions"><a class="btn" href="#/scheda?dup=${encodeURIComponent(e.id)}">Duplica scheda</a><a class="btn primary" href="#/esecuzione?ex=${encodeURIComponent(e.id)}">Registra esecuzione</a></div>`;
};

routes.scheda = (r) => {
  const src = r.params.dup ? exById(r.params.dup) : null;
  const f = src ? { ...src, nome: src.nome + ' (copia)' } : { focus: 'Lower Body', nome: '', serie: 4, reps: 10, tempo: null, rec: 60, desc: '', img: '' };
  const focusOpts = Array.from(new Set(['Lower Body', 'Upper Body', 'Abs', 'Hands', 'Flow', ...D.ex.map((e) => e.focus).filter(Boolean)]));
  $view.innerHTML = `
  ${backBar(src ? '#/esercizio/' + encodeURIComponent(src.id) : '#/palestra', src ? 'Duplica scheda' : 'Nuova scheda')}
  ${select('focus', 'Focus', focusOpts, f.focus)}
  <label class="field"><span class="lbl">Nome</span><input class="input" id="nome" value="${esc(f.nome)}"></label>
  <div class="grid g2">${stepper('serie', 'Serie', f.serie)}${stepper('reps', 'Reps', f.reps)}${stepper('rec', 'Recupero (s)', f.rec, fmtSec(f.rec))}${stepper('tempo', 'Tempo serie (s)', f.tempo, fmtSec(f.tempo))}</div>
  <label class="field"><span class="lbl">Descrizione tecnica</span><textarea class="input" id="desc" rows="5">${esc(f.desc)}</textarea></label>
  <label class="field"><span class="lbl">Link a foto o video (facoltativo)</span><input class="input" id="img" type="url" value="${esc(/^https?:/.test(f.img) ? f.img : '')}" placeholder="https://…"></label>
  <div class="actions"><button class="btn primary" id="save">Salva scheda</button></div>`;
  bindSteppers(f, { serie: 1, reps: 1, rec: 15, tempo: 5 }, { rec: fmtSec, tempo: fmtSec });
  document.getElementById('save').onclick = async (ev) => {
    ev.target.disabled = true;
    try {
      const id = await saveScheda({ focus: document.getElementById('focus').value, nome: document.getElementById('nome').value, serie: f.serie, reps: f.reps, rec: f.rec, tempo: f.tempo, desc: document.getElementById('desc').value, img: document.getElementById('img').value });
      toast('Scheda salvata'); go('#/esercizio/' + encodeURIComponent(id));
    } catch (e) { ev.target.disabled = false; showErr(e); }
  };
};

function bindSteppers(f, steps, fmts) {
  $view.querySelectorAll('[data-step]').forEach((b) => {
    b.onclick = () => {
      const k = b.dataset.step, inc = steps[k] * +b.dataset.dir;
      f[k] = Math.max(0, Math.round(((f[k] || 0) + inc) * 100) / 100);
      const inp = $view.querySelector(`[data-field="${k}"]`); inp.value = f[k];
      upd(k);
    };
  });
  $view.querySelectorAll('[data-field]').forEach((inp) => {
    inp.oninput = () => { const k = inp.dataset.field; f[k] = num(inp.value.replace(',', '.')); upd(k); };
  });
  function upd(k) { const h = $view.querySelector(`[data-hint="${k}"]`); if (h && fmts && fmts[k]) h.textContent = fmts[k](f[k]); if (f.onChange) f.onChange(); }
}

routes.esecuzione = (r) => {
  const p = r.params;
  const now = { data: todayISO(), ora: nowHM() };
  let f = { exId: '', carico: null, serie: null, reps: null, rec: 60, tempo: 60, umore: 'Bene', note: '', copia: '', ...now };
  let info = '';
  const editing = p.edit ? D.es.find((x) => x.id === p.edit) : null;
  const back = p.back || (editing ? '#/storico-palestra' : p.ex ? '#/esercizio/' + encodeURIComponent(p.ex) : '#/palestra');
  const fromEs = (e, label) => { Object.assign(f, { exId: e.exId, carico: e.carico, serie: e.serie, reps: e.reps, rec: e.rec ?? 60, tempo: e.tempo ?? 60, copia: e.id }); info = label + fmtDate(e.data); };
  const fromEx = (ex) => {
    const last = D.es.filter((x) => x.exId === ex.id).pop();
    if (last) fromEs(last, 'Copiato dall\'ultima esecuzione del ');
    else { Object.assign(f, { exId: ex.id, carico: null, serie: ex.serie, reps: ex.reps, rec: ex.rec ?? 60, tempo: ex.tempo ?? 60, copia: '' }); info = 'Valori presi dalla scheda'; }
  };
  if (editing) Object.assign(f, { exId: editing.exId, carico: editing.carico, serie: editing.serie, reps: editing.reps, rec: editing.rec, tempo: editing.tempo, umore: editing.umore || 'Bene', note: editing.note, copia: editing.copia, data: serialToISO(editing.data) || todayISO(), ora: editing.ora != null ? serialToHM(editing.ora) : nowHM() });
  else if (p.copy) { const e = D.es.find((x) => x.id === p.copy); if (e) fromEs(e, 'Copiato dall\'esecuzione del '); }
  else if (p.ex && exById(p.ex)) fromEx(exById(p.ex));
  if (p.from === 'vocale') { const pf = JSON.parse(sessionStorage.getItem('prefill') || '{}'); Object.assign(f, pf); info = 'Dati proposti dal vocale: controllali'; }
  const groups = {}; D.ex.forEach((e) => { (groups[e.focus || 'Altro'] = groups[e.focus || 'Altro'] || []).push(e); });
  const recent = D.es.slice(-25).reverse();
  const draw = () => {
    $view.innerHTML = `
    <div class="bar"><a class="icon-btn" href="${back}" aria-label="Chiudi">${ICON.close}</a><span class="t">${editing ? 'Modifica esecuzione' : 'Nuova esecuzione'}</span>${editing ? '<span style="width:44px"></span>' : `<button class="link" id="copyBtn" style="padding-right:10px;font-size:13px">${ICON.copy}Copia da…</button>`}</div>
    ${info ? `<div class="note-info">${ICON.copy}<span>${esc(info)}</span></div>` : ''}
    <label class="field"><span class="lbl">Esercizio</span><select class="input" id="ex"><option value="">Scegli…</option>${Object.entries(groups).map(([g, l]) => `<optgroup label="${esc(g)}">${l.map((e) => `<option value="${esc(e.id)}"${e.id === f.exId ? ' selected' : ''}>${esc(e.nome)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="grid g2"><label class="field"><span class="lbl">Data</span><input class="input" type="date" id="data" value="${f.data}"></label><label class="field"><span class="lbl">Ora</span><input class="input" type="time" id="ora" value="${f.ora}"></label></div>
    <div class="grid g2">${stepper('carico', 'Carico (kg)', f.carico)}${stepper('serie', 'Serie', f.serie)}${stepper('reps', 'Ripetizioni', f.reps)}${stepper('rec', 'Recupero (s)', f.rec, fmtSec(f.rec))}</div>
    ${stepper('tempo', 'Tempo serie (s) · per tenute e sospensioni', f.tempo, fmtSec(f.tempo))}
    <p class="muted" id="tot" style="margin:0"></p>
    <div class="field"><span class="lbl">Come mi sento</span><div class="grid g3" id="umore">${UMORE_P.map((u) => chip(u, f.umore === u, `data-u="${esc(u)}"`)).join('')}</div></div>
    <label class="field"><span class="lbl">Note</span><textarea class="input" id="note" rows="2" placeholder="Es. ultima serie a cedimento">${esc(f.note)}</textarea></label>
    <div class="actions">${editing ? '<button class="btn" id="del">Elimina</button><button class="btn primary" id="save">Salva modifiche</button>' : '<button class="btn" id="saveNew">Salva e nuovo</button><button class="btn primary" id="save">Salva</button>'}</div>`;
    f.onChange = () => { const t = (f.serie || 0) * (f.reps || 0); document.getElementById('tot').textContent = t ? `Ripetizioni totali ${t}` + (f.carico ? ` · volume ${Math.round(t * f.carico)} kg` : '') : ''; };
    bindSteppers(f, { carico: 2.5, serie: 1, reps: 1, rec: 15, tempo: 5 }, { rec: fmtSec, tempo: fmtSec });
    f.onChange();
    document.getElementById('ex').onchange = (e) => { const ex = exById(e.target.value); if (ex) { fromEx(ex); readBasics(); draw(); } };
    document.getElementById('umore').onclick = (e) => { const b = e.target.closest('[data-u]'); if (!b) return; f.umore = b.dataset.u; $view.querySelectorAll('#umore .chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); };
    if (!editing) document.getElementById('copyBtn').onclick = () => sheet(`<div class="top"><h2>Copia da un'esecuzione</h2><button class="icon-btn" data-close aria-label="Chiudi">${ICON.close}</button></div>
      <div class="card list">${recent.map((e) => `<button data-copy="${esc(e.id)}"><span class="grow"><span class="ttl">${esc(e.esercizio)}</span><span class="sub">${fmtDate(e.data)} · ${e.carico ? e.carico + ' kg · ' : ''}${e.serie ?? '—'}×${e.reps ?? '—'}</span></span></button>`).join('')}</div>`,
      (el, close) => el.addEventListener('click', (ev) => { const b = ev.target.closest('[data-copy]'); if (!b) return; readBasics(); fromEs(D.es.find((x) => x.id === b.dataset.copy), 'Copiato dall\'esecuzione del '); close(); draw(); }));
    const doSave = async (again, btn) => {
      readBasics(); btn.disabled = true;
      try { await saveEsecuzione(f, editing && editing.id); toast(editing ? 'Modifiche salvate' : 'Esecuzione salvata'); if (editing) go(back); else if (again) { f = { exId: '', carico: null, serie: null, reps: null, rec: 60, tempo: 60, umore: 'Bene', note: '', copia: '', data: f.data, ora: nowHM() }; info = ''; draw(); } else go('#/esercizio/' + encodeURIComponent(f.exId)); }
      catch (e) { btn.disabled = false; showErr(e); }
    };
    document.getElementById('save').onclick = (e) => doSave(false, e.target);
    if (!editing) document.getElementById('saveNew').onclick = (e) => doSave(true, e.target);
    else document.getElementById('del').onclick = async (e) => {
      if (!(await confirmSheet('Eliminare questa esecuzione?'))) return;
      e.target.disabled = true;
      try { await deleteRecord('Esecuzioni', 'es', editing.id); toast('Esecuzione eliminata'); go(back); } catch (err) { e.target.disabled = false; showErr(err); }
    };
  };
  const readBasics = () => { const g = (id) => document.getElementById(id); if (!g('data')) return; f.data = g('data').value || todayISO(); f.ora = g('ora').value || nowHM(); f.note = g('note').value; f.exId = g('ex').value || f.exId; };
  draw();
};

// ================= STORICO PALESTRA =================
st.sp = { q: '', limit: 20 };
routes['storico-palestra'] = () => {
  const s = st.sp;
  const draw = () => {
    const q = s.q.trim().toLowerCase();
    const list = D.es.filter((e) => !q || [e.esercizio, e.note, e.umore].join(' ').toLowerCase().includes(q));
    const groups = []; const m = new Map();
    list.slice().reverse().forEach((e) => { const k = e.data; if (!m.has(k)) { m.set(k, { d: e.data, items: [] }); groups.push(m.get(k)); } m.get(k).items.push(e); });
    document.getElementById('count').textContent = list.length + (list.length === 1 ? ' esecuzione' : ' esecuzioni') + (q ? ' trovate' : ' in totale');
    document.getElementById('groups').innerHTML = groups.slice(0, s.limit).map((g) => `
      <div style="display:flex;flex-direction:column;gap:6px"><span class="over" style="padding:0 2px">${fmtDate(g.d, true)}</span>
      <div class="card list">${g.items.map((e) => `<div><a class="rowlink" href="#/esecuzione?edit=${encodeURIComponent(e.id)}&back=${encodeURIComponent('#/storico-palestra')}" aria-label="Modifica ${esc(e.esercizio)}"><span class="grow"><span class="ttl">${esc(e.esercizio)}</span><span class="sub">${esc([e.carico ? e.carico + ' kg' : '', (e.serie ?? '—') + '×' + (e.reps ?? (e.tempo ? fmtSec(e.tempo) : '—')), e.rec ? 'rec ' + fmtSec(e.rec) : '', e.umore].filter(Boolean).join(' · '))}</span>${e.note ? `<span class="sub">${esc(e.note)}</span>` : ''}</span></a><a class="icon-btn" href="#/esecuzione?copy=${encodeURIComponent(e.id)}" aria-label="Copia in una nuova esecuzione" style="margin-right:-10px;color:var(--muted)">${ICON.copy}</a></div>`).join('')}</div></div>`).join('')
      + (groups.length > s.limit ? '<button class="btn" id="more" style="flex:none">Mostra altre sessioni</button>' : '')
      + (!groups.length ? '<div class="card empty">Nessuna esecuzione trovata.</div>' : '');
    const more = document.getElementById('more'); if (more) more.onclick = () => { s.limit += 20; draw(); };
  };
  $view.innerHTML = `
  ${backBar('#/palestra', 'Storico palestra')}
  <label class="search">${ICON.search}<input class="input" type="search" id="q" placeholder="Cerca esercizio o nota" value="${esc(s.q)}" aria-label="Cerca esecuzioni"></label>
  <span class="muted" id="count"></span>
  <span class="muted" style="margin-top:-10px">Tocca un'esecuzione per modificarla o eliminarla.</span>
  <div id="groups" style="display:flex;flex-direction:column;gap:14px"></div>
  <div class="actions"><a class="btn primary" href="#/esecuzione">+ Registra esecuzione</a></div>`;
  draw();
  document.getElementById('q').oninput = (e) => { s.q = e.target.value; s.limit = 20; draw(); };
};

// ================= ANALISI PALESTRA =================
st.ap = { ex: null, metric: 'carico', rep: 'all', sel: null };
routes['analisi-palestra'] = (r) => {
  const s = st.ap;
  const counts = {}; D.es.forEach((e) => { counts[e.exId] = (counts[e.exId] || 0) + 1; });
  const exs = D.ex.filter((e) => counts[e.id]).sort((a, b) => counts[b.id] - counts[a.id]);
  if (r.params.ex) s.ex = r.params.ex;
  if (!s.ex || !counts[s.ex]) s.ex = exs[0] && exs[0].id;
  const draw = () => {
    const rows = D.es.filter((e) => e.exId === s.ex && e.data);
    const inRep = (x) => s.rep === 'all' || (s.rep === 'hi' && x >= 12) || (s.rep === 'mid' && x >= 7 && x <= 11) || (s.rep === 'lo' && x != null && x <= 6);
    const val = (e) => s.metric === 'carico' ? e.carico : s.metric === 'volume' ? (e.carico && e.serie && e.reps ? e.carico * e.serie * e.reps : null) : (e.serie && e.reps ? e.serie * e.reps : null);
    const pts = rows.map((e) => ({ e, v: val(e), on: inRep(e.reps) })).filter((p) => p.v != null);
    draw.pts = pts;
    const W = 340, H = 200, L = 34, B = 22;
    let html = '<div class="empty">Nessun dato per questa combinazione.</div>', sel = pts.filter((p) => p.on);
    if (pts.length) {
      const t0 = Math.min(...pts.map((p) => p.e.data)), t1 = Math.max(...pts.map((p) => p.e.data)) || t0 + 1;
      let lo = Math.min(...pts.map((p) => p.v)), hi = Math.max(...pts.map((p) => p.v)); const pad = (hi - lo) * 0.12 || 1; lo = Math.max(0, lo - pad); hi += pad;
      const X = (d) => L + (t1 === t0 ? (W - L) / 2 : ((d - t0) / (t1 - t0)) * (W - L - 8));
      const Y = (v) => (H - B) - ((v - lo) / (hi - lo)) * (H - B - 8);
      const grid = [0, 0.5, 1].map((k) => { const v = lo + (hi - lo) * k; return `<line x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e7e9ef"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="#6b7780">${Math.round(v)}</text>`; }).join('');
      const recent = sel.slice(-6); const avg = recent.length ? recent.reduce((a, p) => a + p.v, 0) / recent.length : null;
      const dots = pts.map((p, i) => `<circle cx="${X(p.e.data).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${p.on ? 5 : 3.5}" fill="${p.on ? '#010101' : '#c3cad1'}" stroke="#fff" stroke-width="${p.on ? 2 : 0}" data-i="${i}" style="cursor:pointer"><title>${fmtDate(p.e.data)}: ${p.e.carico ?? '—'} kg, ${p.e.serie ?? '—'}×${p.e.reps ?? '—'}</title></circle>`).join('');
      html = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Andamento ${esc(s.metric)} nel tempo">${grid}${avg != null ? `<line x1="${L}" x2="${W}" y1="${Y(avg)}" y2="${Y(avg)}" stroke="#e30613" stroke-width="2" stroke-dasharray="5 4"/>` : ''}${dots}<text x="${L}" y="${H - 4}" font-size="10" fill="#6b7780">${fmtDate(t0)}</text><text x="${W}" y="${H - 4}" font-size="10" fill="#6b7780" text-anchor="end">${fmtDate(t1)}</text></svg>`;
      draw.pts = pts;
    }
    const unit = s.metric === 'reps' ? '' : ' kg';
    const vs = sel.map((p) => p.v);
    document.getElementById('chartBox').innerHTML = html;
    document.getElementById('kpi').innerHTML = `<div><span>Sessioni</span><b>${sel.length}</b></div><div><span>Massimo</span><b>${vs.length ? Math.max(...vs) + unit : '—'}</b></div><div><span>Ultima</span><b>${vs.length ? vs[vs.length - 1] + unit : '—'}</b></div>`;
    document.getElementById('pt').textContent = 'Linea rossa tratteggiata: media delle ultime 6 sessioni filtrate. Tocca un punto per i dettagli.';
  };
  const titles = { carico: 'Carico (kg)', volume: 'Volume (kg × reps)', reps: 'Ripetizioni totali' };
  $view.innerHTML = `
  ${backBar('#/palestra', 'Analisi palestra')}
  ${select('exSel', 'Esercizio', exs.map((e) => ({ v: e.id, l: e.nome + ' (' + counts[e.id] + ')' })), s.ex)}
  <div class="tabs" role="tablist" id="metric">${Object.entries(titles).map(([k, l]) => `<button role="tab" aria-selected="${s.metric === k}" data-m="${k}">${k === 'carico' ? 'Carico' : k === 'volume' ? 'Volume' : 'Ripetizioni'}</button>`).join('')}</div>
  <div class="field"><span class="lbl">Ripetizioni per serie</span><div class="chips" id="reps">${[['all', 'Tutte'], ['hi', '12+'], ['mid', '7–11'], ['lo', '≤ 6']].map(([k, l]) => chip(l, s.rep === k, `data-r="${k}"`)).join('')}</div></div>
  <div class="card chart"><div id="chartBox"></div><p class="muted" id="pt" style="margin:6px 0 0"></p></div>
  <div class="kpis" id="kpi"></div>`;
  draw();
  document.getElementById('exSel').onchange = (e) => { s.ex = e.target.value; draw(); };
  document.getElementById('metric').onclick = (e) => { const b = e.target.closest('[data-m]'); if (!b) return; s.metric = b.dataset.m; $view.querySelectorAll('#metric button').forEach((x) => x.setAttribute('aria-selected', x === b)); draw(); };
  document.getElementById('reps').onclick = (e) => { const b = e.target.closest('[data-r]'); if (!b) return; s.rep = b.dataset.r; $view.querySelectorAll('#reps .chip').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); };
  document.getElementById('chartBox').onclick = (e) => { const c = e.target.closest('circle[data-i]'); if (!c || !draw.pts) return; const p = draw.pts[+c.dataset.i].e; document.getElementById('pt').textContent = `${fmtDate(p.data, true)}: ${p.carico ?? '—'} kg · ${p.serie ?? '—'}×${p.reps ?? '—'}${p.note ? ' · ' + p.note : ''}`; };
};

// ================= ARRAMPICATA =================
st.ar = { q: '', res: 'all', areas: [], grades: [], salite: [], limit: 25 };
routes.arrampicata = () => {
  const s = st.ar;
  const draw = () => {
    const q = s.q.trim().toLowerCase();
    const list = D.ti.filter((t) => (s.res === 'all' || (s.res === 'ok' ? t.esito === 'Chiuso' : t.esito === 'Non chiuso'))
      && (!s.areas.length || s.areas.includes(t.area)) && (!s.grades.length || s.grades.includes(t.grado)) && (!s.salite.length || s.salite.includes(t.salita))
      && (!q || [t.area, t.falesia, t.via, t.grado, t.note, t.pro, t.contro].join(' ').toLowerCase().includes(q)));
    const groups = []; const m = new Map();
    list.slice().reverse().forEach((t) => { const k = t.data + '|' + t.falesia; if (!m.has(k)) { m.set(k, { t, items: [] }); groups.push(m.get(k)); } m.get(k).items.push(t); });
    const nF = s.areas.length + s.grades.length + s.salite.length;
    document.getElementById('fbtn').innerHTML = ICON.filter + (nF ? `Filtri (${nF})` : 'Filtri');
    document.getElementById('fbtn').setAttribute('aria-pressed', nF > 0);
    document.getElementById('count').textContent = list.length + (list.length === 1 ? ' tiro' : ' tiri') + (q || nF || s.res !== 'all' ? ' trovati' : ' in totale');
    document.getElementById('groups').innerHTML = groups.slice(0, s.limit).map((g) => `
      <div style="display:flex;flex-direction:column;gap:6px"><div class="head" style="align-items:baseline;padding:0 2px"><b style="font-size:12px;color:var(--ink);text-transform:uppercase;letter-spacing:.05em">${esc(g.t.area + ' · ' + g.t.falesia)}</b><span class="over">${fmtDate(g.t.data, true)}</span></div>
      <div class="card list">${g.items.map((t) => `<div><a class="rowlink" href="#/tiro?edit=${encodeURIComponent(t.id)}" aria-label="Modifica ${esc(t.via || 'tiro senza nome')}"><span class="grade">${esc(t.grado)}</span><span class="grow"><span class="ttl">${esc(t.via || 'Senza nome')}</span><span class="sub">${esc([t.salita, t.tent ? t.tent + (t.tent === 1 ? ' tentativo' : ' tentativi') : '', t.umore].filter(Boolean).join(' · '))}</span>${t.verif ? '<span class="badge soft" style="align-self:flex-start;margin-top:2px">Da verificare</span>' : ''}</span></a>${t.esito === 'Chiuso' ? `<span class="ok">${ICON.check}Chiuso</span>` : t.esito ? `<span class="ko">${ICON.x}No</span>` : ''}<a class="icon-btn" href="#/tiro?copy=${encodeURIComponent(t.id)}" aria-label="Copia in una nuova registrazione" style="margin-right:-10px;color:var(--muted)">${ICON.copy}</a></div>`).join('')}</div></div>`).join('')
      + (groups.length > s.limit ? `<button class="btn" id="more" style="flex:none">Mostra altre uscite</button>` : '')
      + (!groups.length ? '<div class="card empty">Nessun tiro trovato con questi filtri.</div>' : '');
    const more = document.getElementById('more'); if (more) more.onclick = () => { s.limit += 25; draw(); };
  };
  const areas = Array.from(new Set(D.ti.map((t) => t.area))).filter(Boolean).sort((a, b) => D.ti.filter((t) => t.area === b).length - D.ti.filter((t) => t.area === a).length);
  $view.innerHTML = `
  <div class="head"><div><span class="over">${D.ti.length} tiri · ${D.ar.length} aree</span><h1 style="font-size:32px">Arrampicata<span class="dot">.</span></h1></div><a class="link" href="#/analisi-arrampicata">${ICON.chart}Analisi</a></div>
  <label class="search">${ICON.search}<input class="input" type="search" id="q" placeholder="Cerca via, falesia, area o grado" value="${esc(s.q)}" aria-label="Cerca tiri"></label>
  <div class="chips" id="res" style="flex-wrap:nowrap">${[['all', 'Tutti'], ['ok', 'Chiusi'], ['ko', 'Non chiusi']].map(([k, l]) => chip(l, s.res === k, `data-r="${k}"`)).join('')}<button type="button" class="chip" id="fbtn" style="margin-left:auto;display:flex;align-items:center;gap:6px"></button></div>
  <span class="muted" id="count"></span>
  <span class="muted" style="margin-top:-10px">Tocca un tiro per modificarlo o eliminarlo.</span>
  <div id="groups" style="display:flex;flex-direction:column;gap:14px"></div>
  <div class="actions"><a class="btn primary" href="#/tiro">+ Registra tiro</a></div>`;
  draw();
  document.getElementById('q').oninput = (e) => { s.q = e.target.value; s.limit = 25; draw(); };
  document.getElementById('res').onclick = (e) => { const b = e.target.closest('[data-r]'); if (!b) return; s.res = b.dataset.r; $view.querySelectorAll('#res [data-r]').forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); };
  document.getElementById('fbtn').onclick = () => {
    const body = () => `<div class="top"><h2>Filtri</h2><button class="icon-btn" data-close aria-label="Chiudi">${ICON.close}</button></div>
      <div class="field"><span class="lbl">Area</span><div class="chips">${areas.map((a) => chip(a, s.areas.includes(a), `data-k="areas" data-v="${esc(a)}"`)).join('')}</div></div>
      <div class="field"><span class="lbl">Grado</span><div class="grid g7">${GRADI.map((g) => chip(g, s.grades.includes(g), `data-k="grades" data-v="${esc(g)}"`)).join('')}</div></div>
      <div class="field"><span class="lbl">Salita</span><div class="grid g3">${SALITE.map((x) => chip(x, s.salite.includes(x), `data-k="salite" data-v="${esc(x)}"`)).join('')}</div></div>
      <div style="display:flex;gap:10px"><button class="btn" data-clear>Azzera</button><button class="btn primary" data-close>Mostra risultati</button></div>`;
    sheet(body(), (el) => el.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-k]');
      if (b) { const arr = s[b.dataset.k], v = b.dataset.v; const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); b.setAttribute('aria-pressed', i < 0); s.limit = 25; draw(); }
      if (ev.target.closest('[data-clear]')) { s.areas = []; s.grades = []; s.salite = []; el.querySelectorAll('[data-k]').forEach((x) => x.setAttribute('aria-pressed', 'false')); draw(); }
    }));
  };
};

routes.tiro = (r) => {
  const p = r.params;
  const last = D.ti[D.ti.length - 1];
  let f = { area: last ? last.area : '', falesia: last ? last.falesia : '', via: '', grado: '', salita: 'Prima con rinvii', tent: 1, esito: 'Chiuso', umore: '', pro: '', contro: '', note: '', copia: '', data: todayISO(), ora: nowHM() };
  let info = '';
  const editing = p.edit ? D.ti.find((x) => x.id === p.edit) : null;
  const fromTiro = (t) => { Object.assign(f, { area: t.area, falesia: t.falesia, via: t.via, grado: t.grado, salita: t.salita || 'Prima con rinvii', tent: 1, copia: t.id }); info = 'Copiato da ' + (t.via || 'tiro senza nome') + ' del ' + fmtDate(t.data); };
  if (editing) Object.assign(f, { area: editing.area, falesia: editing.falesia, via: editing.via, grado: editing.grado, salita: editing.salita || 'Prima con rinvii', tent: editing.tent || 1, esito: editing.esito || 'Chiuso', umore: editing.umore, pro: editing.pro, contro: editing.contro, note: editing.note, copia: editing.copia, verif: editing.verif, data: serialToISO(editing.data) || todayISO(), ora: editing.ora != null ? serialToHM(editing.ora) : nowHM() });
  else if (p.copy) { const t = D.ti.find((x) => x.id === p.copy); if (t) fromTiro(t); }
  if (!editing && p.from === 'vocale') { Object.assign(f, JSON.parse(sessionStorage.getItem('prefill') || '{}')); info = 'Dati proposti dal vocale: controllali'; }
  const usage = (fn) => { const c = {}; D.ti.forEach((t) => { const k = fn(t); c[k] = (c[k] || 0) + 1; }); return c; };
  const areaCount = usage((t) => t.area);
  const NEW = '__new__';
  const draw = () => {
    const ar = D.ar.find((a) => same(a.nome, f.area));
    const knownArea = !!ar || !f.area;
    const fas = ar ? D.fa.filter((x) => x.areaId === ar.id).sort((a, b) => a.nome.localeCompare(b.nome)) : [];
    const fa = fas.find((x) => same(x.nome, f.falesia));
    const vies = fa ? D.vi.filter((x) => x.falesiaId === fa.id).sort((a, b) => a.nome.localeCompare(b.nome)) : [];
    const vi = vies.find((x) => same(x.nome, f.via));
    const newA = f._newA || (f.area && !ar), newF = f._newF || (f.falesia && !fa), newV = f._newV || (f.via && !vi);
    const areas = D.ar.slice().sort((a, b) => (areaCount[b.nome] || 0) - (areaCount[a.nome] || 0) || a.nome.localeCompare(b.nome));
    $view.innerHTML = `
    <div class="bar"><a class="icon-btn" href="#/arrampicata" aria-label="Chiudi">${ICON.close}</a><span class="t">${editing ? 'Modifica tiro' : 'Nuovo tiro'}</span>${editing ? '<span style="width:44px"></span>' : `<button class="link" id="copyBtn" style="padding-right:10px;font-size:13px">${ICON.copy}Copia da…</button>`}</div>
    ${info ? `<div class="note-info">${ICON.copy}<span>${esc(info)}</span></div>` : ''}
    ${f.verif ? `<div class="note-info" style="background:#fbdcde;flex-wrap:wrap"><span style="flex:1;min-width:200px"><b>Da verificare:</b> ${esc(f.verif)}</span><button type="button" class="chip" id="verOk">Segna come verificato</button></div>` : ''}
    <label class="field"><span class="lbl">Area</span><select class="input" id="area"><option value="">Scegli l'area…</option>${areas.map((a) => `<option${same(a.nome, f.area) ? ' selected' : ''}>${esc(a.nome)}</option>`).join('')}<option value="${NEW}"${newA ? ' selected' : ''}>+ Nuova area…</option></select></label>
    ${newA ? `<input class="input" id="areaNew" placeholder="Nome della nuova area" value="${esc(ar ? '' : f.area)}">` : ''}
    <label class="field"><span class="lbl">Falesia</span><select class="input" id="falesia"${!f.area && !newA ? ' disabled' : ''}><option value="">${f.area || newA ? 'Scegli la falesia…' : 'Prima scegli l\'area'}</option>${fas.map((x) => `<option${same(x.nome, f.falesia) ? ' selected' : ''}>${esc(x.nome)}</option>`).join('')}<option value="${NEW}"${newF ? ' selected' : ''}>+ Nuova falesia…</option></select></label>
    ${newF ? `<input class="input" id="falesiaNew" placeholder="Nome della nuova falesia" value="${esc(fa ? '' : f.falesia)}">` : ''}
    <label class="field"><span class="lbl">Via</span><select class="input" id="via"${!f.falesia && !newF ? ' disabled' : ''}><option value="">${f.falesia || newF ? 'Senza nome / scegli la via…' : 'Prima scegli la falesia'}</option>${vies.map((x) => `<option value="${esc(x.nome)}"${same(x.nome, f.via) ? ' selected' : ''}>${esc(x.nome)}${x.grado ? ' · ' + esc(x.grado) : ''}</option>`).join('')}<option value="${NEW}"${newV ? ' selected' : ''}>+ Nuova via…</option></select></label>
    ${newV ? `<input class="input" id="viaNew" placeholder="Nome della nuova via" value="${esc(vi ? '' : f.via)}">` : ''}
    ${vi && vi.grado ? `<span class="muted" style="margin-top:-8px">Grado ${esc(vi.grado)} dallo storico: puoi cambiarlo sotto.</span>` : ''}
    <div class="grid g2"><label class="field"><span class="lbl">Data</span><input class="input" type="date" id="data" value="${f.data}"></label><label class="field"><span class="lbl">Ora</span><input class="input" type="time" id="ora" value="${f.ora}"></label></div>
    <div class="field"><span class="lbl">Grado</span><div class="grid g7" id="grado">${GRADI.map((g) => chip(g, f.grado === g, `data-g="${g}"`)).join('')}</div></div>
    <div class="field"><span class="lbl">Salita</span><div class="seg" id="salita">${SALITE.map((x) => chip(x, f.salita === x, `data-s="${esc(x)}"`)).join('')}</div></div>
    <div class="grid g2">${stepper('tent', 'Tentativi', f.tent)}<div class="field"><span class="lbl">Esito</span><div class="grid g2" id="esito" style="flex:1">${ESITI.map((x) => `<button type="button" class="chip${x === 'Non chiuso' ? ' bad' : ''}" aria-pressed="${f.esito === x}" data-e="${esc(x)}" style="min-height:76px">${x === 'Chiuso' ? 'Chiuso' : 'Non chiuso'}</button>`).join('')}</div></div></div>
    <div class="field"><span class="lbl">Come mi sento</span><div class="chips" id="umore">${UMORE_A.map((u) => `<button type="button" class="chip round" aria-pressed="${f.umore === u}" data-u="${esc(u)}">${esc(u)}</button>`).join('')}</div></div>
    <div class="grid g2"><label class="field"><span class="lbl">Pro</span><input class="input" id="pro" value="${esc(f.pro)}" placeholder="Gestita la chiodatura"></label><label class="field"><span class="lbl">Contro</span><input class="input" id="contro" value="${esc(f.contro)}" placeholder="Rest sul chiave"></label></div>
    <label class="field"><span class="lbl">Note</span><textarea class="input" id="note" rows="2">${esc(f.note)}</textarea></label>
    <div class="actions">${editing ? '<button class="btn" id="del">Elimina</button><button class="btn primary" id="save">Salva modifiche</button>' : '<button class="btn" id="saveNew">Salva e altro tiro</button><button class="btn primary" id="save">Salva</button>'}</div>`;
    bindSteppers(f, { tent: 1 }, {});
    const g = (id) => document.getElementById(id);
    g('area').onchange = (e) => { read(); if (e.target.value === NEW) { f._newA = true; f.area = ''; } else { f._newA = false; f.area = e.target.value; } f.falesia = ''; f.via = ''; f._newF = f._newV = false; draw(); const n = g('areaNew') || g('falesia'); n && n.focus(); };
    g('falesia').onchange = (e) => { read(); if (e.target.value === NEW) { f._newF = true; f.falesia = ''; } else { f._newF = false; f.falesia = e.target.value; } f.via = ''; f._newV = false; draw(); const n = g('falesiaNew') || g('via'); n && n.focus(); };
    g('via').onchange = (e) => {
      read();
      if (e.target.value === NEW) { f._newV = true; f.via = ''; } else { f._newV = false; f.via = e.target.value; const v = vies.find((x) => x.nome === f.via); if (v && v.grado) f.grado = v.grado; }
      draw(); const n = g('viaNew'); n && n.focus();
    };
    const pick = (box, attr, key) => g(box).onclick = (e) => { const b = e.target.closest('[' + attr + ']'); if (!b) return; f[key] = b.getAttribute(attr); g(box).querySelectorAll('[' + attr + ']').forEach((x) => x.setAttribute('aria-pressed', x === b)); };
    pick('grado', 'data-g', 'grado'); pick('salita', 'data-s', 'salita'); pick('esito', 'data-e', 'esito');
    g('umore').onclick = (e) => { const b = e.target.closest('[data-u]'); if (!b) return; f.umore = f.umore === b.dataset.u ? '' : b.dataset.u; g('umore').querySelectorAll('[data-u]').forEach((x) => x.setAttribute('aria-pressed', f.umore === x.dataset.u)); };
    if (!editing) g('copyBtn').onclick = () => { read(); copySheet(); };
    if (g('verOk')) g('verOk').onclick = () => { read(); f.verif = ''; draw(); toast('Ricordati di premere Salva modifiche'); };
    const doSave = async (again, btn) => {
      read(); btn.disabled = true;
      try {
        await saveTiro(f, editing && editing.id); toast(editing ? 'Modifiche salvate' : 'Tiro salvato');
        if (editing) go('#/arrampicata');
        else if (again) { f = { ...f, via: '', grado: '', tent: 1, esito: 'Chiuso', umore: '', pro: '', contro: '', note: '', copia: '', ora: nowHM(), _newV: false }; info = ''; draw(); }
        else go('#/arrampicata');
      } catch (e) { btn.disabled = false; showErr(e); }
    };
    g('save').onclick = (e) => doSave(false, e.target);
    if (!editing) g('saveNew').onclick = (e) => doSave(true, e.target);
    else g('del').onclick = async (e) => {
      if (!(await confirmSheet('Eliminare questo tiro?'))) return;
      e.target.disabled = true;
      try { await deleteRecord('Tiri', 'ti', editing.id); toast('Tiro eliminato'); go('#/arrampicata'); } catch (err) { e.target.disabled = false; showErr(err); }
    };
  };
  const read = () => {
    const g = (id) => document.getElementById(id); if (!g('data')) return;
    if (g('areaNew')) f.area = g('areaNew').value; if (g('falesiaNew')) f.falesia = g('falesiaNew').value; if (g('viaNew')) f.via = g('viaNew').value;
    f.data = g('data').value || todayISO(); f.ora = g('ora').value || nowHM(); f.pro = g('pro').value; f.contro = g('contro').value; f.note = g('note').value;
  };
  const copySheet = () => {
    const rowsHtml = (q) => { q = q.toLowerCase(); return D.ti.slice().reverse().filter((t) => !q || [t.via, t.falesia, t.area, t.grado].join(' ').toLowerCase().includes(q)).slice(0, 30).map((t) => `<button data-copy="${esc(t.id)}"><span class="grade">${esc(t.grado)}</span><span class="grow"><span class="ttl">${esc(t.via || 'Senza nome')}</span><span class="sub">${fmtDate(t.data)} · ${esc(t.falesia)} · ${esc(t.salita)}</span></span></button>`).join('') || '<div class="empty">Nessun tiro trovato.</div>'; };
    sheet(`<div class="top"><h2>Copia da un tiro</h2><button class="icon-btn" data-close aria-label="Chiudi">${ICON.close}</button></div>
      <p class="muted" style="margin:0">Copio falesia, via, grado e salita. Data, esito e note restano da compilare.</p>
      <label class="search">${ICON.search}<input class="input" type="search" id="cq" placeholder="Cerca via o falesia" aria-label="Cerca tiro da copiare"></label>
      <div class="card list" id="clist">${rowsHtml('')}</div>`, (el, close) => {
      el.querySelector('#cq').oninput = (e) => { el.querySelector('#clist').innerHTML = rowsHtml(e.target.value); };
      el.addEventListener('click', (ev) => { const b = ev.target.closest('[data-copy]'); if (!b) return; fromTiro(D.ti.find((x) => x.id === b.dataset.copy)); f._newA = f._newF = f._newV = false; close(); draw(); });
    });
  };
  draw();
};

// ================= ANALISI ARRAMPICATA =================
st.aa = null;
routes['analisi-arrampicata'] = () => {
  const years = Array.from(new Set(D.ti.filter((t) => t.data).map((t) => yearOf(t.data)))).sort();
  const gc = {}; D.ti.forEach((t) => { gc[t.grado] = (gc[t.grado] || 0) + 1; });
  const defaults = () => ({ grades: Object.keys(gc).sort((a, b) => gc[b] - gc[a]).slice(0, 2), years: years.slice(-2), period: 'trimestre', salita: 'all', tent: 0, onlyOk: false, sel: null });
  if (!st.aa) st.aa = defaults();
  const s = st.aa;
  const draw = () => {
    const ys = s.years.slice().sort();
    const buckets = [];
    ys.forEach((y) => {
      if (s.period === 'anno') buckets.push({ key: '' + y, label: '' + y, y, first: true });
      else if (s.period === 'trimestre') for (let q = 1; q <= 4; q++) buckets.push({ key: y + 'Q' + q, label: 'T' + q + ' ' + y, y, first: q === 1 });
      else for (let m = 1; m <= 12; m++) buckets.push({ key: y + '-' + m, label: MESI[m - 1] + ' ' + y, y, first: m === 1 });
    });
    const keyOf = (t) => { const y = yearOf(t.data), m = monthOf(t.data); return s.period === 'anno' ? '' + y : s.period === 'trimestre' ? y + 'Q' + Math.ceil(m / 3) : y + '-' + m; };
    const rows = D.ti.filter((t) => t.data && s.grades.includes(t.grado) && s.years.includes(yearOf(t.data)) && (s.salita === 'all' || t.salita === s.salita)
      && (!s.tent || (s.tent === 3 ? (t.tent || 1) >= 3 : (t.tent || 1) === s.tent)) && (!s.onlyOk || t.esito === 'Chiuso'));
    const agg = {}; rows.forEach((t) => { const k = keyOf(t); agg[k] = agg[k] || { 'Prima montato': 0, 'Prima con rinvii': 0, 'Seconda': 0 }; if (agg[k][t.salita] != null) agg[k][t.salita]++; else agg[k]['Prima con rinvii']++; });
    const per = buckets.map((b) => ({ ...b, a: agg[b.key] || { 'Prima montato': 0, 'Prima con rinvii': 0, 'Seconda': 0 } }));
    const tot = (p) => p.a['Prima montato'] + p.a['Prima con rinvii'] + p.a['Seconda'];
    const max = Math.max(4, ...per.map(tot)); const top = Math.ceil(max / 2) * 2;
    const W = 340, H = 190, L = 26, B = 18, n = per.length || 1, slot = (W - L) / n, gap = n > 24 ? 1 : n > 10 ? 3 : 10, bw = Math.max(2, slot - gap);
    const Y = (v) => (H - B) * (1 - v / top);
    const colors = { 'Prima montato': '#010101', 'Prima con rinvii': '#e30613', 'Seconda': '#97a1aa' };
    let svg = [0, 0.5, 1].map((k) => `<line x1="${L}" x2="${W}" y1="${Y(top * k)}" y2="${Y(top * k)}" stroke="#e7e9ef"/><text x="${L - 5}" y="${Y(top * k) + 4}" font-size="10" fill="#6b7780" text-anchor="end">${Math.round(top * k)}</text>`).join('');
    per.forEach((p, i) => {
      let acc = 0; const x = L + i * slot + gap / 2;
      ['Prima montato', 'Prima con rinvii', 'Seconda'].forEach((k) => { const v = p.a[k]; if (!v) return; svg += `<rect x="${x.toFixed(1)}" y="${Y(acc + v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(acc) - Y(acc + v)).toFixed(1)}" fill="${colors[k]}"/>`; acc += v; });
      svg += `<rect x="${(L + i * slot).toFixed(1)}" y="0" width="${slot.toFixed(1)}" height="${H - B}" fill="transparent" data-b="${i}" style="cursor:pointer"><title>${p.label}: ${tot(p)} tiri</title></rect>`;
      if (p.first) svg += `<text x="${(L + i * slot + (s.period === 'anno' ? slot / 2 : 0)).toFixed(1)}" y="${H - 4}" font-size="10" fill="#6b7780"${s.period === 'anno' ? ' text-anchor="middle"' : ''}>${p.y}</text>`;
    });
    const total = rows.length, ok = rows.filter((t) => t.esito === 'Chiuso').length;
    const ord = s.grades.slice().sort((a, b) => GRADI.indexOf(a) - GRADI.indexOf(b));
    document.getElementById('ctitle').textContent = 'Tiri ' + (ord.length > 4 ? ord.length + ' gradi' : ord.join(', ') || '—') + ' per ' + s.period;
    document.getElementById('chart').innerHTML = (!s.grades.length || !s.years.length) ? '<div class="empty">Seleziona almeno un grado e un anno.</div>' : `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Numero di tiri per ${s.period}">${svg}</svg>`;
    document.getElementById('kpi').innerHTML = `<div><span>Tiri</span><b>${total}</b></div><div><span>Chiusi</span><b>${total ? Math.round(ok / total * 100) + '%' : '—'}</b></div><div><span>Media / ${s.period === 'trimestre' ? 'trim.' : s.period}</span><b>${per.length ? (total / per.length).toFixed(1).replace('.', ',') : '—'}</b></div>`;
    document.getElementById('bdet').textContent = 'Tocca una barra per i dettagli.';
    draw.per = per; draw.tot = tot;
  };
  const tog = (arr, v) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); };
  const render2 = () => {
    $view.innerHTML = `
    ${backBar('#/arrampicata', 'Analisi arrampicata', '<button class="link" id="reset" style="padding-right:10px;font-size:13px">Azzera</button>')}
    <div class="field"><span class="lbl">Gradi · selezione multipla</span><div class="grid g7" id="gr">${GRADI.map((g) => chip(g, s.grades.includes(g), `data-g="${g}"`)).join('')}</div></div>
    <div class="field"><span class="lbl">Anni · selezione multipla</span><div class="chips" id="yr">${years.map((y) => chip(y, s.years.includes(y), `data-y="${y}"`)).join('')}</div></div>
    <div class="tabs" role="tablist" id="per">${[['mese', 'Per mese'], ['trimestre', 'Per trimestre'], ['anno', 'Per anno']].map(([k, l]) => `<button role="tab" aria-selected="${s.period === k}" data-p="${k}">${l}</button>`).join('')}</div>
    <div class="field"><span class="lbl">Salita</span><div class="seg" id="sal">${[['all', 'Tutte'], ['Prima montato', 'Montato'], ['Prima con rinvii', 'Rinvii'], ['Seconda', 'Seconda']].map(([k, l]) => chip(l, s.salita === k, `data-s="${esc(k)}"`)).join('')}</div></div>
    <div class="grid g2"><div class="field"><span class="lbl">Tentativi</span><div class="seg" id="ten">${[[0, 'Tutti'], [1, '1'], [2, '2'], [3, '3+']].map(([k, l]) => chip(l, s.tent === k, `data-t="${k}"`)).join('')}</div></div>
      <div class="field"><span class="lbl">Esito</span><div class="seg" id="esi">${[[0, 'Tutti'], [1, 'Chiusi']].map(([k, l]) => chip(l, s.onlyOk === !!k, `data-o="${k}"`)).join('')}</div></div></div>
    <div class="card chart"><div class="head" style="align-items:baseline;margin-bottom:8px"><b id="ctitle" style="font-size:14px;color:var(--ink)"></b></div>
      <div class="legend" style="margin-bottom:6px"><span><i style="background:#010101"></i>Prima montato</span><span><i style="background:#e30613"></i>Prima con rinvii</span><span><i style="background:#97a1aa"></i>Seconda</span></div>
      <div id="chart"></div><p class="muted" id="bdet" style="margin:6px 0 0"></p></div>
    <div class="kpis" id="kpi"></div>`;
    draw();
    const on = (id, attr, fn) => document.getElementById(id).onclick = (e) => { const b = e.target.closest('[' + attr + ']'); if (!b) return; fn(b.getAttribute(attr)); render2(); };
    on('gr', 'data-g', (v) => tog(s.grades, v));
    on('yr', 'data-y', (v) => tog(s.years, +v));
    on('per', 'data-p', (v) => { s.period = v; });
    on('sal', 'data-s', (v) => { s.salita = v; });
    on('ten', 'data-t', (v) => { s.tent = +v; });
    on('esi', 'data-o', (v) => { s.onlyOk = v === '1'; });
    document.getElementById('reset').onclick = () => { st.aa = null; routes['analisi-arrampicata'](); };
    document.getElementById('chart').onclick = (e) => { const b = e.target.closest('[data-b]'); if (!b) return; const p = draw.per[+b.dataset.b]; document.getElementById('bdet').textContent = `${p.label}: ${draw.tot(p)} tiri · ${p.a['Prima montato']} montati, ${p.a['Prima con rinvii']} con rinvii, ${p.a['Seconda']} da seconda`; };
  };
  render2();
};

// ================= NOTE =================
st.no = { cat: 'Tutte', q: '' };
routes.note = (r) => {
  const s = st.no; if (r.params.cat) s.cat = r.params.cat;
  const draw = () => {
    const q = s.q.toLowerCase();
    const list = D.no.slice().reverse().filter((n) => (s.cat === 'Tutte' || n.cat === s.cat) && (!q || [n.arg, n.tag, n.testo].join(' ').toLowerCase().includes(q)));
    document.getElementById('nlist').innerHTML = list.map((n) => {
      const todo = n.stato === 'Da fare' || n.stato === 'Fatto';
      return `<details class="card note${n.stato === 'Fatto' ? ' strike' : ''}"><summary style="display:flex;gap:12px;align-items:flex-start;padding:12px 14px">${todo ? `<button type="button" class="check" role="checkbox" aria-checked="${n.stato === 'Fatto'}" aria-label="Fatto" data-done="${esc(n.id)}">${n.stato === 'Fatto' ? ICON.check : ''}</button>` : ''}<span class="grow"><span class="ttl" style="white-space:normal">${esc(n.arg || n.testo.split('\n')[0].slice(0, 60))}</span><span class="sub">${esc(n.cat)}${n.tag ? ' · ' + esc(n.tag) : ''} · ${fmtDate(n.data)}</span></span></summary><div class="notetext">${esc(n.testo)}</div></details>`;
    }).join('') || '<div class="card empty">Nessuna nota qui. Aggiungine una o registra un vocale.</div>';
  };
  $view.innerHTML = `
  <div class="head"><div><span class="over">${D.no.length} note · ${D.no.filter((n) => n.stato === 'Da fare').length} da fare</span><h1>Note<span class="dot">.</span></h1></div><a class="btn dark" href="#/nota?cat=${encodeURIComponent(s.cat === 'Tutte' ? 'Pensieri' : s.cat)}" style="flex:none;min-height:40px;padding:0 14px">+ Nuova</a></div>
  <div class="tabs" role="tablist" id="cats">${['Tutte', ...CATEGORIE].map((c) => `<button role="tab" aria-selected="${s.cat === c}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
  <label class="search">${ICON.search}<input class="input" type="search" id="q" placeholder="Cerca nelle note" value="${esc(s.q)}" aria-label="Cerca nelle note"></label>
  <div id="nlist" style="display:flex;flex-direction:column;gap:10px"></div>`;
  draw();
  document.getElementById('cats').onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; s.cat = b.dataset.c; $view.querySelectorAll('#cats button').forEach((x) => x.setAttribute('aria-selected', x === b)); draw(); };
  document.getElementById('q').oninput = (e) => { s.q = e.target.value; draw(); };
  document.getElementById('nlist').onclick = async (e) => {
    const b = e.target.closest('[data-done]'); if (!b) return; e.preventDefault();
    const n = D.no.find((x) => x.id === b.dataset.done); const nv = n.stato === 'Fatto' ? 'Da fare' : 'Fatto';
    try { await batch([{ op: 'set', sheet: 'Note', id: n.id, col: 8, value: nv }]); n.stato = nv; draw(); toast(nv === 'Fatto' ? 'Segnata come fatta' : 'Di nuovo da fare'); } catch (err) { showErr(err); }
  };
};

routes.nota = (r) => {
  const cat = CATEGORIE.includes(r.params.cat) ? r.params.cat : 'Pensieri';
  let pf = {}; if (r.params.from === 'vocale') pf = JSON.parse(sessionStorage.getItem('prefill') || '{}');
  $view.innerHTML = `
  <div class="bar"><a class="icon-btn" href="#/note" aria-label="Chiudi">${ICON.close}</a><span class="t">Nuova nota</span><span style="width:44px"></span></div>
  ${pf.testo ? '<div class="note-info">Dati proposti dal vocale: controllali</div>' : ''}
  ${select('cat', 'Categoria', CATEGORIE, pf.cat || cat)}
  <label class="field"><span class="lbl">Titolo (facoltativo)</span><input class="input" id="arg" value="${esc(pf.arg || '')}"></label>
  <label class="field"><span class="lbl">Testo</span><textarea class="input" id="testo" rows="7" placeholder="Scrivi o detta con il microfono della tastiera">${esc(pf.testo || '')}</textarea></label>
  <div class="actions"><button class="btn primary" id="save">Salva nota</button></div>`;
  document.getElementById('save').onclick = async (e) => {
    e.target.disabled = true;
    try { await saveNota({ cat: document.getElementById('cat').value, arg: document.getElementById('arg').value, testo: document.getElementById('testo').value, orig: pf.testo ? 'Vocale' : 'App' }); toast('Nota salvata'); go('#/note'); }
    catch (err) { e.target.disabled = false; showErr(err); }
  };
};

// ================= ANALISI LOCALE DEL VOCALE (gratis, sul telefono) =================
const norm = (s) => ' ' + String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9+ ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
const NUMW = { uno: 1, una: 1, un: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, dodici: 12, quindici: 15, venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, novanta: 90 };
const ORD = { primo: 1, prima: 1, secondo: 2, seconda: 2, terzo: 3, terza: 3, quarto: 4, quarta: 4, quinto: 5, quinta: 5 };
function prepText(t) {
  let s = norm(t);
  s = s.replace(/ (quattro|cinque|sei|sette|otto) ?([abc])( ?(\+|piu|plus))? /g, (m, n, l, p) => ' ' + NUMW[n] + l + (p ? '+' : '') + ' ');
  s = s.replace(/ ([4-8]) ?([abc]) ?(\+|piu|plus) /g, ' $1$2+ ').replace(/ ([4-8]) ([abc]) /g, ' $1$2 ');
  s = s.replace(/ (uno|una|un|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|dodici|quindici|venti|trenta|quaranta|cinquanta|sessanta|novanta) (serie|ripetizioni|reps|tentativi|giri|volte|kg|chili|kili|secondi|minuti|minuto|per) /g, (m, n, w) => ' ' + NUMW[n] + ' ' + w + ' ');
  s = s.replace(/ per (uno|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|dodici|quindici|venti) /g, (m, n) => ' per ' + NUMW[n] + ' ');
  return s;
}
function findName(text, names) { // nome più lungo contenuto nel testo
  let best = null;
  names.forEach((o) => { const n = norm(o.nome); if (n.length < 5 || n === ' senza nome ') return; if (text.includes(n) && (!best || n.length > best.n.length)) best = { o, n }; });
  return best && best.o;
}
function relDate(t) {
  const d = new Date(); d.setHours(12);
  if (/ l altro ieri | altroieri /.test(t)) d.setDate(d.getDate() - 2);
  else if (/ ieri /.test(t)) d.setDate(d.getDate() - 1);
  else {
    const days = ['domenica', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato'];
    const i = days.findIndex((w) => t.includes(' ' + w + ' '));
    if (i >= 0 && !/ oggi /.test(t)) { const diff = (d.getDay() - i + 7) % 7; d.setDate(d.getDate() - diff); }
  }
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
const GRADE_RE = / ([4-8][abc]\+?) /g;
const CLIMB_W = / (via|vie|tiro|tiri|falesia|catena|rinvi[io]|moschettonat[a-z]*|montat[a-z]*|montand[a-z]*|seconda|top rope|moulinette|a vista|flash|lavorat[a-z]*|chius[a-z]*|scalat[a-z]*|arrampicat[a-z]*|resting|appes[a-z]*|cadut[a-z]*|volo|volat[a-z]*) /;
const GYM_W = / (palestra|kg|chili|kili|serie|ripetizioni|reps|recupero|bilanciere|manubri|esercizio|allenamento) /;
const TODO_W = / (devo|dovrei|da fare|ricordami|ricordarmi|comprare|ricomprare|prenotare|chiamare|scrivere a|mandare|pagare|portare|prendere|organizzare) /;
function classifySeg(t, ctx) {
  const hasGrade = /( [4-8][abc]\+? )/.test(t);
  const crag = findName(t, D.fa), area = findName(t, D.ar), via = findName(t, D.vi), ex = findName(t, D.ex);
  if (/ (ho sognato|sognavo|sogno|sogni) /.test(t)) return 'sogno';
  if (ex || (GYM_W.test(t) && !hasGrade)) return 'esecuzione';
  if (TODO_W.test(t) && !hasGrade && !/ (ho|sono) /.test(t.slice(0, 12))) return 'todo';
  if (hasGrade || via || (crag && CLIMB_W.test(t)) || (CLIMB_W.test(t) && ctx.last === 'tiro')) return 'tiro';
  if (crag || area) return / (andare|provare|tornare|vorrei|voglio|bella|consigliat) /.test(t) ? 'falesie' : 'tiro-ctx';
  return 'nota';
}
function fillTiro(item, t, ctx) {
  const d = item.dati;
  const fa = findName(t, D.fa), ar = findName(t, D.ar);
  if (fa) { d.falesia = fa.nome; d.area = fa.area; ctx.falesia = fa; }
  else if (ar && !d.area) d.area = ar.nome;
  const pool = ctx.falesia ? D.vi.filter((v) => v.falesiaId === ctx.falesia.id) : D.vi;
  const vi = findName(t, pool) || (!ctx.falesia && findName(t, D.vi));
  if (vi && !d.via) { d.via = vi.nome; if (!d.falesia) { d.falesia = vi.falesia; d.area = vi.area; } if (vi.grado && !d.grado) { d.grado = vi.grado; item._gradeFromVia = true; } }
  const g = t.match(GRADE_RE); if (g) { d.grado = g[0].trim(); item._gradeFromVia = false; }
  if (/ (montat[a-z]*|montand[a-z]*|messo i rinvii|mettendo i rinvii) /.test(t)) d.salita = 'Prima montato';
  else if (/ (seconda|top rope|moulinette|toprope) /.test(t) && !/ (al|alla|il|la) seconda (volta|giro|tentativo|prova) /.test(t)) d.salita = 'Seconda';
  let m;
  if (/ (a vista|flash|al primo (giro|colpo|tentativo|tiro)|primo giro|subito) /.test(t)) d.tentativi = 1;
  if ((m = / (al|alla|il|la) (primo|prima|secondo|seconda|terzo|terza|quarto|quarta|quinto|quinta) (giro|tentativo|volta|prova|colpo) /.exec(t))) d.tentativi = ORD[m[2]];
  if ((m = / (\d+) (tentativi|giri|volte|prove) /.exec(t))) d.tentativi = +m[1];
  if ((m = / (\d+)o (giro|tentativo) /.exec(t))) d.tentativi = +m[1];
  if (/ (non (l |l ho |la |lo |ho )?(chius|fatt|riuscit|venut)[a-z]*|non sono riuscit[a-z]*|cadut[a-z]*|volat[a-z]*|volo|resting|appes[a-z]*|riposat[a-z]* sulla corda|non (e|era) venut[a-z]*) /.test(t)) d.esito = 'Non chiuso';
  else if (/ (chius[a-z]*|in libera|catena|venut[a-z]*|riuscit[a-z]*|pulit[a-z]*) /.test(t)) d.esito = 'Chiuso';
  const um = [['combattiv', 'Combattiva'], ['concentrat', 'Concentrata'], ['tranquill', 'Tranquilla'], ['rilassat', 'Tranquilla'], ['divertit', 'Divertita'], ['liber', 'Libera'], ['esitant', 'Esitante'], ['insicur', 'Esitante'], ['paur', 'Paurosa'], ['spaventat', 'Paurosa'], ['demotivat', 'Demotivata']];
  um.forEach(([k, v]) => { if (new RegExp(' ' + k + '[a-z]* ').test(t) && !(k === 'liber' && / (in )?libera /.test(t) && !/ (mi sono )?sentit[ao] liber/.test(t))) d.umore = v; });
}
function fillEs(item, t) {
  const d = item.dati; let m;
  const ex = findName(t, D.ex); if (ex) d.esercizio = ex.nome;
  if ((m = / (\d+(?: \d+)?) ?(kg|chili|kili|chilogrammi|kilogrammi) /.exec(t))) d.carico = +m[1].replace(' ', '.');
  if ((m = / (\d+) (serie )?(da|per|x) (\d+) /.exec(t))) { d.serie = +m[1]; d.reps = +m[4]; }
  else if ((m = / (\d+)x(\d+) /.exec(t))) { d.serie = +m[1]; d.reps = +m[2]; }
  if ((m = / (\d+) serie /.exec(t)) && d.serie == null) d.serie = +m[1];
  if ((m = / (\d+) (ripetizioni|reps|ripetute) /.exec(t))) d.reps = +m[1];
  if ((m = / recupero (di |da )?(\d+) ?(secondi|sec|s|minuti|minuto|min) /.exec(t))) d.recupero_s = /^m/.test(m[3]) ? +m[2] * 60 : +m[2];
  if ((m = / (tenuta|tenute|sospension[ei]|tempo) (di |da )?(\d+) ?(secondi|sec|minuti|minuto) /.exec(t))) d.tempo_serie_s = /^m/.test(m[4]) ? +m[3] * 60 : +m[3];
  if (/ (distrutt[a-z]*|sfinit[a-z]*|morta|cotta|a pezzi) /.test(t)) d.umore = 'Distrutta';
  else if (/ (cosi cosi|stanc[a-z]*|fatica|faticos[a-z]*) /.test(t)) d.umore = 'Così così';
  else if (/ (bene|alla grande|ottim[a-z]*|in forma|carica) /.test(t)) d.umore = 'Bene';
}
function cleanSentence(s) { s = String(s).trim().replace(/^(e|ah|poi|inoltre|allora|quindi|comunque)[, ]+/i, '').replace(/^(e|ah|poi)[, ]+/i, ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
function parseLocal(raw) {
  const date = relDate(norm(raw));
  const sentences = String(raw).replace(/\s+/g, ' ').split(/(?<=[.!?;])\s+|\s+(?:e poi|poi|dopo di che|dopodiché|inoltre|ah e|ah,)\s+/i).map((x) => x.trim()).filter(Boolean);
  const items = []; const ctx = { last: null, falesia: null };
  let lastTiro = null, lastEs = null, lastNote = null;
  sentences.forEach((sent) => {
    const t = prepText(sent);
    let kind = classifySeg(t, ctx);
    if (kind === 'tiro-ctx') { const fa = findName(t, D.fa); if (fa) ctx.falesia = fa; kind = 'tiro'; }
    if (kind === 'tiro') {
      // più tiri nella stessa frase: divido sulle virgole e sulle "e" e unisco i pezzi senza via o grado
      const chunks = sent.split(/,|\s+e\s+(?=(?:un|una|il|la|lo|poi|ho|anche|[4-8]))/i);
      chunks.forEach((c) => {
        const ct = prepText(c);
        const starts = / ([4-8][abc]\+?) /.test(ct) || !!findName(ct, ctx.falesia ? D.vi.filter((v) => v.falesiaId === ctx.falesia.id) : D.vi);
        const onlyPlace = !starts && (findName(ct, D.fa) || findName(ct, D.ar));
        if (onlyPlace) { const fa = findName(ct, D.fa); if (fa) ctx.falesia = fa; if (lastTiro && !lastTiro.dati.via && !lastTiro.dati.grado) fillTiro(lastTiro, ct, ctx); return; }
        const gradeOnly = / ([4-8][abc]\+?) /.test(ct) && !findName(ct, D.vi);
        if (lastTiro && lastTiro._gradeFromVia && lastTiro._sent === sent && gradeOnly) { fillTiro(lastTiro, ct, ctx); return; }
        if (starts && lastTiro && (lastTiro.dati.via || lastTiro.dati.grado) && !(lastTiro._sent === sent && !/ ([4-8][abc]\+?) /.test(ct) && !lastTiro.dati.via)) {
          lastTiro = null;
        }
        if (!lastTiro || (starts && (lastTiro.dati.via || lastTiro.dati.grado))) {
          lastTiro = { tipo: 'tiro', dati: { data: date, area: ctx.falesia ? ctx.falesia.area : null, falesia: ctx.falesia ? ctx.falesia.nome : null, via: null, grado: null, salita: 'Prima con rinvii', tentativi: 1, esito: 'Chiuso', umore: null, pro: '', contro: '', note: '' }, _sent: sent };
          items.push(lastTiro);
        }
        fillTiro(lastTiro, ct, ctx);
      });
      ctx.last = 'tiro'; lastNote = null; return;
    }
    if (kind === 'esecuzione') {
      const ex = findName(t, D.ex);
      if (!lastEs || (ex && lastEs.dati.esercizio && !same(ex.nome, lastEs.dati.esercizio))) { lastEs = { tipo: 'esecuzione', dati: { data: date, esercizio: null, carico: null, serie: null, reps: null, recupero_s: null, tempo_serie_s: null, umore: null, note: '' } }; items.push(lastEs); }
      fillEs(lastEs, t); if (lastEs.dati.umore) items.forEach((x) => { if (x.tipo === 'esecuzione' && !x.dati.umore) x.dati.umore = lastEs.dati.umore; }); ctx.last = 'esecuzione'; lastNote = null; return;
    }
    const cat = kind === 'sogno' ? 'Sogni' : kind === 'todo' ? 'Da fare' : kind === 'falesie' ? 'Falesie' : / (obiettivo|obiettivi|entro (fine|l anno|la fine)) /.test(t) ? 'Obiettivi' : 'Pensieri';
    const strong = kind !== 'nota' || cat === 'Obiettivi';
    if (lastNote && (!strong || lastNote.dati.categoria === cat) && cat !== 'Da fare') { lastNote.dati.testo += ' ' + cleanSentence(sent); }
    else { lastNote = { tipo: 'nota', dati: { categoria: cat, argomento: '', testo: cleanSentence(sent) } }; items.push(lastNote); }
    ctx.last = 'nota';
  });
  return items.map((p) => {
    if (p.tipo === 'tiro') { const d = p.dati; p.confidenza = Math.min(0.95, 0.45 + (d.falesia ? 0.2 : 0) + (d.grado ? 0.2 : 0) + (d.via ? 0.1 : 0)); }
    else if (p.tipo === 'esecuzione') p.confidenza = p.dati.esercizio ? 0.85 : 0.5;
    else p.confidenza = p.dati.categoria === 'Pensieri' ? 0.6 : 0.8;
    delete p._sent; delete p._gradeFromVia; return checkProp(p);
  });
}
function checkProp(p) {
  const d = p.dati || {};
  if (p.tipo === 'esecuzione' && !D.ex.find((e) => same(e.nome, d.esercizio))) p.problema = 'Non ho riconosciuto l\'esercizio: tocca Modifica per sceglierlo.';
  if (p.tipo === 'tiro' && !d.grado) p.problema = 'Manca il grado: tocca Modifica per inserirlo.';
  if (p.tipo === 'tiro' && !d.falesia) p.problema = 'Non ho riconosciuto la falesia: tocca Modifica per sceglierla.';
  return p;
}

// ================= VOCALE =================
routes.vocale = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, listening = false, finalText = sessionStorage.getItem('vtext') || '', props = [];
  $view.innerHTML = `
  ${backBar('#/oggi', 'Vocale')}
  <p class="muted center" id="vhint" style="margin:0">${SR ? 'Tocca il microfono e racconta: cosa hai fatto, dove, come è andata.' : 'Il riconoscimento vocale non è disponibile in questo browser: usa Chrome su Android, oppure detta con il microfono della tastiera.'}</p>
  <button class="recbtn" id="rec" aria-label="Avvia registrazione"${SR ? '' : ' disabled'}>${ICON.mic}</button>
  <label class="field"><span class="lbl">Trascrizione (puoi correggerla)</span><textarea class="input" id="vtext" rows="5" placeholder="Es. Oggi a Serpele ho chiuso Piastrine azzurre da prima con i rinvii, al secondo tentativo. E devo ricomprare i rinvii.">${esc(finalText)}</textarea></label>
  <button class="btn primary" id="analyze" style="flex:none">Proponi dove salvarlo</button>
  <div id="props" style="display:flex;flex-direction:column;gap:12px"></div>`;
  const ta = document.getElementById('vtext'), btn = document.getElementById('rec');
  ta.oninput = () => { finalText = ta.value; sessionStorage.setItem('vtext', finalText); };
  const stop = () => { listening = false; btn.classList.remove('on'); btn.setAttribute('aria-label', 'Avvia registrazione'); if (rec) try { rec.stop(); } catch (e) {} };
  if (SR) {
    btn.onclick = () => {
      if (listening) return stop();
      rec = new SR(); rec.lang = 'it-IT'; rec.continuous = false; rec.interimResults = true; // su Android la modalità continua duplica il testo: riavvio a ogni pausa
      const base = ta.value ? ta.value.replace(/\s*$/, ' ') : '';
      let committed = '';
      rec.onresult = (ev) => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) { const t = ev.results[i][0].transcript; if (ev.results[i].isFinal) committed += t + ' '; else interim += t; }
        ta.value = base + committed + interim; finalText = base + committed; sessionStorage.setItem('vtext', ta.value);
      };
      rec.onerror = (ev) => { if (ev.error === 'no-speech' || ev.error === 'aborted') return; stop(); if (ev.error === 'not-allowed') document.getElementById('vhint').textContent = 'Permesso microfono negato: abilitalo nelle impostazioni del sito in Chrome.'; else if (ev.error !== 'aborted' && ev.error !== 'no-speech') document.getElementById('vhint').textContent = 'Errore microfono: ' + ev.error; };
      rec.onend = () => { if (listening) try { rec.start(); } catch (e) { stop(); } };
      try { rec.start(); listening = true; btn.classList.add('on'); btn.setAttribute('aria-label', 'Ferma registrazione'); } catch (e) { stop(); }
    };
  }
  cleanup = () => stop();
  const drawProps = () => {
    const box = document.getElementById('props');
    if (!props.length) { box.innerHTML = ''; return; }
    const label = { tiro: 'Arrampicata › Nuovo tiro', esecuzione: 'Palestra › Nuova esecuzione', nota: 'Note' };
    const fields = (p) => {
      const d = p.dati || {};
      if (p.tipo === 'tiro') return [['Falesia', [d.area, d.falesia].filter(Boolean).join(' · ')], ['Via', d.via || 'Senza nome'], ['Grado · salita', [d.grado, d.salita].filter(Boolean).join(' · ')], ['Tentativi · esito', [d.tentativi, d.esito].filter((x) => x != null && x !== '').join(' · ')], ['Come mi sento', d.umore], ['Data', d.data && fmtDate(isoToSerial(d.data))]];
      if (p.tipo === 'esecuzione') return [['Esercizio', d.esercizio], ['Carico', d.carico != null ? d.carico + ' kg' : ''], ['Serie × reps', (d.serie ?? '—') + '×' + (d.reps ?? '—')], ['Recupero', d.recupero_s != null ? fmtSec(d.recupero_s) : ''], ['Come mi sento', d.umore], ['Data', d.data && fmtDate(isoToSerial(d.data))]];
      return [['Categoria', d.categoria], ['Titolo', d.argomento], ['Testo', d.testo]];
    };
    box.innerHTML = `<h2>Ho trovato ${props.length} ${props.length === 1 ? 'cosa' : 'cose'} da salvare</h2>` + props.map((p, i) => p.saved ? `<div class="card prop"><b>${esc(label[p.tipo] || p.tipo)}</b><span class="ok">${ICON.check}Salvato</span></div>` : `
      <div class="card prop"><div class="head" style="align-items:center"><b style="color:var(--ink)">${esc(label[p.tipo] || p.tipo)}</b>${p.confidenza != null ? `<span class="badge soft">Sicuro ${Math.round(p.confidenza * 100)}%</span>` : ''}</div>
      ${p.problema ? `<div class="err" style="font-size:13px">${esc(p.problema)}</div>` : ''}
      <dl>${fields(p).filter((x) => x[1]).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <div style="display:flex;gap:8px"><button class="btn" data-edit="${i}" style="min-height:44px">Modifica</button><button class="btn" data-drop="${i}" style="min-height:44px">Scarta</button><button class="btn primary" data-save="${i}" style="min-height:44px"${p.problema ? ' disabled' : ''}>Salva</button></div></div>`).join('')
      + (props.filter((p) => !p.saved && !p.problema).length > 1 ? '<button class="btn primary" id="saveAll" style="flex:none">Salva tutte</button>' : '')
      + '<p class="muted" style="margin:0">Se non salvi, la trascrizione resta qui finché non chiudi l\'app.</p>';
    const all = document.getElementById('saveAll'); if (all) all.onclick = async () => { all.disabled = true; for (let i = 0; i < props.length; i++) if (!props[i].saved && !props[i].problema) await saveProp(i, true); drawProps(); doneCheck(); };
  };
  const doneCheck = () => { if (props.length && props.every((p) => p.saved)) { sessionStorage.removeItem('vtext'); toast('Tutto salvato'); setTimeout(() => go('#/oggi'), 900); } };
  const toForm = (p) => {
    const d = p.dati || {};
    if (p.tipo === 'tiro') return { route: '#/tiro?from=vocale', f: { area: d.area || '', falesia: d.falesia || '', via: d.via || '', grado: GRADI.includes(d.grado) ? d.grado : '', salita: SALITE.includes(d.salita) ? d.salita : 'Prima con rinvii', tent: +d.tentativi || 1, esito: ESITI.includes(d.esito) ? d.esito : 'Chiuso', umore: UMORE_A.includes(d.umore) ? d.umore : '', pro: d.pro || '', contro: d.contro || '', note: d.note || '', data: d.data || todayISO(), ora: nowHM(), copia: '' } };
    if (p.tipo === 'esecuzione') { const ex = D.ex.find((e) => same(e.nome, d.esercizio)); return { route: '#/esecuzione?from=vocale', f: { exId: ex ? ex.id : '', carico: num(d.carico), serie: num(d.serie), reps: num(d.reps), rec: num(d.recupero_s) ?? 60, tempo: num(d.tempo_serie_s) ?? 60, umore: UMORE_P.includes(d.umore) ? d.umore : 'Bene', note: d.note || '', data: d.data || todayISO(), ora: nowHM(), copia: '' } }; }
    return { route: '#/nota?from=vocale', f: { cat: CATEGORIE.includes(d.categoria) ? d.categoria : 'Pensieri', arg: d.argomento || '', testo: d.testo || '' } };
  };
  const saveProp = async (i, quiet) => {
    const p = props[i], { f } = toForm(p);
    try {
      if (p.tipo === 'tiro') await saveTiro(f); else if (p.tipo === 'esecuzione') await saveEsecuzione(f); else await saveNota({ ...f, orig: 'Vocale' });
      p.saved = true; if (!quiet) { toast('Salvato'); drawProps(); doneCheck(); }
    } catch (e) { p.problema = e.message; if (!quiet) drawProps(); }
  };
  document.getElementById('props').onclick = (e) => {
    const b = e.target.closest('[data-edit],[data-drop],[data-save]'); if (!b) return;
    if (b.dataset.edit) { const t = toForm(props[+b.dataset.edit]); sessionStorage.setItem('prefill', JSON.stringify(t.f)); go(t.route); }
    else if (b.dataset.drop) { props.splice(+b.dataset.drop, 1); drawProps(); }
    else { b.disabled = true; saveProp(+b.dataset.save); }
  };
  document.getElementById('analyze').onclick = async (e) => {
    stop();
    const text = ta.value.trim(); if (!text) return toast('Prima registra o scrivi qualcosa');
    e.target.disabled = true; e.target.textContent = 'Sto analizzando…';
    try { props = settings().apiKey ? await classify(text) : parseLocal(text); if (!props.length) toast('Non ho trovato nulla da salvare'); drawProps(); }
    catch (err) { showErr(err); }
    e.target.disabled = false; e.target.textContent = 'Proponi dove salvarlo';
  };
};

async function classify(text) {
  const { apiKey, model } = settings();
  const areas = {}; D.fa.forEach((f) => { (areas[f.area] = areas[f.area] || []).push(f.nome); });
  const vie = {}; D.vi.forEach((v) => { (vie[v.falesia] = vie[v.falesia] || []).push(v.nome + (v.grado ? ' (' + v.grado + ')' : '')); });
  const ctx = [
    'ESERCIZI DISPONIBILI: ' + D.ex.map((e) => e.nome).join('; '),
    'AREE E FALESIE: ' + Object.entries(areas).map(([a, fs]) => a + ' → ' + fs.join(', ')).join(' | '),
    'VIE PER FALESIA: ' + Object.entries(vie).map(([f, vs]) => f + ': ' + vs.join(', ')).join(' | ')
  ].join('\n');
  const system = `Sei l'assistente del diario di allenamento di Anna. Ricevi la trascrizione di un vocale in italiano e la dividi in una o più voci da salvare. Oggi è ${todayISO()}.
Tipi di voce:
- "tiro": una via scalata. dati = {data, area, falesia, via, grado, salita, tentativi, esito, umore, pro, contro, note}
- "esecuzione": un esercizio in palestra. dati = {data, esercizio, carico, serie, reps, recupero_s, tempo_serie_s, umore, note}
- "nota": qualsiasi altra cosa. dati = {categoria, argomento, testo}
Regole:
- Usa ESATTAMENTE i nomi presenti negli elenchi qui sotto quando corrispondono (anche con errori di trascrizione). Se la falesia è nota, ricava l'area dall'elenco.
- salita: "Prima montato" se dice che l'ha montata/montandola, "Seconda" se da seconda o top rope, altrimenti "Prima con rinvii".
- esito: "Chiuso" o "Non chiuso". tentativi: numero, predefinito 1.
- grado tra: ${GRADI.join(', ')}.
- umore arrampicata tra: ${UMORE_A.join(', ')}; umore palestra tra: ${UMORE_P.join(', ')}. Se non detto, null.
- categoria nota tra: ${CATEGORIE.join(', ')}. "Falesie" per posti dove andare, "Da fare" per attività, "Sogni" per i sogni, "Obiettivi" per obiettivi.
- data in formato AAAA-MM-GG; interpreta "ieri", "sabato scorso" rispetto a oggi; se non detta, oggi.
- Nella nota scrivi il testo in modo pulito ma fedele.
- confidenza: numero 0-1 su quanto sei sicuro del tipo e dei campi.
Rispondi SOLO con JSON valido, senza altro testo: {"items":[{"tipo":"...","confidenza":0.9,"dati":{...}}]}

${ctx}`;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model, max_tokens: 2000, system, messages: [{ role: 'user', content: text }] })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error('Analisi non riuscita: ' + ((j.error && j.error.message) || r.status) + '. Controlla chiave API e modello nelle Impostazioni.');
  const out = (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('').replace(/```json|```/g, '').trim();
  let parsed; try { parsed = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1)); } catch (e) { throw new Error('La risposta dell\'analisi non era leggibile. Riprova.'); }
  return (parsed.items || []).map(checkProp);
}

// ================= IMPOSTAZIONI =================
routes.impostazioni = async (r, first) => {
  $nav.hidden = !D;
  const s = settings();
  $view.innerHTML = `
  ${D ? backBar('#/oggi', 'Impostazioni') : '<h1>Diario<span class="dot">.</span></h1>'}
  ${first ? '<p class="muted" style="font-size:15px">Primo avvio: incolla il link dello script e la chiave segreta che hai ottenuto dal tuo Google Sheet (guida LEGGIMI, passi 2 e 3).</p>' : ''}
  <label class="field"><span class="lbl">Link dello script (finisce con /exec)</span><input class="input" id="url" value="${esc(s.url)}" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off" inputmode="url"></label>
  <label class="field"><span class="lbl">Chiave segreta</span><input class="input" id="secret" type="password" value="${esc(s.secret)}" autocomplete="off"></label>
  <span class="muted" id="status" style="margin-top:-8px">Link e chiave restano salvati solo su questo telefono.</span>
  <div class="actions" style="position:static"><button class="btn" id="test">Prova collegamento</button><button class="btn primary" id="save">Salva</button></div>
  <details class="card" style="padding:12px 14px"><summary style="font-weight:700;cursor:pointer;min-height:32px">Analisi vocale con AI (facoltativa, a pagamento)</summary>
    <p class="muted">Senza chiave il vocale viene analizzato gratis qui sul telefono. Con una chiave Anthropic l'analisi è più flessibile, ma il testo passa dal loro servizio e ha un piccolo costo.</p>
    <label class="field"><span class="lbl">Chiave API Anthropic</span><input class="input" id="key" type="password" value="${esc(s.apiKey)}" placeholder="Lascia vuoto per l'analisi gratuita" autocomplete="off"></label>
    <label class="field" style="margin-top:10px"><span class="lbl">Modello</span><input class="input" id="model" value="${esc(s.model)}" autocomplete="off"></label>
  </details>
  ${D ? '<button class="btn" id="reload" style="flex:none">Ricarica dati dal foglio</button>' : ''}`;
  const val = (id) => str(document.getElementById(id).value);
  const store = () => { LS.set('scriptUrl', val('url')); LS.set('secret', val('secret')); LS.set('apiKey', val('key')); LS.set('model', val('model') || CFG.DEFAULT_MODEL); };
  document.getElementById('test').onclick = async (e) => {
    const st0 = document.getElementById('status'); store(); e.target.disabled = true; st0.textContent = 'Provo il collegamento…';
    try { const j = await call('ping'); st0.textContent = 'Collegato al foglio: ' + j.title; st0.style.color = 'var(--ink)'; }
    catch (err) { st0.textContent = err.message; st0.style.color = 'var(--red-d)'; }
    e.target.disabled = false;
  };
  document.getElementById('save').onclick = () => {
    const changed = val('url') !== s.url || val('secret') !== s.secret;
    store(); toast('Impostazioni salvate'); if (changed) D = null; go('#/oggi');
  };
  const rl = document.getElementById('reload'); if (rl) rl.onclick = () => { D = null; go('#/oggi'); };
};

// ---------- avvio ----------
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
render();
})();
