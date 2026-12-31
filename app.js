import * as pdfjsLib from './lib/pdf.min.mjs';
if (typeof ReadableStream !== 'undefined' && !ReadableStream.prototype[Symbol.asyncIterator]) {
  ReadableStream.prototype[Symbol.asyncIterator] = async function* () {
    const rd = this.getReader();
    try { for (;;) { const { done, value } = await rd.read(); if (done) return; yield value; } } finally { rd.releaseLock(); }
  };
}
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('./lib/pdf.worker.min.mjs', import.meta.url).href;

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const el = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...kids); return e;
};
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }
/* ---------- 아이콘 (SVG, 외부 리소스 없음) ---------- */
const ICONS = {
  panel: 'M4 5h16v14H4z M9 5v14', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  chevL: 'M15 6l-6 6 6 6', chevR: 'M9 6l6 6-6 6', chevD: 'M6 9l6 6 6-6', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 11v6 M12 7.5v.5',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4-4',
  pencil: 'M4 20l1-4L16 5l3 3L8 19z M14 7l3 3',
  more: 'M5 12h.01 M12 12h.01 M19 12h.01',
  hl: '<rect x="7" y="2" width="10" height="10" rx="1.8"/><path d="M8.5 12h7l-1.6 3.8h-3.8z"/><path d="M10.4 16h3.4v1.6l-3.4 1.8z" fill="#f5c400" stroke="#f5c400" stroke-width="1.4"/><path d="M3.5 22h17" stroke="#f5c400" stroke-width="3.2"/>', ul: 'M7 4v7a5 5 0 0 0 10 0V4 M5 21h14',
  st: 'M4 12h16 M8 7c1-2 3-3 5-3 3 0 4 1.5 4 3 M7 17c1 2 3 3 5 3 3 0 5-1.5 5-3.5',
  note: 'M4 5h16v11H10l-4 4v-4H4z', rect: 'M4 6h16v12H4z', ellipse: 'M3 12a9 6 0 1 0 18 0 9 6 0 1 0-18 0',
  arrow: 'M5 19L19 5 M10 5h9v9', line: 'M5 19L19 5', thumbs: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z', bookmark: 'M6 3h12v18l-6-4-6 4z', autobm: 'M5 3h10v18l-5-4-5 4z M18 6v6 M15 9h6', outline: 'M4 6h16 M4 12h10 M4 18h13', library: 'M4 4h4v16H4z M10 4h4v16h-4z M16 5l4 1-3.5 14-4-1z', folder: 'M3 6h6l2 2h10v11H3z', save: 'M12 4v11 M7 11l5 5 5-5 M5 20h14', vScroll: 'M3.5 3h7l4 4v14h-11z M10.5 3v4h4 M19.5 8v8 M17.5 10l2-2 2 2 M17.5 14l2 2 2-2', vH: 'M6.5 3h7l4 4v10h-11z M13.5 3v4h4 M3 20h18 M5.5 18l-2.5 2 2.5 2 M18.5 18l2.5 2-2.5 2', vOne: 'M6.5 3h7l4 4v14h-11z M13.5 3v4h4', vTwo: 'M2 3h6.5l3 3v15H2z M8.5 3v3h3 M12.5 3h6.5l3 3v15h-9.5z M19 3v3h3', undo: 'M9 14L4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3', redo: 'M15 14l5-5-5-5 M20 9H10a6 6 0 0 0 0 12h3', text: 'M5 6V4h14v2 M12 4v16 M9 20h6', eraser: 'M3.5 14.5l8-8.5a1.6 1.6 0 0 1 2.2 0l5.3 5.3a1.6 1.6 0 0 1 0 2.2L12 20H7.6z M8.3 10.2l6.3 6.3 M12 20h8.5',
};
const iconSvg = (n, fill = false) => `<svg class="ic${fill ? ' fill' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n].startsWith('<') ? ICONS[n] : `<path d="${ICONS[n]}"${n === 'more' ? ' stroke-width="3.2"' : ''}/>`}</svg>`;
const initIcons = () => $$('i[data-icon]').forEach(i => { i.innerHTML = iconSvg(i.dataset.icon); });
const fmtSize = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';

/* ---------- IndexedDB (files: PDF blob, meta: 이름·주석·북마크·읽던 위치) ---------- */
const dbp = new Promise((res, rej) => {
  const r = indexedDB.open('pdfreader', 1);
  r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('files', { keyPath: 'id' }); d.createObjectStore('meta', { keyPath: 'id' }); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
async function dbDo(store, mode, fn) {
  const d = await dbp;
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode); const rq = fn(t.objectStore(store));
    t.oncomplete = () => res(rq && rq.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
const dbGet = (s, id) => dbDo(s, 'readonly', o => o.get(id));
const dbPut = (s, v) => dbDo(s, 'readwrite', o => o.put(v));
const dbDel = (s, id) => dbDo(s, 'readwrite', o => o.delete(id));
const dbAll = s => dbDo(s, 'readonly', o => o.getAll());

/* ---------- state ---------- */
const COLORS = ['#ffd400', '#7ee081', '#6cb6ff', '#ff8fb1', '#ff9f43', '#ff3b30'];
const S = {
  doc: null, id: null, meta: null, pages: [], cur: 1, scale: 1.2, fit: 'width', rot: 0, gen: 0,
  tool: null, color: COLORS[0], penW: 2, theme: localStorage.theme || '', edge: localStorage.edge !== '0', view: 'scroll', cover: true, rtl: false, outline: null, texts: [],
  query: '', results: [], resIdx: -1, searchTok: 0, rendered: new Set(), tab: localStorage.tab || 'bms', thumbsDone: false,
};

let saveWarned = false;
const saveMetaNow = async () => { if (S.meta) { try { await dbPut('meta', S.meta); } catch (e) { if (!saveWarned) { saveWarned = true; toast('이 브라우저에서는 주석·북마크를 저장할 수 없습니다 (저장 공간 확인 / 사생활 보호 모드)'); } } } };
const saveMeta = debounce(saveMetaNow, 300);
addEventListener('visibilitychange', () => { if (document.hidden) saveMetaNow(); });
addEventListener('pagehide', saveMetaNow);
addEventListener('unhandledrejection', e => { const r = e.reason; if (r?.name === 'AbortException' || r?.name === 'RenderingCancelledException') return; console.error(r); toast('오류: ' + (r?.message || r)); });

/* ---------- 탭 (여러 문서 동시에 열기) ---------- */
const DOC_KEYS = ['doc', 'id', 'meta', 'pages', 'cur', 'scale', 'fit', 'rot', 'texts', 'outline', 'query', 'results', 'resIdx', 'thumbsDone', 'rendered', 'el', 'view', 'cover', 'rtl', 'hist'];
const freshDocFields = () => ({ doc: null, id: null, meta: null, pages: [], cur: 1, scale: 1.2, fit: 'width', rot: 0, texts: [], outline: null, query: '', results: [], resIdx: -1, thumbsDone: false, rendered: new Set(), el: null, view: 'scroll', cover: true, rtl: false, hist: null });
const tabs = []; let activeTab = null;
const persistTabs = () => { localStorage.openTabs = JSON.stringify({ ids: tabs.map(t => t.id), active: activeTab?.id }); };
function renderTabs() {
  const bar = $('#tabbar'); bar.replaceChildren();
  bar.hidden = tabs.length < 1; document.body.classList.toggle('multi', tabs.length > 1);
  for (const t of tabs) {
    const on = t === activeTab;
    bar.append(el('div', { class: 'dtab' + (on ? ' on' : ''), role: 'tab', 'aria-selected': on, 'data-i': tabs.indexOf(t) },
      el('button', { class: 'dl', title: t.name, text: t.name, onclick: () => activateTab(t), onauxclick: e => { if (e.button === 1) { e.preventDefault(); closeTab(t); } } }),
      el('button', { class: 'dx', 'aria-label': t.name + ' 탭 닫기', text: '✕', onclick: () => closeTab(t) })));
  }
  bar.append(el('button', { class: 'dnew', 'aria-label': '문서 추가로 열기', title: 'PDF 열기 (Ctrl+O)', text: '＋', onclick: () => $('#fileIn').click() }));
  $('.dtab.on', bar)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function stashActive() {
  const t = activeTab; if (!t) return;
  saveMetaNow();
  for (const k of DOC_KEYS) t[k] = S[k];
  t.scrollTop = viewer().scrollTop;
  t.searchNodes = [...$('#p-search').childNodes];
  for (const p of S.pages) { p.task?.cancel?.(); p.task = null; p.rendering = false; releaseDom(p); }
  S.rendered.clear(); S.gen++; S.searchTok++;
  t.el.classList.add('off'); closePop(); hideSelBar(); releaseTool(); // 다른 탭에서 돌아왔을 때 도구가 켜져 있지 않게
}
function loadTab(t) {
  activeTab = t;
  for (const k of DOC_KEYS) S[k] = t[k];
  t.el.classList.remove('off');
  document.body.classList.add('hasdoc');
  $('#docTitle').textContent = t.name; document.title = t.name + ' – PDF 리더'; $('#pageTot').textContent = '/ ' + S.pages.length;
  fitIfNeeded(); layout();
  viewer().scrollTop = t.scrollTop || 0; updateVisible();
  $('#pageIn').value = S.cur; fitPageIn();
  $('#p-search').replaceChildren(...(t.searchNodes || []));
  if (!t.searchNodes?.length) $('#p-search').append(el('div', { class: 'hint', text: '검색어를 입력하세요.' }));
  for (const p of S.pages) p.div.classList.remove('flash');
  renderOutline(); buildThumbs(); renderBms(); renderAnnList(); updateBmBtn(); updateOutlineActive(); updateZoomUi(); updateUndoUi();
  if (S.tab === 'lib') renderLib();
  renderTabs(); persistTabs();
}
function activateTab(t) { if (t === activeTab) return; if (t.lazy) { loadLazyTab(t); return; } stashActive(); loadTab(t); viewer().focus(); }
async function loadLazyTab(t) { // 앱을 열 때 복원한 탭은 이름만 보여 두고, 처음 열 때(눌렀을 때) 문서를 읽는다
  if (t.loading) return; t.loading = true;
  try {
    const [meta, rec] = await Promise.all([dbGet('meta', t.id), dbGet('files', t.id)]);
    if (!tabs.includes(t)) return;
    if (!meta || !rec) { tabs.splice(tabs.indexOf(t), 1); renderTabs(); persistTabs(); toast('보관된 파일을 찾을 수 없습니다'); return; }
    await openDoc(t.id, rec.blob, meta, t);
  } finally { t.loading = false; }
}
function closeTab(t) {
  const i = tabs.indexOf(t), wasActive = t === activeTab;
  const doc = wasActive ? S.doc : t.doc, pages = (wasActive ? S.pages : t.pages) || [], meta = wasActive ? S.meta : t.meta;
  if (meta) dbPut('meta', meta).catch(() => { });
  for (const p of pages) p.task?.cancel?.();
  doc?.destroy?.(); t.el?.remove(); tabs.splice(i, 1);
  if (wasActive) {
    S.gen++; S.searchTok++; activeTab = null; Object.assign(S, freshDocFields()); closePop(); hideSelBar(); releaseTool(); updateUndoUi();
    const next = tabs[i] || tabs[i - 1];
    if (next && !next.lazy) loadTab(next); else { showEmpty(); if (next) loadLazyTab(next); } // 다음 탭이 아직 안 연 탭이면 그 문서를 읽어서 연다
  }
  renderTabs(); persistTabs();
}
function showEmpty() {
  document.body.classList.remove('hasdoc'); $('#docTitle').textContent = ''; document.title = 'PDF 리더'; $('#pageTot').textContent = '/ 0'; $('#pageIn').value = 1;
  for (const id of ['thumbs', 'outline', 'search']) $('#p-' + id).replaceChildren();
  renderBms(); renderAnnList(); renderOutline(); updateBmBtn();
  if (S.tab === 'lib') renderLib();
}

/* 문서 탭: 길게 누른 뒤 끌면 순서 이동 */
let tabDrag = null;
const tabbar = $('#tabbar');
const endTabDrag = () => { const d = tabDrag; tabDrag = null; if (!d) return; clearTimeout(d.timer); if (d.on) { document.body.classList.remove('tabdrag'); renderTabs(); persistTabs(); } };
tabbar.addEventListener('pointerdown', e => {
  const tab = e.target.closest('.dtab'); if (!tab || e.button > 0 || e.target.closest('.dx')) return;
  const d = tabDrag = { id: e.pointerId, t: tabs[+tab.dataset.i], x: e.clientX, y: e.clientY, on: false };
  d.timer = setTimeout(() => {
    if (tabDrag !== d) return; d.on = true; navigator.vibrate?.(12);
    try { tabbar.setPointerCapture(d.id); } catch { }
    document.body.classList.add('tabdrag'); $(`.dtab[data-i="${tabs.indexOf(d.t)}"]`)?.classList.add('dragging');
  }, 450);
});
tabbar.addEventListener('pointermove', e => {
  const d = tabDrag; if (!d || e.pointerId !== d.id) return;
  if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) { clearTimeout(d.timer); tabDrag = null; } return; }
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.dtab'); if (!over) return;
  const j = +over.dataset.i, i = tabs.indexOf(d.t); if (j === i || i < 0) return;
  tabs.splice(i, 1); tabs.splice(j, 0, d.t); renderTabs(); $(`.dtab[data-i="${j}"]`)?.classList.add('dragging');
});
tabbar.addEventListener('pointerup', endTabDrag); tabbar.addEventListener('pointercancel', endTabDrag);
tabbar.addEventListener('touchmove', e => { if (tabDrag?.on && e.cancelable) e.preventDefault(); }, { passive: false });
tabbar.addEventListener('contextmenu', e => { if (e.target.closest('.dtab')) e.preventDefault(); });

/* ---------- opening documents ---------- */
async function openFile(file) {
  if (!file) return;
  if (!/pdf$/i.test(file.name) && file.type !== 'application/pdf') { toast('PDF 파일만 열 수 있습니다'); return; }
  const id = `${file.name}|${file.size}|${file.lastModified}`;
  const ex = tabs.find(t => t.id === id); if (ex) { activateTab(ex); toast('이미 열려 있는 문서입니다'); return; }
  let meta = await dbGet('meta', id);
  if (!meta) {
    meta = { id, name: file.name, size: file.size, opened: Date.now(), lastPage: 1, fit: 'width', scale: 1.2, rot: 0, annots: [], bms: [] };
    try { await dbPut('files', { id, blob: file }); } catch (e) { console.warn(e); toast('이 문서는 보관함에 저장하지 못했습니다. 이번에만 열립니다.'); }
  }
  await openDoc(id, file, meta);
}
async function openFromLibrary(id) {
  const ex = tabs.find(t => t.id === id); if (ex) { activateTab(ex); return; }
  const [meta, rec] = await Promise.all([dbGet('meta', id), dbGet('files', id)]);
  if (!meta || !rec) { toast('보관된 파일을 찾을 수 없습니다'); return; }
  await openDoc(id, rec.blob, meta);
}
async function openDoc(id, blob, meta, slot) {
  await saveMetaNow();
  const buf = new Uint8Array(await blob.arrayBuffer());
  toast('여는 중…');
  const task = pdfjsLib.getDocument({ data: buf });
  task.onPassword = (update, reason) => {
    const pw = prompt(reason === 2 ? '암호가 틀렸습니다. 다시 입력하세요' : '암호가 필요한 문서입니다');
    if (pw == null) task.destroy(); else update(pw);
  };
  let doc;
  try { doc = await task.promise; } catch (e) { toast('PDF를 열 수 없습니다: ' + (e.message || e)); return; }
  if (slot && !tabs.includes(slot)) { doc.destroy(); return; } // 여는 동안 탭을 닫은 경우
  stashActive();
  const docEl = el('div', { class: 'doc' }); $('#pages').append(docEl);
  const tab = slot || { id }; Object.assign(tab, { meta, name: meta.name, el: docEl, lazy: false }); if (!slot) tabs.push(tab); activeTab = tab;
  Object.assign(S, freshDocFields(), { doc, id, meta, el: docEl });
  histInit();
  S.searchTok++; $('#p-search').replaceChildren();
  S.view = meta.view || 'scroll'; S.cover = meta.cover !== false; S.rtl = !!meta.rtl;
  meta.opened = Date.now(); S.scale = meta.scale || 1.2; S.fit = meta.fit === undefined ? 'width' : meta.fit; S.rot = meta.rot || 0;
  const n = doc.numPages;
  const objs = [];
  for (let i = 0; i < n; i += 100) objs.push(...await Promise.all(Array.from({ length: Math.min(100, n - i) }, (_, k) => doc.getPage(i + k + 1))));
  const pagesEl = docEl;
  S.pages = objs.map((obj, i) => {
    const div = el('div', { class: 'page', 'data-n': i + 1 });
    const cv = el('div', { class: 'cv' }), text = el('div', { class: 'textLayer' });
    const below = sv('svg', { class: 'ann below' }), top = sv('svg', { class: 'ann top' }), lnk = el('div', { class: 'lnkLayer' });
    div.append(cv, below, text, top, lnk, el('div', { class: 'bmflag' }));
    pagesEl.append(div);
    return { num: i + 1, obj, div, cv, text, below, top, lnk, vp: null, rendered: false, rendering: false, gen: -1, task: null };
  });
  document.body.classList.add('hasdoc');
  $('#docTitle').textContent = meta.name; document.title = meta.name + ' – PDF 리더';
  $('#pageTot').textContent = '/ ' + n;
  await saveMetaNow();
  if (navigator.storage?.persist) navigator.storage.persist();
  fitIfNeeded(); layout();
  $('#viewer').scrollTop = 0;
  gotoPage(clamp(meta.lastPage || 1, 1, n), null, true);
  buildThumbs(); loadOutline(); renderBms(); renderAnnList(); renderLib(); updateBmBtn(); renderTabs(); persistTabs();
  if (S.tab === 'outline' && !S.outline?.length) setTab('bms', false);
  $('#viewer').focus();
}

/* ---------- layout & rendering ---------- */
function baseSize(p) { const v = p.obj.getViewport({ scale: 1, rotation: (p.obj.rotate + S.rot) % 360 }); return v; }
function fitIfNeeded() {
  if (!S.pages.length || !S.fit) return;
  S.scale = fitScale(S.fit);
}
function fitScale(mode) {
  const v = $('#viewer');
  const bs = (S.view === 'scroll' || S.view === 'hscroll' ? [S.pages[0]] : S.view === 'grid2' ? S.pages.slice(0, 2) : groupOf(S.cur).map(n => S.pages[n - 1])).map(baseSize);
  const sumW = bs.reduce((s, b) => s + b.width, 0), maxH = Math.max(...bs.map(b => b.height));
  const w = (v.clientWidth - 28) / sumW, h = (v.clientHeight - 28) / maxH;
  return clamp(S.view === 'hscroll' ? h : mode === 'width' ? w : Math.min(w, h), 0.25, 5);
}
// 고정 배율(S.scale)이 기준이다. 폭 맞춤 기준 약간 확대한 상태(LOCK_X배까지)는 좌우로 움직이지 않게 가운데에 두고(가장자리 여백이 잘림),
// 그 폭을 넘는 쪽(가로 쪽 등)만 그 폭으로 줄인다. 연속 스크롤·한 쪽 보기에만 적용, 그보다 더 확대하면 줄이지 않고 좌우로 움직일 수 있다
const LOCK_X = 1.15;
function shrinkCtx() {
  if (S.view !== 'scroll' && S.view !== 'single' || S.fit === 'page') return null;
  const cap = Math.max(100, $('#viewer').clientWidth - 28) * (S.fit === 'width' ? 1 : LOCK_X), ws = S.pages.map(p => baseSize(p).width);
  const minW = ws.reduce((m, w) => Math.min(m, w), Infinity);
  return S.scale <= cap / minW + 0.001 ? { cap, ws } : null;
}
function layout(keep = false) {
  S.gen++; const sh = shrinkCtx();
  for (const p of S.pages) {
    p.task?.cancel?.(); p.task = null; p.rendering = false;
    p.vp = p.obj.getViewport({ scale: sh ? Math.min(S.scale, sh.cap / sh.ws[p.num - 1]) : S.scale, rotation: (p.obj.rotate + S.rot) % 360 });
    p.div.style.width = p.vp.width + 'px'; p.div.style.height = p.vp.height + 'px';
    p.div.style.setProperty('--scale-factor', p.vp.scale); p.div.style.setProperty('--total-scale-factor', p.vp.scale);
    releaseDom(p, keep && S.rendered.has(p.num - 1));
  }
  if (keep) setTimeout(() => { for (const p of S.pages) if (!S.rendered.has(p.num - 1)) p.cv.replaceChildren(); }, 1500);
  S.rendered.clear(); applyView(); updateFlags(); updateZoomUi(); updateVisible(); updateNoX();
}
// 문서가 화면 너비 안에 들어오면 좌우로 움직이지 않게 한다(가로 스크롤 보기는 제외)
function updateNoX() {
  const v = $('#viewer'); if (!v) return;
  const maxW = S.pages.reduce((m, p) => Math.max(m, p.vp?.width || 0), 0), paged1 = S.view === 'scroll' || S.view === 'single';
  const nox = S.view !== 'hscroll' && (v.scrollWidth <= v.clientWidth + 2 || paged1 && S.fit !== 'page' && maxW <= (v.clientWidth - 28) * LOCK_X + 2);
  v.classList.toggle('nox', nox);
  if (nox && v.scrollLeft) v.scrollLeft = 0; // 가운데 정렬은 CSS(#viewer.nox #pages)가 하므로 스크롤 위치를 계속 고칠 필요 없음(고치면 스크롤이 떨림)
}
{ const ro = new ResizeObserver(updateNoX); ro.observe($('#pages')); ro.observe($('#viewer')); }
function releaseDom(p, keepCv = false) {
  if (!keepCv) p.cv.replaceChildren(); p.text.replaceChildren(); p.lnk?.replaceChildren(); p.below.replaceChildren(); p.top.replaceChildren(); p.rendered = false;
}
function updateVisible() {
  if (!S.pages.length) return;
  const v = $('#viewer');
  let want = new Set();
  if (isPaged()) want = new Set(groupOf(S.cur).map(n => n - 1));
  else {
    const hs = S.view === 'hscroll', top = (hs ? v.scrollLeft : v.scrollTop) - 1400, bot = (hs ? v.scrollLeft + v.clientWidth : v.scrollTop + v.clientHeight) + 1400;
    for (let i = findPageAt(top); i < S.pages.length; i++) {
      const d = S.pages[i].div, o = hs ? d.offsetLeft : d.offsetTop; if (o > bot) break;
      if (o + (hs ? d.offsetWidth : d.offsetHeight) >= top) want.add(i);
    }
  }
  for (const i of [...S.rendered]) if (!want.has(i)) { const p = S.pages[i]; p.task?.cancel?.(); p.task = null; p.rendering = false; releaseDom(p); S.rendered.delete(i); }
  // 현재 보이는 쪽부터 렌더링
  [...want].sort((a, b) => Math.abs(a - S.cur + 1) - Math.abs(b - S.cur + 1)).forEach(i => renderPage(S.pages[i]));
}
function findPageAt(y) { // 마지막으로 offsetTop <= y 인 쪽 (이진 탐색)
  let lo = 0, hi = S.pages.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if ((S.view === 'hscroll' ? S.pages[mid].div.offsetLeft : S.pages[mid].div.offsetTop) <= y) lo = mid; else hi = mid - 1; }
  return lo;
}
async function renderPage(p) {
  if (p.rendered || p.rendering) return;
  p.rendering = true; const gen = S.gen; p.gen = gen; S.rendered.add(p.num - 1);
  const vp = p.vp, dpr = Math.min(devicePixelRatio || 1, 2);
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(vp.width * dpr); canvas.height = Math.floor(vp.height * dpr);
  const ctx = canvas.getContext('2d', { alpha: false });
  p.task = p.obj.render({ canvas, canvasContext: ctx, viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null, background: '#fff' });
  try { await p.task.promise; } catch (e) { if (e?.name !== 'RenderingCancelledException') console.error(e); if (p.gen === gen) p.rendering = false; return; }
  if (gen !== S.gen || !S.rendered.has(p.num - 1)) return;
  p.cv.replaceChildren(canvas);
  p.rendered = true; p.rendering = false; p.task = null;
  drawAnn(p); renderLinks(p, gen);
  try {
    const tl = new pdfjsLib.TextLayer({ textContentSource: p.obj.streamTextContent(), container: p.text, viewport: vp });
    await tl.render();
    if (gen === S.gen) markHits(p);
  } catch (e) { if (e?.name !== 'AbortException') console.warn(e); }
}

// 문서 안 링크(목차·참조 등 내부 이동)만 활성화. 외부 주소 링크는 열지 않는다
async function renderLinks(p, gen) {
  let list; try { list = await p.obj.getAnnotations({ intent: 'display' }); } catch { return; }
  if (gen !== S.gen || !p.rendered) return;
  p.lnk.replaceChildren();
  for (const a of list) {
    if (a.subtype !== 'Link' || a.url || (a.dest == null && !a.action)) continue;
    const b = rectVp(p.vp, a.rect);
    let down = null;
    p.lnk.append(el('a', { class: 'lnk', href: '#', 'aria-label': '문서 안 링크', style: `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`, onpointerdown: ev => { down = [ev.clientX, ev.clientY]; }, onclick: async ev => {
      ev.preventDefault(); ev.stopPropagation();
      if (down && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) > 8) return; // 끌기는 이동하지 않음
      const act = { FirstPage: 1, LastPage: S.pages.length, NextPage: S.cur + 1, PrevPage: S.cur - 1 }[a.action];
      if (act) { gotoPage(act); return; }
      const d = await destInfo(a.dest); if (d) gotoPage(d.idx + 1, d.y);
    } }));
  }
}

/* ---------- navigation / zoom ---------- */
const viewer = () => $('#viewer');
function gotoPage(n, yPdf = null, instant = false, toTop = false) {
  const p = S.pages[clamp(n, 1, S.pages.length) - 1]; if (!p) return;
  const paged = isPaged(), keep = paged && !!S.turnDir && yPdf == null; // 쪽 넘김이면 스크롤 위치(정렬)도 유지
  if (paged) {
    const dir = S.turnDir; S.turnDir = 0; S.cur = p.num;
    if (S.fit && !dir) { const old = S.scale; fitIfNeeded(); if (Math.abs(old - S.scale) > 0.001) layout(); } // 쪽 넘김(dir)은 확대 비율을 그대로 둔다
    applyView();
  }
  let off = 0;
  if (yPdf != null) off = Math.max(0, p.vp.convertToViewportPoint(0, yPdf)[1] - 16);
  // 문서 끝·쪽 아래쪽도 화면 상단까지 올릴 수 있게 여유 공간(다른 이동 때 해제)
  S.el.style.paddingBottom = toTop || (off && (paged || S.view === 'hscroll')) ? viewer().clientHeight + 'px' : '';
  if (S.view === 'hscroll') { viewer().scrollLeft = p.div.offsetLeft - 8; viewer().scrollTop = off; }
  else if (!keep) { viewer().scrollTop = paged && yPdf == null ? 0 : p.div.offsetTop - 8 + off; if (paged) viewer().scrollLeft = 0; }
  updateVisible(); setCur(p.num, true);
}
function setCur(n, force = false) {
  if (!force && n === S.cur && $('#pageIn').value == n) return;
  S.cur = n; $('#pageIn').value = n; fitPageIn();
  $('#prog i').style.width = (S.pages.length ? n / S.pages.length * 100 : 0) + '%';
  $$('.thumb.act').forEach(t => t.classList.remove('act'));
  const t = $(`.thumb[data-n="${n}"]`); if (t) { t.classList.add('act'); if (S.tab === 'thumbs') t.scrollIntoView({ block: 'nearest' }); }
  updateOutlineActive(); updateBmBtn();
  if (S.meta) { S.meta.lastPage = n; saveMeta(); }
}
let scrollRaf = 0;
viewer().addEventListener('scroll', () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0; if (!S.pages.length) return;
    if (isPaged()) { hideSelBar(); return; }
    const v = viewer(); let n = findPageAt(S.view === 'hscroll' ? v.scrollLeft + v.clientWidth * 0.3 : v.scrollTop + v.clientHeight * 0.3) + 1;
    if (S.view === 'grid2') { n = v.scrollTop + v.clientHeight >= v.scrollHeight - 2 ? S.pages.length : n; n -= (n - 1) % 2; }
    setCur(n); updateVisible(); showPill();
    hideSelBar();
  });
}, { passive: true });
function setScale(ns, fit = null) {
  if (!S.pages.length) return;
  const v = viewer(), p = S.pages[S.cur - 1];
  const hs = S.view === 'hscroll', frac = hs ? (v.scrollLeft - p.div.offsetLeft) / p.div.offsetWidth : (v.scrollTop - p.div.offsetTop) / p.div.offsetHeight;
  S.fit = fit; S.scale = clamp(ns, 0.25, 5);
  if (fit) fitIfNeeded();
  layout(true);
  if (hs) v.scrollLeft = p.div.offsetLeft + frac * p.div.offsetWidth; else v.scrollTop = p.div.offsetTop + frac * p.div.offsetHeight; updateVisible();
  S.meta.scale = S.scale; S.meta.fit = S.fit; saveMeta();
}
const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
function updateZoomUi() {
  const sel = $('#zoomSel');
  if (!sel.options.length) {
    sel.append(new Option('폭 맞춤', 'width'), new Option('쪽 맞춤', 'page'));
    ZOOMS.forEach(z => sel.append(new Option(Math.round(z * 100) + '%', z)));
    sel.append(new Option('', 'custom'));
  }
  const custom = sel.options[sel.options.length - 1];
  if (S.fit) sel.value = S.fit;
  else { const m = ZOOMS.find(z => Math.abs(z - S.scale) < 0.005); if (m) sel.value = m; else { custom.textContent = Math.round(S.scale * 100) + '%'; sel.value = 'custom'; } }
}
function zoomStep(dir) {
  const cur = S.scale; let ns;
  if (dir > 0) ns = ZOOMS.find(z => z > cur + 0.01) || 5; else ns = [...ZOOMS].reverse().find(z => z < cur - 0.01) || 0.25;
  setScale(ns, null);
}
$('#zoomSel').addEventListener('change', e => { const v = e.target.value; if (v === 'width' || v === 'page') setScale(S.scale, v); else if (v !== 'custom') setScale(+v, null); });
$('#btnZoomIn').onclick = () => zoomStep(1); $('#btnZoomOut').onclick = () => zoomStep(-1);
$('#btnRot').onclick = () => { if (!S.doc) return; S.rot = (S.rot + 90) % 360; S.meta.rot = S.rot; if (S.fit) setScale(S.scale, S.fit); else { const v = viewer(), p = S.pages[S.cur - 1]; const f = (v.scrollTop - p.div.offsetTop) / p.div.offsetHeight; layout(); v.scrollTop = p.div.offsetTop + f * p.div.offsetHeight; } saveMeta(); };
const THEMES = ['', 'sepia', 'night'], THEME_LABEL = { '': '기본', sepia: '세피아', night: '야간' };
function applyTheme() {
  document.body.classList.toggle('sepia', S.theme === 'sepia'); document.body.classList.toggle('night', S.theme === 'night');
  if ($('#vmenu') && !$('#vmenu').hidden) buildVMenu();
}
$('#btnNight').onclick = () => { S.theme = THEMES[(THEMES.indexOf(S.theme) + 1) % THEMES.length]; localStorage.theme = S.theme; applyTheme(); toast('화면 테마: ' + THEME_LABEL[S.theme]); };
applyTheme();
viewer().addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); if (!S.doc) return; setScale(S.scale * (e.deltaY < 0 ? 1.1 : 1 / 1.1), null); } }, { passive: false });
addEventListener('resize', debounce(() => { if (S.doc && S.fit) { setScale(S.scale, S.fit); } }, 150));
$('#btnPrev').onclick = () => turn(-1); $('#btnNext').onclick = () => turn(1);
$('#pageIn').addEventListener('keydown', e => { if (e.key === 'Enter') { const n = parseInt(e.target.value, 10); if (n) gotoPage(n); else e.target.value = S.cur; viewer().focus(); } });
$('#pageIn').addEventListener('focus', e => e.target.select());
// 쪽 번호 칸 폭을 숫자 길이에 맞춰 '3 / 120' 전체가 상자 가운데 오게
function fitPageIn() { const i = $('#pageIn'); i.style.width = Math.max(1, String(i.value).length) + 0.6 + 'ch'; }
$('#pageIn').addEventListener('input', fitPageIn);

/* ---------- annotations: draw ---------- */
const TYPE_LABEL = { hl: '형광펜', ul: '밑줄', st: '취소선', note: '메모', ink: '펜', rect: '사각형', ellipse: '원', arrow: '화살표', line: '직선', text: '텍스트' };
const TEXT_TOOLS = ['hl', 'ul', 'st'], SHAPES = ['rect', 'ellipse', 'arrow', 'line'], DRAW = ['ink', ...SHAPES], NOTEXT = DRAW;
const SHAPE_TAG = { rect: 'rect', ellipse: 'ellipse', arrow: 'path', line: 'path' };
// 도구별 투명도 (형광펜 기본 45%, 나머지 100%). 주석마다 a.alpha 로 저장
const OP_DEF = { hl: .45, ul: 1, st: 1, ink: 1, rect: 1, ellipse: 1, arrow: 1, line: 1, text: 1 };
try { S.opac = { ...OP_DEF, ...JSON.parse(localStorage.opac || '{}') }; } catch { S.opac = { ...OP_DEF }; }
const alphaOf = a => a.alpha ?? (a.type === 'hl' ? .45 : 1);
// 텍스트 주석 크기(PDF 단위): 한글·한자 등은 글자 폭 1, 그 밖은 0.55로 어림
const textBox = a => { const ls = a.text.split('\n'); return { w: Math.max(1, ...ls.map(l => [...l].reduce((s, c) => s + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.55), 0))) * a.size, h: ls.length * a.size * 1.25 }; };
function shapeAttrs(kind, A, B, sw) {
  if (kind === 'rect') return { x: Math.min(A[0], B[0]), y: Math.min(A[1], B[1]), width: Math.abs(B[0] - A[0]), height: Math.abs(B[1] - A[1]) };
  if (kind === 'ellipse') return { cx: (A[0] + B[0]) / 2, cy: (A[1] + B[1]) / 2, rx: Math.abs(B[0] - A[0]) / 2, ry: Math.abs(B[1] - A[1]) / 2 };
  if (kind === 'line') return { d: `M${A[0].toFixed(1)} ${A[1].toFixed(1)} L${B[0].toFixed(1)} ${B[1].toFixed(1)}` };
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]), hl = Math.max(12, sw * 4.5), f = t => [B[0] - hl * Math.cos(ang + t), B[1] - hl * Math.sin(ang + t)];
  const h1 = f(0.45), h2 = f(-0.45);
  return { d: `M${A[0].toFixed(1)} ${A[1].toFixed(1)} L${B[0].toFixed(1)} ${B[1].toFixed(1)} M${h1[0].toFixed(1)} ${h1[1].toFixed(1)} L${B[0].toFixed(1)} ${B[1].toFixed(1)} L${h2[0].toFixed(1)} ${h2[1].toFixed(1)}` };
}
function shapeDist(kind, A, B, x, y) {
  if (kind === 'arrow' || kind === 'line') return distSeg(x, y, A, B);
  const x0 = Math.min(A[0], B[0]), x1 = Math.max(A[0], B[0]), y0 = Math.min(A[1], B[1]), y1 = Math.max(A[1], B[1]);
  if (kind === 'rect') { const dx = Math.max(x0 - x, 0, x - x1), dy = Math.max(y0 - y, 0, y - y1); return dx || dy ? Math.hypot(dx, dy) : Math.min(x - x0, x1 - x, y - y0, y1 - y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = Math.max(1, (x1 - x0) / 2), ry = Math.max(1, (y1 - y0) / 2);
  return Math.abs(Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);
}
function rectVp(vp, r) { const [a, b, c, d] = vp.convertToViewportRectangle(r); return { x: Math.min(a, c), y: Math.min(b, d), w: Math.abs(c - a), h: Math.abs(d - b) }; }
function drawAnn(p) {
  if (txtSel?.p === p) clearTxtSel(); // 다시 그리면 선택 테두리 위치가 어긋나므로 해제
  const vp = p.vp;
  for (const s of [p.below, p.top]) { s.replaceChildren(); s.setAttribute('viewBox', `0 0 ${vp.width} ${vp.height}`); }
  for (const a of S.meta.annots) {
    if (a.page !== p.num) continue;
    if (a.type === 'hl' || a.type === 'ul' || a.type === 'st') {
      for (const r of a.rects) {
        const b = rectVp(vp, r);
        if (a.type === 'hl') p.below.append(sv('rect', { class: 'hl', x: b.x, y: b.y, width: b.w, height: b.h, fill: a.color, 'fill-opacity': alphaOf(a), 'data-id': a.id }));
        else { const y = a.type === 'ul' ? b.y + b.h - 1 : b.y + b.h * 0.55; p.below.append(sv('line', { x1: b.x, x2: b.x + b.w, y1: y, y2: y, stroke: a.color, 'stroke-opacity': alphaOf(a), 'stroke-width': Math.max(1.5, 1.4 * vp.scale), 'data-id': a.id })); }
      }
      if (a.text) {
        const b = rectVp(vp, a.rects[0]);
        const g = sv('g', { class: 'cmt', 'data-id': a.id, transform: `translate(${Math.min(b.x + b.w, vp.width - 20)},${Math.max(0, b.y - 10)})` });
        g.append(sv('circle', { cx: 8, cy: 8, r: 8, fill: a.color, stroke: '#0006' }), sv('path', { d: 'M4 6h8M4 10h5', stroke: '#000a', 'stroke-width': 1.4, fill: 'none' }));
        const t = sv('title'); t.textContent = a.text; g.append(t); p.top.append(g);
      }
    } else if (SHAPES.includes(a.type)) {
      const A = vp.convertToViewportPoint(a.p1[0], a.p1[1]), B = vp.convertToViewportPoint(a.p2[0], a.p2[1]), sw = a.width * vp.scale;
      p.top.append(sv(SHAPE_TAG[a.type], { class: 'ink', 'data-id': a.id, fill: 'none', stroke: a.color, 'stroke-opacity': alphaOf(a), 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...shapeAttrs(a.type, A, B, sw) }));
    } else if (a.type === 'ink') {
      const d = smoothD(a.pts.map(pt => vp.convertToViewportPoint(pt[0], pt[1])));
      p.top.append(sv('path', { class: 'ink', d, fill: 'none', stroke: a.color, 'stroke-opacity': alphaOf(a), 'stroke-width': a.width * vp.scale, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-id': a.id }));
    } else if (a.type === 'note') {
      const [x, y] = vp.convertToViewportPoint(a.pt[0], a.pt[1]);
      const g = sv('g', { class: 'note', 'data-id': a.id, transform: `translate(${x},${y})` });
      g.append(sv('path', { d: 'M0 0h20v14l-6 6H0z', fill: a.color, stroke: '#0008', 'stroke-width': 1 }), sv('path', { d: 'M4 6h12M4 11h8', stroke: '#000a', 'stroke-width': 1.4, fill: 'none' }));
      const t = sv('title'); t.textContent = a.text || '메모'; g.append(t); p.top.append(g);
    } else if (a.type === 'text') {
      const [x, y] = vp.convertToViewportPoint(a.pt[0], a.pt[1]), fs = a.size * vp.scale;
      const t = sv('text', { class: 'ftxt', 'data-id': a.id, x, y, 'font-size': fs, 'font-weight': a.bold ? 700 : 400, fill: a.color, 'fill-opacity': alphaOf(a) });
      a.text.split('\n').forEach((ln, i) => { const s = sv('tspan', { x, dy: i ? fs * 1.25 : fs }); s.textContent = ln || ' '; t.append(s); });
      p.top.append(t);
      if (a.bg) { const bb = t.getBBox(), pd = fs * 0.2; p.top.insertBefore(sv('rect', { class: 'ftxtbg', x: bb.x - pd, y: bb.y - pd, width: bb.width + pd * 2, height: bb.height + pd * 2, rx: 2, fill: a.bg }), t); }
    }
  }
}
function redrawPage(num) { const p = S.pages[num - 1]; if (p?.rendered) drawAnn(p); }
function annsChanged(pages) { for (const n of new Set(pages)) redrawPage(n); saveMeta(); renderAnnList(); commit(); }

/* ---------- annotations: create from text selection ---------- */
function selectionInfo() {
  const sel = getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const r = sel.getRangeAt(0), n = r.commonAncestorContainer, e = n.nodeType === 1 ? n : n.parentElement;
  if (!e || !e.closest('#pages')) return null;
  return { sel, r };
}
// 한 줄에 속한 조각들을 하나의 반듯한 띠로 합친다(높이·위아래 맞춤, 줄 겹침 제거)
function tidyLines(rs) {
  const med = a => { const t = [...a].sort((x, y) => x - y); return t[t.length >> 1]; };
  const lines = [];
  for (const r of [...rs].sort((a, b) => (a.t + a.b) - (b.t + b.b) || a.l - b.l)) {
    const c = (r.t + r.b) / 2, h = r.b - r.t, ln = lines.find(L => Math.abs(L.c - c) < Math.min(L.h, h) * 0.5);
    if (ln) { ln.items.push(r); ln.c = ln.items.reduce((s, x) => s + (x.t + x.b) / 2, 0) / ln.items.length; ln.h = Math.min(ln.h, h); } else lines.push({ c, h, items: [r] });
  }
  const out = [];
  for (const L of lines) {
    const t = med(L.items.map(x => x.t)), b = med(L.items.map(x => x.b)); let cur = null;
    for (const it of L.items.sort((x, y) => x.l - y.l)) {
      if (cur && it.l - cur.r <= (b - t) * 1.2) cur.r = Math.max(cur.r, it.r); else { cur = { l: it.l, r: it.r, t, b }; out.push(cur); }
    }
  }
  out.sort((a, b) => a.t - b.t || a.l - b.l);
  for (let i = 1; i < out.length; i++) { const p = out[i - 1], q = out[i]; if (q.l < p.r && p.l < q.r && q.t < p.b) { const m = (q.t + p.b) / 2; p.b = m; q.t = m; } }
  return out;
}
function collectSelection() {
  const info = selectionInfo(); if (!info) return null;
  const { sel, r } = info, out = [];
  for (const i of S.rendered) {
    const p = S.pages[i]; if (!p?.rendered) continue;
    const pr = p.div.getBoundingClientRect(), raw = [];
    for (const span of $$('span:not(.markedContent)', p.text)) {
      for (const tn of [...span.childNodes].map(n => n.nodeType === 3 ? n : n.firstChild)) { if (!tn || tn.nodeType !== 3) continue; // 검색 표시(mark)로 나뉜 글자도 포함
      // 끌어서 고른 글자 범위와 실제로 겹치는 글자만(경계가 요소 기준이어도 정확히 자른다)
      let s = 0, e = tn.length;
      if (r.comparePoint(tn, e) < 0 || r.comparePoint(tn, 0) > 0) continue;
      if (tn === r.startContainer) s = r.startOffset;
      if (tn === r.endContainer) e = r.endOffset;
      while (s < e && /\s/.test(tn.data[s])) s++; while (e > s && /\s/.test(tn.data[e - 1])) e--; // 앞뒤 공백은 칠하지 않음
      // 글자 위치 오차로 단어의 첫·끝 글자 한 개가 빠지는 것을 막는다: 경계가 단어 안쪽 한 글자 이내면 단어 끝까지 포함
      if (tn === r.startContainer) { let w = s; while (w > 0 && /\S/.test(tn.data[w - 1])) w--; if (s - w <= 1) s = w; }
      if (tn === r.endContainer) { let w = e; while (w < tn.length && /\S/.test(tn.data[w])) w++; if (w - e <= 1) e = w; }
      if (e <= s || !tn.data.slice(s, e).trim()) continue;
      const rg = document.createRange(); rg.setStart(tn, s); rg.setEnd(tn, e);
      const b = rg.getBoundingClientRect(); if (b.width < 1 || b.height < 1) continue;
      raw.push({ l: b.left - pr.left, t: b.top - pr.top, r: b.right - pr.left, b: b.bottom - pr.top });
      }
    }
    // 보정 없이 선택한 글자의 실제 영역만 칠한다(표준)
    const rects = tidyLines(raw).map(q => { const hh = q.b - q.t; return { ...q, l: q.l, r: q.r }; }).map(q => {
      const [x1, y1] = p.vp.convertToPdfPoint(q.l, q.t), [x2, y2] = p.vp.convertToPdfPoint(q.r, q.b);
      return [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)];
    });
    if (rects.length) out.push({ page: p.num, rects });
  }
  return { groups: out, text: sel.toString().replace(/\s+/g, ' ').trim() };
}
// 사각형 목록 A에서 B가 덮는 부분을 빼고 남은 조각들을 돌려준다(PDF 좌표계, 얇은 조각은 버림)
function subtractRects(A, B, tol = 1.2) {
  const sub = (E, N) => {
    const ix1 = Math.max(E[0], N[0]), iy1 = Math.max(E[1], N[1]), ix2 = Math.min(E[2], N[2]), iy2 = Math.min(E[3], N[3]);
    if (ix2 - ix1 <= 0.3 || iy2 - iy1 <= 0.3) return [E];
    const o = [];
    if (ix1 - E[0] > tol) o.push([E[0], E[1], ix1, E[3]]);
    if (E[2] - ix2 > tol) o.push([ix2, E[1], E[2], E[3]]);
    if (iy1 - E[1] > tol) o.push([ix1, E[1], ix2, iy1]);
    if (E[3] - iy2 > tol) o.push([ix1, iy2, ix2, E[3]]);
    return o;
  };
  return B.reduce((rs, N) => rs.flatMap(E => sub(E, N)), A);
}
function makeTextAnns(type, color, withNote = false) {
  const c = collectSelection(); if (!c || !c.groups.length) return [];
  const made = c.groups.map(g => ({ id: uid(), page: g.page, type, color, alpha: S.opac[type], rects: g.rects, text: '', quote: c.groups.length === 1 ? c.text.slice(0, 200) : '', created: Date.now() }));
  // 같은 종류(형광펜/밑줄/취소선)가 겹치면 먼저 칠한 부분을 새 영역으로 대체해 색이 겹쳐 진해지지 않게 한다.
  // 코멘트가 붙은 기존 주석은 보존하고 새 주석이 그 둘레를 비켜 간다.
  const touched = new Set(made.map(m => m.page));
  for (const m of [...made]) {
    for (const ex of S.meta.annots.filter(x => x.page === m.page && x.type === m.type)) {
      if (ex.text) m.rects = subtractRects(m.rects, ex.rects);
      else { const left = subtractRects(ex.rects, m.rects); if (left.length !== ex.rects.length || left.some((r, i) => r !== ex.rects[i])) { ex.rects = left; ex.quote = ''; } }
    }
    if (!m.rects.length) made.splice(made.indexOf(m), 1);
  }
  S.meta.annots = S.meta.annots.filter(x => !(x.rects && !x.rects.length));
  if (!made.length) { getSelection().removeAllRanges(); hideSelBar(); annsChanged([...touched]); toast('이미 적용된 영역입니다'); return []; }
  S.meta.annots.push(...made);
  getSelection().removeAllRanges(); hideSelBar();
  annsChanged([...touched]);
  if (withNote && made[0]) { const b = rectVp(S.pages[made[0].page - 1].vp, made[0].rects[0]), pr = S.pages[made[0].page - 1].div.getBoundingClientRect(); openPop(made[0], pr.left + b.x, pr.top + b.y + b.h + 6); }
  return made;
}

/* ---------- selection bar (선택 시 뜨는 도구 모음) ---------- */
function hideSelBar() { $('#selbar').hidden = true; }
const updateSelBar = debounce(() => {
  if (!S.doc) return;
  const info = selectionInfo();
  if (info && TEXT_TOOLS.includes(S.tool)) { // 도구가 켜져 있으면 선택이 끝나는 즉시 적용 (터치는 선택 손잡이 조정을 잠시 기다림)
    hideSelBar();
    if (!S.ptrDown) setTimeout(() => { if (!S.ptrDown && TEXT_TOOLS.includes(S.tool) && selectionInfo()) makeTextAnns(S.tool, S.color); }, S.ptrType === 'touch' ? 450 : 0);
    return;
  }
  if (!info) { hideSelBar(); return; }
  const rects = [...info.r.getClientRects()].filter(r => r.width > 1);
  if (!rects.length) { hideSelBar(); return; }
  const last = rects[rects.length - 1], bar = $('#selbar');
  bar.replaceChildren(
    ...COLORS.slice(0, 5).map(c => el('button', { class: 'swatch', 'aria-label': '형광펜 ' + c, onclick: () => makeTextAnns('hl', c) }, el('i', { style: `background:${c}` }))),
    el('button', { text: '밑줄', onclick: () => makeTextAnns('ul', S.color === '#ffd400' ? '#ff3b30' : S.color) }),
    el('button', { text: '취소선', onclick: () => makeTextAnns('st', '#ff3b30') }),
    el('button', { text: '메모', onclick: () => makeTextAnns('hl', S.color, true) }),
    el('button', { class: 'selbm', 'aria-label': '선택한 글자로 북마크 만들기', title: '선택한 글자로 북마크 만들기', onclick: bookmarkSelection }),
    el('button', { text: '복사', onclick: async () => { try { await navigator.clipboard.writeText(getSelection().toString()); toast('복사됨'); } catch { document.execCommand('copy'); } hideSelBar(); } }),
  );
  $('.selbm', bar).innerHTML = iconSvg('bookmark');
  bar.hidden = false;
  const bw = bar.offsetWidth, bh = bar.offsetHeight;
  let x = clamp(last.right - bw, 6, innerWidth - bw - 6), y = last.bottom + 8;
  if (y + bh > innerHeight - 6) y = Math.max(6, rects[0].top - bh - 8);
  bar.style.left = x + 'px'; bar.style.top = y + 'px';
}, 220);
function bookmarkSelection() { // 선택한 글자를 제목으로 현재 쪽 북마크 추가
  const c = collectSelection(); if (!c || !c.groups.length) { toast('글자를 먼저 선택하세요'); return; }
  const page = c.groups[0].page, title = c.text.replace(/\s+/g, ' ').trim().slice(0, 60) || `${page}쪽`;
  if (S.meta.bms.some(b => b.type === 'bm' && b.page === page && b.title === title)) { toast('이미 같은 북마크가 있습니다'); return; }
  S.meta.bms.push({ id: uid(), type: 'bm', title, page, color: '#ff3b30', parent: null, created: Date.now() });
  bmsChanged(); getSelection().removeAllRanges(); hideSelBar(); toast(`${page}쪽 북마크 추가: ${title.slice(0, 20)}`);
}
document.addEventListener('selectionchange', updateSelBar);
$('#selbar').addEventListener('pointerdown', e => e.preventDefault());
$('#selbar').addEventListener('mousedown', e => e.preventDefault());
// 도구(형광펜/밑줄/취소선)가 켜져 있으면 선택을 끝내는 즉시 적용
viewer().addEventListener('pointerdown', e => { S.ptrDown = true; S.ptrType = e.pointerType; });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { S.ptrDown = false; }, true);
viewer().addEventListener('pointerup', e => {
  if (!TEXT_TOOLS.includes(S.tool) || e.pointerType === 'touch') return;
  setTimeout(() => { if (TEXT_TOOLS.includes(S.tool) && selectionInfo()) makeTextAnns(S.tool, S.color); }, 30);
});
// 도구 모음을 눌러도 글자 선택이 풀리지 않게 (선택 후 도구·색을 고르면 바로 적용)
$('#bar').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });

/* ---------- annotations: popup ---------- */
function closePop() { $('#pop').hidden = true; S.popAnn = null; }
function openPop(a, cx, cy) {
  const pop = $('#pop'); S.popAnn = a;
  const save = debounce(() => { saveMeta(); redrawPage(a.page); renderAnnList(); commit(); }, 300);
  pop.replaceChildren(
    el('div', { class: 'ph' }, el('b', { text: `${TYPE_LABEL[a.type]} · ${a.page}쪽` }), el('button', { 'aria-label': '닫기', text: '✕', onclick: closePop })),
    el('div', { class: 'grp' }, ...COLORS.map(c => el('button', { class: 'swatch' + (a.color === c ? ' on' : ''), 'aria-label': c, onclick: ev => { a.color = c; $$('.swatch', pop).forEach(s => s.classList.remove('on')); ev.currentTarget.classList.add('on'); save(); } }, el('i', { style: `background:${c}` })))),
    a.type === 'note' ? el('span') : el('label', { class: 'oprow' }, '투명도', (() => { const r = el('input', { type: 'range', min: 10, max: 100, step: 5, 'aria-label': '투명도' }); r.value = Math.round(alphaOf(a) * 100); const o = el('output', { text: r.value + '%' }); r.addEventListener('input', () => { a.alpha = r.value / 100; o.textContent = r.value + '%'; redrawPage(a.page); save(); }); const w = el('span', { class: 'oprng' }, r, o); return w; })()),
    NOTEXT.includes(a.type) || TEXT_TOOLS.includes(a.type) ? el('span') : (() => { const t = el('textarea', { placeholder: a.type === 'text' ? '텍스트' : '코멘트 입력', 'aria-label': a.type === 'text' ? '텍스트' : '코멘트' }); t.value = a.text || ''; t.addEventListener('input', () => { a.text = t.value; save(); }); setTimeout(() => t.focus(), 0); return t; })(),
    el('button', { class: 'danger', text: '삭제', onclick: () => { deleteAnn(a.id); closePop(); } }),
  );
  pop.hidden = false;
  const w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = clamp(cx, 6, innerWidth - w - 6) + 'px'; pop.style.top = clamp(cy, 6, innerHeight - h - 6) + 'px';
}
function deleteAnn(id) { const i = S.meta.annots.findIndex(a => a.id === id); if (i < 0) return; const [a] = S.meta.annots.splice(i, 1); annsChanged([a.page]); }
document.addEventListener('pointerdown', e => { if (!$('#pop').hidden && !e.target.closest('#pop') && !e.target.closest('.note,.cmt,.item')) closePop(); });

/* ---------- annotations: tools / click / ink ---------- */
function setTool(t) {
  S.tool = S.tool === t ? null : t;
  $$('.tool').forEach(b => { const on = b.dataset.tool === S.tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  document.body.className = document.body.className.replace(/\btool-\w+/g, '').trim();
  if (S.tool) document.body.classList.add('tool-' + S.tool);
  $('#penW').style.display = DRAW.includes(S.tool) ? '' : 'none';
  applyToolStyle(S.tool);
  $('#opacWrap').style.display = S.tool in OP_DEF ? '' : 'none'; if (S.tool in OP_DEF) syncOpac();
  $('#eraserSel').style.display = S.tool === 'eraser' ? '' : 'none'; $('#ecur').hidden = true;
  const textTool = TEXT_TOOLS.includes(S.tool);
  if (textTool && selectionInfo()) { makeTextAnns(S.tool, S.color); toast(TYPE_LABEL[S.tool] + ' 적용됨'); }
  else if (S.tool) getSelection().removeAllRanges();
  hideSelBar();
  if (S.tool) toast({ hl: '형광펜: 글자를 드래그하세요', ul: '밑줄: 글자를 드래그하세요', st: '취소선: 글자를 드래그하세요', note: '메모: 놓을 위치를 누르세요', ink: '펜: 화면에 그리세요', rect: '사각형: 끌어서 그리세요', ellipse: '원: 끌어서 그리세요', arrow: '화살표: 시작점에서 끝점까지 끄세요', line: '직선: 끌어서 그리세요 (길게 누르면 45° 보정)', eraser: '지우개: 지울 곳을 문지르세요', text: '텍스트: 넣을 위치를 누르세요 · 누르면 편집, 끌면 이동' }[S.tool]);
}
$$('.tool').forEach(b => b.onclick = () => setTool(b.dataset.tool));
function releaseTool() { if (S.tool) { setTool(S.tool); syncToolbar(); } } // 탭을 떠나거나 닫을 때 도구 선택 해제(setTool은 토글)
$('#penW').onchange = e => { S.penW = +e.target.value; rememberToolStyle(); }; $('#penW').style.display = 'none';
// 도구별 마지막 색·굵기를 기억(앱을 다시 열어도 유지, 문서 구분 없이 전역). 투명도는 S.opac, 텍스트 서식은 S.txt 에 따로 저장됨
const STYLE_TOOLS = [...TEXT_TOOLS, 'ink', ...SHAPES, 'note'];
try { S.ts = JSON.parse(localStorage.toolStyle || '{}'); } catch { S.ts = {}; }
function rememberToolStyle() {
  if (!STYLE_TOOLS.includes(S.tool)) return; S.ts[S.tool] = { color: S.color, penW: S.penW }; localStorage.toolStyle = JSON.stringify(S.ts);
}
function applyToolStyle(t) {
  const st = S.ts[t]; if (!st) return;
  if (/^#[0-9a-f]{6}$/i.test(st.color)) S.color = st.color; if (st.penW) S.penW = st.penW;
  markColors();
  $('#penW').value = S.penW;
}
const toolColor = t => S.ts[t]?.color || COLORS[0];
function syncOpac() { const v = Math.round(S.opac[S.tool] * 100); $('#opac').value = v; $('#opacV').textContent = v + '%'; }
$('#opac').addEventListener('input', e => { $('#opacV').textContent = e.target.value + '%'; });
$('#opac').addEventListener('change', e => {
  if (!(S.tool in OP_DEF)) return; S.opac[S.tool] = e.target.value / 100; localStorage.opac = JSON.stringify(S.opac);
  if (TEXT_TOOLS.includes(S.tool) && selectionInfo()) makeTextAnns(S.tool, S.color);
});
$('#opacWrap').style.display = 'none'; $('#eraserSel').style.display = 'none';
$('#colors').append(...COLORS.map((c, i) => el('button', { class: 'swatch' + (i ? '' : ' on'), role: 'radio', 'aria-label': '색상 ' + (i + 1), 'aria-checked': i === 0, onclick: ev => { S.color = c; rememberToolStyle(); if (TEXT_TOOLS.includes(S.tool) && selectionInfo()) makeTextAnns(S.tool, c); $$('#colors .swatch').forEach(s => { s.classList.remove('on'); s.setAttribute('aria-checked', false); }); ev.currentTarget.classList.add('on'); ev.currentTarget.setAttribute('aria-checked', true); } }, el('i', { style: `background:${c}` }))));

// 모든 색 선택: 색 줄 마지막 칸의 색상 고르개(무지개 칸). 고른 색은 도구별로 기억되고, 미리 정한 색이 아니면 그 색이 칸에 표시됨
const customSw = el('label', { class: 'swatch custom', title: '모든 색 고르기', 'aria-label': '색상 직접 고르기' }, el('i'), el('input', { type: 'color', 'aria-label': '색상 직접 고르기' }));
$('#colors').append(customSw);
function markColors() {
  const preset = COLORS.findIndex(c => c.toLowerCase() === S.color.toLowerCase());
  $$('#colors .swatch:not(.custom)').forEach((b, i) => { const on = i === preset; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  customSw.classList.toggle('on', preset < 0);
  $('input', customSw).value = S.color; $('i', customSw).style.background = preset < 0 ? S.color : '';
}
$('input', customSw).addEventListener('input', e => {
  S.color = e.target.value; rememberToolStyle(); markColors();
  if (TEXT_TOOLS.includes(S.tool) && selectionInfo()) makeTextAnns(S.tool, S.color);
  syncToolbar();
});

function pageOf(target) { const d = target.closest?.('.page'); return d ? S.pages[+d.dataset.n - 1] : null; }
function annById(id) { return S.meta.annots.find(a => a.id === id); }
function annHit(a, vp, x, y, ex = 0) {
  if (SHAPES.includes(a.type)) {
    const A = vp.convertToViewportPoint(a.p1[0], a.p1[1]), B = vp.convertToViewportPoint(a.p2[0], a.p2[1]);
    return shapeDist(a.type, A, B, x, y) <= Math.max(7, a.width * vp.scale) + ex;
  }
  if (a.type === 'ink') {
    const pts = a.pts.map(q => vp.convertToViewportPoint(q[0], q[1])), tol = Math.max(7, a.width * vp.scale) + ex;
    for (let i = 0; i < pts.length; i++) { const A = pts[i], B = pts[i + 1] || A; if (distSeg(x, y, A, B) <= tol) return true; }
    return false;
  }
  if (a.type === 'note') { const [nx, ny] = vp.convertToViewportPoint(a.pt[0], a.pt[1]); return x >= nx - ex && x <= nx + 20 + ex && y >= ny - ex && y <= ny + 20 + ex; }
  if (a.type === 'text') { const [nx, ny] = vp.convertToViewportPoint(a.pt[0], a.pt[1]), { w, h } = textBox(a); return x >= nx - ex && x <= nx + w * vp.scale + ex && y >= ny - ex && y <= ny + h * vp.scale + ex; }
  return a.rects.some(r => { const b = rectVp(vp, r); return x >= b.x - 2 - ex && x <= b.x + b.w + 2 + ex && y >= b.y - 2 - ex && y <= b.y + b.h + 2 + ex; });
}
function hitTest(p, x, y) {
  const list = S.meta.annots.filter(a => a.page === p.num && a.type !== 'note').reverse();
  return list.find(a => annHit(a, p.vp, x, y)) || null;
}
function distSeg(x, y, A, B) { const dx = B[0] - A[0], dy = B[1] - A[1], l = dx * dx + dy * dy; let t = l ? ((x - A[0]) * dx + (y - A[1]) * dy) / l : 0; t = clamp(t, 0, 1); return Math.hypot(x - (A[0] + t * dx), y - (A[1] + t * dy)); }
$('#pages').addEventListener('click', e => {
  const p = pageOf(e.target); if (!p || !S.doc) return;
  const pr = p.div.getBoundingClientRect(), x = e.clientX - pr.left, y = e.clientY - pr.top;
  const g = e.target.closest?.('.note,.cmt,.ftxt');
  if (S.tool === 'eraser') return;
  if (S.tool === 'text') { if (performance.now() - Math.max(txtMovedAt, txtClosedAt) < 400) return; // 이동 직후·편집을 마치려고 바깥을 누른 경우엔 새 칸을 만들지 않음
    const a = g?.classList.contains('ftxt') && annById(g.dataset.id); if (a) { if (txtSel?.a === a) { clearTxtSel(); textEditor(p, 0, 0, a); } else selectTxt(p, a); } else if (txtSel) { clearTxtSel(); releaseTxtTool(); } else textEditor(p, x, y); return; }
  if (S.tool === 'note') {
    const pt = p.vp.convertToPdfPoint(x, y);
    const a = { id: uid(), page: p.num, type: 'note', color: S.color, pt, text: '', created: Date.now() };
    S.meta.annots.push(a); annsChanged([p.num]); openPop(a, e.clientX + 10, e.clientY + 10); return;
  }
  if (S.tool) return;
  if (g?.classList.contains('ftxt')) { const a = annById(g.dataset.id); if (a && performance.now() - txtMovedAt > 400) { if (txtSel?.a === a) { clearTxtSel(); textEditor(p, 0, 0, a); } else selectTxt(p, a); } return; }
  if (g) { const a = annById(g.dataset.id); if (a) openPop(a, e.clientX + 8, e.clientY + 8); return; }
  if (selectionInfo()) return;
  const a = hitTest(p, x, y); if (a) openPop(a, e.clientX + 8, e.clientY + 8);
});
// 텍스트 도구 (PDF Expert 방식): 누른 자리에 입력 칸 + 위쪽 서식 막대(크기·굵게·글자색·배경색).
// 마지막 서식을 다음 텍스트 기본값으로 기억. 기존 텍스트를 누르면 그 자리에서 편집, 끌면 이동. 칸 밖을 누르면 저장 (Esc 취소, Ctrl/⌘+Enter 저장)
const TXT_SIZES = [8, 10, 12, 14, 16, 18, 20, 24, 28, 36, 48], TXT_COLORS = ['#1c1c1e', '#f28b9b', '#7fa8e8', '#73c69a', '#f2a65e', '#a990e0'], TXT_BGS = ['', '#ffffff', '#fff3a3', '#ffd9e1', '#d9e8ff', '#d7f2e2']; // 글자·배경 파스텔톤 (검정은 가독성용으로 유지)
try { S.txt = { size: 14, bold: false, color: '#1c1c1e', bg: '', ...JSON.parse(localStorage.txtStyle || '{}') }; } catch { S.txt = { size: 14, bold: false, color: '#1c1c1e', bg: '' }; }
const releaseTxtTool = () => { if (S.tool === 'text') setTool('text'); }; // 텍스트 도구 해제(setTool은 토글)
function textEditor(p, x, y, a = null) {
  const st = a ? { size: a.size, bold: !!a.bold, color: a.color, bg: a.bg || '' } : { ...S.txt };
  if (a) { // 편집하는 동안 원래 글자(와 배경)는 숨긴다
    [x, y] = p.vp.convertToViewportPoint(a.pt[0], a.pt[1]);
    const t = p.top.querySelector(`.ftxt[data-id="${a.id}"]`); t?.setAttribute('visibility', 'hidden');
    if (t?.previousElementSibling?.classList.contains('ftxtbg')) t.previousElementSibling.setAttribute('visibility', 'hidden');
  }
  const ta = el('textarea', { class: 'ftxtin', rows: 1, 'aria-label': '텍스트 입력', style: `left:${x}px;top:${y}px` });
  if (a) ta.value = a.text;
  const bar = el('div', { class: 'ftbar', role: 'toolbar', 'aria-label': '텍스트 서식' });
  const sizeOut = el('output', { class: 'fsz' });
  const btn = (label, aria, fn, cls = '') => el('button', { class: cls, 'aria-label': aria, text: label, onclick: () => { fn(); apply(); ta.focus(); } });
  const step = d => { const k = TXT_SIZES.findIndex(v => v >= st.size); st.size = TXT_SIZES[clamp((k < 0 ? TXT_SIZES.length - 1 : k) + d, 0, TXT_SIZES.length - 1)]; };
  const bBold = btn('B', '굵게', () => { st.bold = !st.bold; }, 'fb');
  const cols = TXT_COLORS.map(c => { const b = btn('', '글자색 ' + c, () => { st.color = c; }, 'fc'); b.style.background = c; b.dataset.c = c; return b; });
  const bgs = TXT_BGS.map((c, i) => { const b = btn(i ? '' : '∅', ['배경 없음', '흰 배경', '노란 배경', '분홍 배경', '파란 배경', '초록 배경'][i], () => { st.bg = c; }, 'fbg'); if (c) b.style.background = c; b.dataset.c = c; return b; });
  bar.append(btn('A−', '글자 작게', () => step(-1)), sizeOut, btn('A+', '글자 크게', () => step(1)), bBold, el('span', { class: 'fsep' }), ...cols, el('span', { class: 'fsep' }), ...bgs);
  if (a) bar.append(el('span', { class: 'fsep' }), btn('삭제', '텍스트 삭제', () => { ta.value = ''; fin(true); }, 'fdel'));
  p.div.append(ta, bar);
  const fit = () => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; ta.style.width = '0'; ta.style.width = ta.scrollWidth + 6 + 'px'; };
  function apply() {
    if (done) return;
    Object.assign(ta.style, { fontSize: st.size * p.vp.scale + 'px', fontWeight: st.bold ? 700 : 400, color: st.color, background: st.bg || 'rgba(255,255,255,.9)' });
    sizeOut.textContent = st.size; bBold.classList.toggle('on', st.bold);
    for (const b of [...cols, ...bgs]) b.classList.toggle('on', b.dataset.c === (b.classList.contains('fc') ? st.color : st.bg));
    fit(); const bh = bar.offsetHeight + 6; bar.style.left = clamp(x, 0, Math.max(0, p.div.clientWidth - bar.offsetWidth)) + 'px'; bar.style.top = (y - bh >= 0 ? y - bh : y + ta.offsetHeight + 6) + 'px';
  }
  let done = false, keepAt = -1e9; // 서식 막대를 누른 시각
  const fin = ok => {
    if (done) return; done = true; txtClosedAt = performance.now(); const v = ta.value.replace(/\s+$/, ''); ta.remove(); bar.remove();
    if (ok && v.trim()) { S.txt = { ...st }; localStorage.txtStyle = JSON.stringify(S.txt); } // 실제로 입력·저장한 텍스트의 서식을 다음 기본값으로 기억(앱을 다시 열어도 유지)
    if (!S.meta) return;
    if (a) { if (ok && !v.trim()) deleteAnn(a.id); else if (ok) { Object.assign(a, { text: v, ...st }); annsChanged([a.page]); } else redrawPage(a.page); if (ok) releaseTxtTool(); return; }
    if (!ok || !v.trim()) return;
    S.meta.annots.push({ id: uid(), page: p.num, type: 'text', alpha: S.opac.text, ...st, pt: p.vp.convertToPdfPoint(x, y), text: v, created: Date.now() });
    annsChanged([p.num]);
    releaseTxtTool(); // 텍스트를 한 번 넣으면 텍스트 도구 해제
  };
  apply(); ta.focus(); ta.addEventListener('input', () => { fit(); apply(); });
  ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') fin(false); else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) fin(true); });
  // 서식 막대를 누르는 동안에는 입력 칸이 포커스를 잃어도 저장하지 않는다
  bar.addEventListener('pointerdown', e => { keepAt = performance.now(); e.stopPropagation(); if (e.pointerType === 'mouse') e.preventDefault(); });
  bar.addEventListener('mousedown', e => e.preventDefault()); // iPad 터치에서도 입력 칸 포커스를 뺏지 않게
  ta.addEventListener('blur', () => setTimeout(() => { if (done) return; if (performance.now() - keepAt < 800) { ta.focus(); return; } fin(true); }, 0));
  for (const el2 of [ta, bar]) for (const t of ['pointerdown', 'click']) el2.addEventListener(t, e => e.stopPropagation());
}
// 텍스트 도구로 기존 텍스트를 끌어서 이동
// 텍스트 선택: 점선 테두리 + 작은 메뉴(편집·삭제)만. 선택한 텍스트를 다시 누르면 편집, 끌면 이동
var txtSel = null; // drawAnn이 먼저 불려도 되도록 var
function clearTxtSel() { txtSel?.box.remove(); txtSel?.menu.remove(); txtSel = null; }
async function copyText(text) { // 클립보드에 글자 복사(권한이 없으면 임시 입력칸으로 복사)
  try { await navigator.clipboard.writeText(text); toast('복사됨'); return; } catch { }
  const ta = el('textarea', { style: 'position:fixed;left:-9999px;top:0;opacity:0' }); ta.value = text; document.body.append(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { } ta.remove(); toast(ok ? '복사됨' : '복사하지 못했습니다');
}
function selectTxt(p, a) {
  clearTxtSel();
  const t = p.top.querySelector(`.ftxt[data-id="${a.id}"]`); if (!t) return;
  const bb = t.getBBox(), pd = 4;
  const box = el('div', { class: 'ftselbox', style: `left:${bb.x - pd}px;top:${bb.y - pd}px;width:${bb.width + pd * 2}px;height:${bb.height + pd * 2}px` });
  const menu = el('div', { class: 'ftsel', role: 'menu' },
    el('button', { text: '편집', onclick: e => { e.stopPropagation(); clearTxtSel(); textEditor(p, 0, 0, a); } }),
    el('button', { text: '복사', onclick: e => { e.stopPropagation(); copyText(a.text || ''); clearTxtSel(); } }),
    el('button', { class: 'fdel', text: '삭제', onclick: e => { e.stopPropagation(); clearTxtSel(); deleteAnn(a.id); } }));
  for (const t2 of ['pointerdown', 'click']) menu.addEventListener(t2, e => e.stopPropagation());
  p.div.append(box, menu);
  menu.style.left = clamp(bb.x - pd, 0, Math.max(0, p.div.clientWidth - menu.offsetWidth)) + 'px';
  menu.style.top = (bb.y - pd - menu.offsetHeight - 6 >= 0 ? bb.y - pd - menu.offsetHeight - 6 : bb.y + bb.height + pd + 6) + 'px';
  txtSel = { a, p, box, menu };
}
document.addEventListener('pointerdown', e => { if (txtSel && !e.target.closest('.ftsel') && !e.target.closest(`.ftxt[data-id="${txtSel.a.id}"]`)) clearTxtSel(); }, true);
let txtMove = null, txtMovedAt = -1000, txtClosedAt = -1000;
$('#pages').addEventListener('pointerdown', e => {
  if ((S.tool && S.tool !== 'text') || e.button > 0) return; // 텍스트 도구이거나 도구가 꺼져 있을 때 텍스트를 끌어 이동
  const t = e.target.closest?.('.ftxt'), p = t && pageOf(t), a = t && annById(t.dataset.id); if (!a || !p) return;
  txtMove = { id: e.pointerId, a, p, t, bg: t.previousElementSibling?.classList.contains('ftxtbg') ? t.previousElementSibling : null, x: e.clientX, y: e.clientY, on: false };
});
$('#pages').addEventListener('pointermove', e => {
  const m = txtMove; if (!m || e.pointerId !== m.id) return;
  const dx = e.clientX - m.x, dy = e.clientY - m.y;
  if (!m.on && Math.hypot(dx, dy) < 6) return;
  if (!m.on) { m.on = true; try { e.target.setPointerCapture?.(m.id); } catch { } }
  for (const n of [m.t, m.bg]) n?.setAttribute('transform', `translate(${dx},${dy})`);
  if (txtSel?.a === m.a) for (const n of [txtSel.box, txtSel.menu]) n.style.transform = `translate(${dx}px,${dy}px)`;
});
const endTxtMove = e => {
  const m = txtMove; if (!m || e.pointerId !== m.id) return; txtMove = null; if (!m.on) return;
  txtMovedAt = performance.now();
  if (e.type === 'pointercancel') { redrawPage(m.a.page); clearTxtSel(); return; }
  const [vx, vy] = m.p.vp.convertToViewportPoint(m.a.pt[0], m.a.pt[1]);
  m.a.pt = m.p.vp.convertToPdfPoint(vx + e.clientX - m.x, vy + e.clientY - m.y); annsChanged([m.a.page]); selectTxt(m.p, m.a);
};
$('#pages').addEventListener('pointerup', endTxtMove); $('#pages').addEventListener('pointercancel', endTxtMove);
$('#pages').addEventListener('touchmove', e => { if (txtMove && e.cancelable) e.preventDefault(); }, { passive: false });
// 펜·도형 (길게 누르거나 Shift: 정사각형·정원·45° 직선 / 펜은 직선으로 펴기)
const STEP = Math.PI / 4;
function snapShape(kind, A, B) {
  const dx = B[0] - A[0], dy = B[1] - A[1];
  if (kind === 'rect' || kind === 'ellipse') { const m = Math.max(Math.abs(dx), Math.abs(dy)); return [A[0] + (dx < 0 ? -m : m), A[1] + (dy < 0 ? -m : m)]; }
  const l = Math.hypot(dx, dy), ang = Math.round(Math.atan2(dy, dx) / STEP) * STEP; return [A[0] + l * Math.cos(ang), A[1] + l * Math.sin(ang)];
}
function straighten(A, B) { // 펜 직선: 45° 배수에 가까우면 맞춘다
  const dx = B[0] - A[0], dy = B[1] - A[1], a = Math.atan2(dy, dx), r = Math.round(a / STEP) * STEP;
  if (Math.abs(a - r) > 0.14) return B; const l = Math.hypot(dx, dy); return [A[0] + l * Math.cos(r), A[1] + l * Math.sin(r)];
}
// 펜 모양을 부드럽게: 점들을 잇는 꺾은선 대신 각 점을 조절점으로 하고 이웃 점의 중간을 지나는 2차 곡선으로 그린다
function smoothD(pts) {
  const f = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1), n = pts.length;
  if (n < 3) return pts.map((q, k) => (k ? 'L' : 'M') + f(q)).join(' ');
  let d = 'M' + f(pts[0]);
  for (let k = 1; k < n - 1; k++) d += ` Q${f(pts[k])} ${f([(pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2])}`;
  return d + ' L' + f(pts[n - 1]);
}
// 손떨림 완화: 저장 전에 이웃 점과 가볍게 평균(양 끝은 유지)
function relaxPts(pts) {
  if (pts.length < 4) return pts;
  return pts.map((q, k) => k === 0 || k === pts.length - 1 ? q : [pts[k - 1][0] * .25 + q[0] * .5 + pts[k + 1][0] * .25, pts[k - 1][1] * .25 + q[1] * .5 + pts[k + 1][1] * .25]);
}
let ink = null;
function drawLive(i) {
  const snap = i.held || i.shift;
  if (i.kind === 'ink') {
    if (snap) { i.line = [i.pts[0], straighten(i.pts[0], i.last)]; i.path.setAttribute('d', `M${i.line[0][0].toFixed(1)} ${i.line[0][1].toFixed(1)} L${i.line[1][0].toFixed(1)} ${i.line[1][1].toFixed(1)}`); }
    else { i.line = null; i.path.setAttribute('d', smoothD(i.pts)); }
  } else {
    i.shown = snap ? snapShape(i.kind, i.start, i.end) : i.end;
    for (const [k, v] of Object.entries(shapeAttrs(i.kind, i.start, i.shown, i.sw))) i.path.setAttribute(k, v);
  }
}
function armHold(i, pt) {
  clearTimeout(i.timer); i.anchor = pt;
  i.timer = setTimeout(() => { if (ink !== i || i.held) return; i.held = true; navigator.vibrate?.(12); drawLive(i); toast(i.kind === 'ink' ? '직선' : (i.kind === 'rect' ? '정사각형' : i.kind === 'ellipse' ? '정원' : '45° 보정')); }, 480);
}
$('#pages').addEventListener('pointerdown', e => {
  if (!DRAW.includes(S.tool) || e.button > 0 || ink) return;
  const svg = e.target.closest('svg.top'); const p = svg && pageOf(svg); if (!p) return;
  e.preventDefault(); svg.setPointerCapture(e.pointerId);
  const pr = p.div.getBoundingClientRect(), kind = S.tool, sw = S.penW * p.vp.scale;
  const path = sv(kind === 'ink' ? 'path' : SHAPE_TAG[kind], { fill: 'none', stroke: S.color, 'stroke-opacity': S.opac[kind], 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  svg.append(path); const st = [e.clientX - pr.left, e.clientY - pr.top];
  ink = { p, svg, pr, kind, sw, start: st, end: st, last: st, pts: [st], path, id: e.pointerId, shift: e.shiftKey, held: false, line: null, shown: st };
  if (kind === 'ink') path.setAttribute('d', `M${st[0]} ${st[1]}`);
  armHold(ink, st);
});
$('#pages').addEventListener('pointermove', e => {
  if (!ink || e.pointerId !== ink.id) return;
  ink.shift = e.shiftKey;
  const q = [e.clientX - ink.pr.left, e.clientY - ink.pr.top];
  if (Math.hypot(q[0] - ink.anchor[0], q[1] - ink.anchor[1]) > 3) armHold(ink, q);
  ink.last = q;
  if (ink.kind !== 'ink') ink.end = q;
  else for (const ev of (e.getCoalescedEvents?.() || [e])) {
    const pt = [ev.clientX - ink.pr.left, ev.clientY - ink.pr.top], l = ink.pts[ink.pts.length - 1];
    if (Math.hypot(pt[0] - l[0], pt[1] - l[1]) < 1.2) continue; ink.pts.push(pt);
  }
  drawLive(ink);
});
const endInk = e => {
  if (!ink || (e && e.pointerId !== ink.id)) return;
  clearTimeout(ink.timer);
  const cur = ink; ink = null; cur.path.remove();
  if (e && e.type === 'pointercancel') return;
  const { p } = cur, cv = q => p.vp.convertToPdfPoint(q[0], q[1]);
  if (cur.kind !== 'ink') {
    const B = cur.shown;
    if (Math.hypot(B[0] - cur.start[0], B[1] - cur.start[1]) < 4) return;
    S.meta.annots.push({ id: uid(), page: p.num, type: cur.kind, color: S.color, width: S.penW, alpha: S.opac[cur.kind], p1: cv(cur.start), p2: cv(B), created: Date.now() });
    annsChanged([p.num]); return;
  }
  let pts = cur.line || relaxPts(relaxPts(cur.pts));
  if (pts.length === 1) pts = [pts[0], [pts[0][0] + .1, pts[0][1]]];
  S.meta.annots.push({ id: uid(), page: p.num, type: 'ink', color: S.color, width: S.penW, alpha: S.opac.ink, pts: pts.map(cv), created: Date.now() });
  annsChanged([p.num]);
};
$('#pages').addEventListener('pointerup', endInk); $('#pages').addEventListener('pointercancel', endInk);
document.addEventListener('keydown', e => { if (e.key === 'Shift' && ink) { ink.shift = true; drawLive(ink); } });
document.addEventListener('keyup', e => { if (e.key === 'Shift' && ink) { ink.shift = false; drawLive(ink); } });

/* ---------- 지우개: 개체 지우기 / 부분 지우기 (문질러서) ---------- */
const eraserSel = $('#eraserSel'); eraserSel.value = localStorage.erm || 'obj'; if (!eraserSel.value) eraserSel.value = 'obj';
eraserSel.onchange = () => { localStorage.erm = eraserSel.value; };
const erRadius = () => eraserSel.value === 'obj' ? 10 : +eraserSel.value.slice(1);
function pageAtPoint(cx, cy) {
  for (const p of S.pages) { if (!p.rendered) continue; const r = p.div.getBoundingClientRect(); if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) return { p, x: cx - r.left, y: cy - r.top }; }
  return null;
}
function polyLines(a, vp) { // 주석 → 화면 좌표 선분 목록 (부분 지우기용)
  const V = q => vp.convertToViewportPoint(q[0], q[1]);
  if (a.type === 'ink') return [a.pts.map(V)];
  const A = V(a.p1), B = V(a.p2);
  if (a.type === 'line') return [[A, B]];
  if (a.type === 'rect') return [[A, [B[0], A[1]], B, [A[0], B[1]], A]];
  if (a.type === 'ellipse') { const cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2, rx = Math.abs(B[0] - A[0]) / 2, ry = Math.abs(B[1] - A[1]) / 2; return [Array.from({ length: 73 }, (_, k) => [cx + rx * Math.cos(k * Math.PI / 36), cy + ry * Math.sin(k * Math.PI / 36)])]; }
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]), hl = Math.max(12, a.width * vp.scale * 4.5), f = t => [B[0] - hl * Math.cos(ang + t), B[1] - hl * Math.sin(ang + t)];
  return [[A, B], [f(0.45), B, f(-0.45)]];
}
function densify(pts, step) {
  const o = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  return o;
}
function eraseAt(p, x, y, r, mode) { // 변경이 있으면 true
  const vp = p.vp, ex = Math.max(0, r - 7), list = S.meta.annots.filter(a => a.page === p.num);
  let changed = false;
  for (const a of list) {
    if (!annHit(a, vp, x, y, ex)) continue;
    const idx = S.meta.annots.indexOf(a);
    if (mode === 'obj' || a.type === 'note' || a.type === 'text') { S.meta.annots.splice(idx, 1); changed = true; continue; }
    if (a.rects) { // 형광펜·밑줄·취소선: 지우개 사각형만큼 잘라낸다
      const c1 = vp.convertToPdfPoint(x - r, y - r), c2 = vp.convertToPdfPoint(x + r, y + r);
      const E = [Math.min(c1[0], c2[0]), Math.min(c1[1], c2[1]), Math.max(c1[0], c2[0]), Math.max(c1[1], c2[1])];
      const left = subtractRects(a.rects, [E], 0.3);
      if (left.length === a.rects.length && left.every((q, i) => q === a.rects[i])) continue;
      changed = true; a.quote = ''; if (left.length) a.rects = left; else S.meta.annots.splice(idx, 1);
      continue;
    }
    const runs = [], step = Math.max(2, r / 3); let hit = false;
    for (const line of polyLines(a, vp)) {
      let run = [];
      for (const q of densify(line, step)) { if (Math.hypot(q[0] - x, q[1] - y) <= r) { hit = true; if (run.length > 1) runs.push(run); run = []; } else run.push(q); }
      if (run.length > 1) runs.push(run);
    }
    if (!hit) continue;
    changed = true;
    const reps = runs.map(run => ({ id: uid(), page: a.page, type: 'ink', color: a.color, width: a.width, alpha: a.alpha, pts: run.map(q => vp.convertToPdfPoint(q[0], q[1])), created: a.created || Date.now() }));
    S.meta.annots.splice(idx, 1, ...reps);
  }
  return changed;
}
let er = null;
function eraseStroke(cx, cy) {
  const r = erRadius(), mode = eraserSel.value === 'obj' ? 'obj' : 'part', from = er.last; er.last = [cx, cy];
  const n = from ? Math.max(1, Math.ceil(Math.hypot(cx - from[0], cy - from[1]) / (r / 2))) : 1;
  for (let k = 1; k <= n; k++) {
    const px = from ? from[0] + (cx - from[0]) * k / n : cx, py = from ? from[1] + (cy - from[1]) * k / n : cy, hit = pageAtPoint(px, py);
    if (hit && eraseAt(hit.p, hit.x, hit.y, r, mode)) { er.pages.add(hit.p.num); redrawPage(hit.p.num); }
  }
}
$('#pages').addEventListener('pointerdown', e => {
  if (S.tool !== 'eraser' || e.button > 0 || er || !S.doc) return;
  if (!e.target.closest('.page')) return;
  e.preventDefault(); $('#pages').setPointerCapture(e.pointerId); closePop();
  er = { id: e.pointerId, last: null, pages: new Set() }; eraseStroke(e.clientX, e.clientY);
});
$('#pages').addEventListener('pointermove', e => { if (er && e.pointerId === er.id) for (const ev of (e.getCoalescedEvents?.() || [e])) eraseStroke(ev.clientX, ev.clientY); });
const endErase = e => { if (!er || e.pointerId !== er.id) return; const n = er.pages.size; er = null; if (n) { saveMeta(); renderAnnList(); commit(); } };
$('#pages').addEventListener('pointerup', endErase); $('#pages').addEventListener('pointercancel', endErase);
document.addEventListener('pointermove', e => {
  const c = $('#ecur');
  if (S.tool !== 'eraser' || e.pointerType === 'touch' || !e.target.closest?.('#pages')) { c.hidden = true; return; }
  const d = erRadius() * 2; c.style.width = c.style.height = d + 'px'; c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; c.hidden = false;
});

/* ---------- 실행 취소 / 다시 실행 (문서별, 주석 변경 기록) ---------- */
function histInit() { S.hist = { st: [JSON.stringify(S.meta.annots)], i: 0 }; updateUndoUi(); }
function commit() {
  const h = S.hist; if (!h) return; const s = JSON.stringify(S.meta.annots); if (s === h.st[h.i]) return;
  h.st.length = h.i + 1; h.st.push(s); if (h.st.length > 100) h.st.shift(); h.i = h.st.length - 1; updateUndoUi();
}
function updateUndoUi() { const h = S.hist; $('#btnUndo').disabled = !(h && h.i > 0); $('#btnRedo').disabled = !(h && h.i < h.st.length - 1); }
function stepHist(d) {
  const h = S.hist; if (!h || h.i + d < 0 || h.i + d >= h.st.length) return false;
  h.i += d; S.meta.annots = JSON.parse(h.st[h.i]); closePop();
  for (const p of S.pages) if (p.rendered) drawAnn(p);
  saveMeta(); renderAnnList(); updateUndoUi(); return true;
}
const undo = () => { if (stepHist(-1)) toast('실행 취소'); }, redo = () => { if (stepHist(1)) toast('다시 실행'); };
$('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo;

/* ---------- bookmarks: toolbar toggle ---------- */
function updateFlags() { const set = new Set((S.meta?.bms || []).filter(b => b.type === 'bm').map(b => b.page)); for (const p of S.pages) p.div.classList.toggle('hasbm', set.has(p.num)); }
function updateBmBtn() {
  const has = S.meta?.bms.some(b => b.type === 'bm' && b.page === S.cur);
  const b = $('#btnBm'); if (b) { b.innerHTML = iconSvg('star', !!has); b.classList.toggle('on', !!has); b.setAttribute('aria-pressed', !!has); }
}
function toggleBm() {
  if (!S.doc) return;
  const ex = S.meta.bms.filter(b => b.type === 'bm' && b.page === S.cur);
  if (ex.length) { removeBm(ex[0].id, true); toast(`${S.cur}쪽 북마크 해제`); return; }
  addBm();
}
function addBm(parent = null) {
  const o = currentOutlineTitle();
  const b = { id: uid(), type: 'bm', title: o || `${S.cur}쪽`, page: S.cur, color: '#ff3b30', parent, created: Date.now() };
  S.meta.bms.push(b); bmsChanged(); setTab('bms'); startRename(b.id); toast(`${S.cur}쪽 북마크 추가`);
}
/* 자동 북마크: TextHighlighter(pdf-engine.js)의 BOOKMARK_PATTERNS 방식 — 쪽 본문에서 섹션 제목을 찾아 첫 등장 쪽에 북마크를 만든다 */
const AUTO_BM = [
  { label: 'CFP PLAN', pattern: /CFP\s+PLAN/i },
  { label: 'REFILE POINT', pattern: /\bREFILE\s+FLT\s+PLAN\b/i },
  { label: 'COPY OF ATS', pattern: /COPY\s+OF\s+ATS\s+FPL/i },
  { label: 'DISPATCH RELEASE INFORMATION', pattern: /DISPATCH\s+RELEASE\s+INFORMATION|DISPATCH\s+RELEASE\s+INFO/i },
  { label: 'EQUAL TIME POINT DATA', pattern: /EQUAL\s+TIME\s+POINT\s+DATA/i },
  { label: 'WEATHER BRIEFING', pattern: /WEATHER\s+BRIEFING/i },
  { label: 'NOTAM 1', pattern: /(NOTAM\s*(PACKAGE)?\s*[-_]?\s*1)\b|(\[\s*NOTAM\s*1\s*\])/i },
  { label: 'NOTAM 2', pattern: /(NOTAM\s*(PACKAGE)?\s*[-_]?\s*2)\b|(\[\s*NOTAM\s*2\s*\])/i },
  { label: 'NOTAM 3', pattern: /(NOTAM\s*(PACKAGE)?\s*[-_]?\s*3)\b|(\[\s*NOTAM\s*3\s*\])/i },
];
let autoBmBusy = false;
async function autoBookmarks() {
  if (!S.doc) { toast('문서를 먼저 여세요'); return; }
  if (autoBmBusy) return; autoBmBusy = true;
  const doc = S.doc, meta = S.meta;
  try {
    toast('섹션 제목을 찾는 중…');
    const found = {};
    for (let i = 0; i < S.pages.length; i++) {
      if (S.doc !== doc) return;
      const t = await pageText(i);
      for (const bm of AUTO_BM) if (found[bm.label] === undefined && bm.pattern.test(t)) found[bm.label] = i + 1;
      if (i % 15 === 0) await new Promise(r => setTimeout(r));
    }
    const list = Object.entries(found).sort((x, y) => x[1] - y[1]);
    if (list.length < 2 && !found['CFP PLAN']) { // 비행 패키지가 아니면: 제목·소제목(큰 글씨) 기준 북마크
      const n = await headingBookmarks(doc, meta); if (n < 0) return;
      if (meta === S.meta) { bmsChanged(); setTab('bms'); }
      toast(n === null ? '제목·소제목을 찾지 못했습니다 (글자가 없는 스캔 문서일 수 있음)' : n ? `제목·소제목 북마크 ${n}개 생성` : '이미 모두 북마크되어 있습니다');
      return;
    }
    const endOf = p => Math.min(S.pages.length + 1, ...Object.values(found).filter(q => q > p));
    const tagScan = async (from, to, tagPat, firstOnly) => {
      const re = new RegExp('\\[\\s*(' + tagPat + ')\\s*\\]\\s*([A-Z]{3,4})\\b', 'gi'), out = [], seen = new Set();
      for (let p = from; p < to; p++) {
        const t = await pageText(p - 1); let m; re.lastIndex = 0;
        while ((m = re.exec(t)) !== null) {
          const tag = m[1].toUpperCase().replace(/\s+/g, ' '), key = firstOnly ? tag : tag + m[2].toUpperCase() + p;
          if (seen.has(key)) continue; seen.add(key); out.push({ title: `${tag} ${m[2].toUpperCase()}`, page: p });
        }
      }
      if (firstOnly) { const order = ['DEP', 'DEST', 'ALTN']; out.sort((x, y) => order.indexOf(x.title.split(' ')[0]) - order.indexOf(y.title.split(' ')[0])); }
      return out;
    };
    const subs = {};
    if (found['NOTAM 1']) subs['NOTAM 1'] = await tagScan(found['NOTAM 1'], endOf(found['NOTAM 1']), 'DEP|DEST|ALTN', true);
    if (found['NOTAM 2']) subs['NOTAM 2'] = await tagScan(found['NOTAM 2'], endOf(found['NOTAM 2']), '(?:\\d+\\s*%\\s*)?ERA|EDTO|REFILE', false);
    if (found['NOTAM 3']) subs['NOTAM 3'] = await tagScan(found['NOTAM 3'], endOf(found['NOTAM 3']), 'FIR', false);
    if (found['WEATHER BRIEFING'] && found['NOTAM 1'] && found['NOTAM 1'] - 1 > found['WEATHER BRIEFING']) subs['WEATHER BRIEFING'] = [{ title: 'Vertical Cross-Section', page: found['NOTAM 1'] - 1 }];
    let added = 0;
    for (const [title, page] of list) {
      if (meta.bms.some(b => b.type === 'bm' && b.page === page && b.title === title)) continue;
      meta.bms.push({ id: uid(), type: 'bm', title, page, color: '#ff3b30', parent: null, created: Date.now() }); added++;
    }
    for (const [title, kids] of Object.entries(subs)) {
      const par = meta.bms.find(b => b.type === 'bm' && !b.parent && b.title === title); if (!par) continue;
      for (const k of kids) {
        if (meta.bms.some(b => b.parent === par.id && b.title === k.title && b.page === k.page)) continue;
        meta.bms.push({ id: uid(), type: 'bm', title: k.title, page: k.page, color: '#ff3b30', parent: par.id, created: Date.now() }); added++;
      }
      par.open = true;
    }
    if (meta === S.meta) { bmsChanged(); setTab('bms'); }
    toast(!list.length ? '찾은 섹션이 없습니다 (CFP PLAN, WEATHER BRIEFING, NOTAM 1~3 …)' : added ? `북마크 ${added}개 생성` : '이미 모두 북마크되어 있습니다');
  } finally { autoBmBusy = false; }
}
/* 일반 문서 자동 북마크: 본문보다 큰 글씨 줄 중 가장 큰 크기=제목(상위), 다음 크기=소제목(하위). 비행 패키지 로직과 별개 */
async function headingBookmarks(doc, meta) {
  const lines = [], hist = new Map();
  for (let i = 0; i < S.pages.length; i++) {
    if (S.doc !== doc) return -1;
    const tc = await S.pages[i].obj.getTextContent(); let cur = null;
    const flush = () => { if (cur && cur.t.trim()) lines.push(cur); cur = null; };
    for (const it of tc.items) {
      const h = Math.round(Math.hypot(it.transform[2], it.transform[3]) * 2) / 2, y = it.transform[5];
      if (!it.str.trim() || !h) { if (it.hasEOL) flush(); else if (cur && it.str) cur.t += it.str; continue; }
      hist.set(h, (hist.get(h) || 0) + it.str.length);
      if (cur && Math.abs(cur.y - y) > Math.min(cur.min, h) * 0.5) flush();
      if (!cur) cur = { page: i + 1, y, top: y + h, min: h, t: '' };
      cur.t += it.str; cur.min = Math.min(cur.min, h); cur.top = Math.max(cur.top, y + h);
      if (it.hasEOL) flush();
    }
    flush();
    if (i % 15 === 0) await new Promise(r => setTimeout(r));
  }
  if (!hist.size) return null;
  const body = [...hist].sort((a, b) => b[1] - a[1])[0][0];
  // 번호 붙은 세부 제목(1.1, 2.3.4 …): 본문 크기여도 하위 북마크로. 목차 줄(점선·끝 쪽번호)과 문장(마침표로 끝남)은 제외
  const NUM = /^(\d+(?:\.\d+)+)\.?\s+(\S.*)$/, TOPNUM = /^(\d+)\.?\s+\p{L}/u;
  const isSub = l => { const m = NUM.exec(l.t); return !!m && l.min >= body * 0.95 && /^\p{L}/u.test(m[2]) && !/\.{3,}|…|[.,;:]$/.test(l.t) && !/\s\d+$/.test(m[2]); };
  // 목차(Contents) 쪽은 북마크를 만들지 않는다: '목차/Contents' 제목이 있거나 쪽번호로 끝나는 줄이 많은 쪽
  const TOCH = /^(목\s*차|차\s*례|contents|table\s+of\s+contents)$/i, TOCN = /(\.{2,}|…|·{2,}|\s)\s*\d{1,4}$/, LEAD = /(\.{3,}|…|·{3,})\s*\d{1,4}$/;
  const pgs = new Map(); for (const l of lines) { const t = l.t.replace(/\s+/g, ' ').trim(), s = pgs.get(l.page) || { n: 0, toc: 0, head: false }; s.n++; if (t.length > 3 && TOCN.test(t)) s.toc++; if (TOCH.test(t)) s.head = true; pgs.set(l.page, s); }
  const tocPg = new Set([...pgs].filter(([, s]) => s.head || (s.toc >= 5 && s.toc >= s.n * 0.4)).map(([p]) => p));
  let cand = lines.map(l => ({ ...l, t: l.t.replace(/\s+/g, ' ').trim() })).filter(l => !tocPg.has(l.page) && !LEAD.test(l.t) && l.t.length >= 2 && l.t.length <= 80 && /\p{L}/u.test(l.t) && (l.min >= body * 1.2 || isSub(l)));
  // 여러 쪽에 반복되는 머리글·바닥글은 제외
  const freq = new Map(); for (const l of cand) freq.set(l.t, (freq.get(l.t) || new Set()).add(l.page));
  cand = cand.filter(l => freq.get(l.t).size <= Math.max(2, S.pages.length * 0.3));
  // 같은 크기로 이어지는 두 줄 제목은 하나로 (번호로 시작하는 줄은 새 제목)
  const merged = [];
  for (const l of cand) { const m = merged[merged.length - 1]; if (m && !NUM.test(l.t) && m.page === l.page && m.min === l.min && m.y - l.y > 0 && m.y - l.y < l.min * 1.8) { m.t += ' ' + l.t; m.y = l.y; } else merged.push(l); }
  const tiers = [...new Set(merged.filter(l => l.min >= body * 1.2).map(l => l.min))].sort((a, b) => b - a).slice(0, 2);
  const picked = merged.filter(l => tiers.includes(l.min) || isSub(l));
  if (!picked.length) return null;
  // 큰 제목=1단계, 다음 크기=2단계, 번호 제목은 번호 앞부분이 같은 제목(1.1.1 → 1.1 → 1) 아래로
  let added = 0, l1 = null, l2 = null; const byNum = new Map();
  for (const l of picked.slice(0, 400)) {
    const num = NUM.exec(l.t)?.[1], tier = tiers.indexOf(l.min), title = l.t.slice(0, 80);
    let parent;
    if (num && tier !== 0) { const pre = num.slice(0, num.lastIndexOf('.')); parent = byNum.get(pre) || (tier === 1 ? l1 : l2 || l1); }
    else parent = tier === 0 ? null : l1;
    const pid = parent?.id || null;
    let b = meta.bms.find(x => x.type === 'bm' && x.page === l.page && x.title === title && (x.parent || null) === pid);
    if (!b) { b = { id: uid(), type: 'bm', title, page: l.page, y: l.top, color: '#ff3b30', parent: pid, created: Date.now() }; meta.bms.push(b); added++; if (parent) parent.open = true; }
    if (tier === 0) { l1 = b; l2 = null; } else if (tier === 1) l2 = b;
    if (num) byNum.set(num, b); else { const t = TOPNUM.exec(l.t); if (t && tier >= 0) byNum.set(t[1], b); }
  }
  return added;
}
function removeBm(id, silent = false) {
  const bms = S.meta.bms, it = bms.find(b => b.id === id); if (!it) return;
  const kids = bms.filter(b => b.parent === id);
  if (kids.length && !silent && !confirm(`"${it.title}"과(와) 하위 북마크 ${kids.length}개를 삭제할까요?`)) return;
  const del = new Set([id]); let ch = true;
  while (ch) { ch = false; for (const b of bms) if (b.parent && del.has(b.parent) && !del.has(b.id)) { del.add(b.id); ch = true; } }
  S.meta.bms = bms.filter(b => !del.has(b.id)); bmsChanged();
}
function bmsChanged() { saveMeta(); renderBms(); updateFlags(); updateBmBtn(); }
function currentOutlineTitle() {
  if (!S.outline) return '';
  const flat = flatOutline().filter(o => o._idx != null && o._idx <= S.cur - 1); return flat.length ? flat[flat.length - 1].title : '';
}

/* ---------- sidebar: tabs & resizing ---------- */
function setTab(t, open = true) {
  S.tab = t; localStorage.tab = t;
  $('#sidehead span').textContent = { thumbs: '쪽 썸네일', bms: '북마크', outline: '목차', annots: '주석', search: '검색 결과', lib: '보관함' }[t] || '';
  $$('#tabs button,#rail button').forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  $$('.panel').forEach(p => p.classList.toggle('on', p.id === 'p-' + t)); syncTreeAll();
  if (open && document.body.classList.contains('sbhide')) toggleSide(true);
  if (t === 'lib') renderLib();
  if (t === 'thumbs') $(`.thumb[data-n="${S.cur}"]`)?.scrollIntoView({ block: 'center' });
  if (t === 'search' && open) openSearch();
}
$$('#tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
$$('#rail button').forEach(b => b.onclick = () => { if (b.dataset.tab === S.tab && !document.body.classList.contains('sbhide')) toggleSide(false); else setTab(b.dataset.tab); });
$('#btnSave2').onclick = () => $('#btnSave').click();
function toggleSide(force) {
  const hide = force === undefined ? !document.body.classList.contains('sbhide') : !force;
  document.body.classList.toggle('sbhide', hide); localStorage.sbhide = hide ? '1' : '0';
  if (S.doc && S.fit) setTimeout(() => setScale(S.scale, S.fit), 0);
}
$('#btnSide').onclick = () => toggleSide();
$('#btnSideHide').onclick = () => toggleSide(false);
// 사이드바 머리글의 +/− : 목차·북마크의 하위 항목을 한 번에 펼치거나 접는다
function bmParents() { return (S.meta?.bms || []).filter(b => b.type === 'folder' || S.meta.bms.some(x => x.parent === b.id)); }
function treePanel() { return $('.panel.on')?.id; }
// 맨 위 항목이 하나뿐이면(문서 제목 등) 그 아래가 메인 타이틀이므로 그 항목은 늘 펼쳐 둔다 → +/−는 하위 북마크만 펼치고 접는다
function bmWrap() { const bms = S.meta?.bms || [], w = []; let lvl = bms.filter(x => !x.parent); while (lvl.length === 1) { const k = bms.filter(x => x.parent === lvl[0].id); if (!k.length) break; w.push(lvl[0]); lvl = k; } return w; }
function olWrap() { const w = []; let ul = $('#p-outline .tree > ul'); while (ul?.children.length === 1) { const li = ul.firstElementChild, sub = li.querySelector(':scope > ul'); if (!sub) break; w.push(li); ul = sub; } return w; }
function olSet(open) { const w = olWrap(); for (const li of $$('#p-outline li')) { const sub = li.querySelector(':scope > ul'); if (!sub) continue; const o = open || w.includes(li); sub.hidden = !o; const c = li.querySelector(':scope > .item .caret'); c?.classList.toggle('closed', !o); c?.setAttribute('aria-expanded', o); } }
function treeAllOpen() {
  if (treePanel() === 'p-bms') { const w = bmWrap(); return bmParents().some(b => b.open && !w.includes(b)); }
  const w = olWrap(); return $$('#p-outline li ul:not([hidden])').some(u => !w.includes(u.parentElement));
}
function syncTreeAll() {
  const b = $('#btnTreeAll'), p = treePanel(); b.hidden = p !== 'p-outline' && p !== 'p-bms'; const o = treeAllOpen(), t = o ? '하위 북마크 모두 접기' : '하위 북마크 모두 펼치기';
  b.innerHTML = iconSvg(o ? 'minus' : 'plus'); b.setAttribute('aria-label', t); b.title = t;
}
$('#btnTreeAll').onclick = () => {
  const open = !treeAllOpen();
  if (treePanel() === 'p-bms') { if (!S.meta) return; const w = bmWrap(); bmParents().forEach(b => b.open = open || w.includes(b)); bmsChanged(); }
  else olSet(open);
  syncTreeAll();
};
for (const id of ['#p-outline', '#p-bms']) $(id).addEventListener('click', () => setTimeout(syncTreeAll, 0)); // 개별 펼침·접기 뒤에도 아이콘을 맞춘다
$('#sideHandle').onclick = () => toggleSide(true);
// 좁은 화면에서 사이드바가 문서 위에 떠 있을 때 문서를 누르면 닫기
viewer().addEventListener('pointerdown', () => { if (innerWidth <= 760 && !document.body.classList.contains('sbhide')) toggleSide(false); });
if (localStorage.sbhide !== '0') document.body.classList.add('sbhide'); // 기본: 사이드바 숨김(문서 최대화)
const SB_DEF = 240;
function setSbw(w, persist = true) {
  w = clamp(Math.round(w), 180, Math.max(220, Math.min(innerWidth * 0.7, 700)));
  document.documentElement.style.setProperty('--sbw', w + 'px'); if (persist) localStorage.sbw = w; return w;
}
setSbw(+localStorage.sbw || SB_DEF, false);
const rz = $('#resizer');
rz.addEventListener('pointerdown', e => {
  e.preventDefault(); rz.setPointerCapture(e.pointerId); rz.classList.add('drag');
  const left = $('#main').getBoundingClientRect().left;
  const mv = ev => setSbw(ev.clientX - left, false);
  const up = () => { rz.classList.remove('drag'); rz.removeEventListener('pointermove', mv); rz.removeEventListener('pointerup', up); rz.removeEventListener('pointercancel', up); setSbw(parseFloat(getComputedStyle($('#side')).width)); if (S.doc && S.fit) setScale(S.scale, S.fit); };
  rz.addEventListener('pointermove', mv); rz.addEventListener('pointerup', up); rz.addEventListener('pointercancel', up);
});
rz.addEventListener('dblclick', () => { setSbw(SB_DEF); if (S.doc && S.fit) setScale(S.scale, S.fit); });
rz.addEventListener('keydown', e => {
  const cur = parseFloat(getComputedStyle($('#side')).width);
  if (e.key === 'ArrowLeft') { setSbw(cur - 16); e.preventDefault(); } else if (e.key === 'ArrowRight') { setSbw(cur + 16); e.preventDefault(); } else if (e.key === 'Home' || e.key === 'Enter') { setSbw(SB_DEF); e.preventDefault(); }
});

/* ---------- sidebar: outline (PDF 내장 목차) ---------- */
async function destInfo(dest) {
  try {
    if (typeof dest === 'string') dest = await S.doc.getDestination(dest);
    if (!Array.isArray(dest)) return null;
    const ref = dest[0]; const idx = typeof ref === 'object' ? await S.doc.getPageIndex(ref) : ref;
    let y = null; const k = dest[1]?.name;
    if (k === 'XYZ') y = dest[3]; else if (k === 'FitH' || k === 'FitBH') y = dest[2];
    return { idx, y };
  } catch { return null; }
}
function flatOutline(list = S.outline, out = []) { for (const o of list || []) { out.push(o); flatOutline(o.items, out); } return out; }
async function loadOutline() {
  const doc = S.doc; renderOutline(); // 불러오는 동안 이전 탭의 목차가 남지 않게 바로 비운다
  let ol; try { ol = await doc.getOutline(); } catch { ol = null; }
  if (doc !== S.doc) { const t = tabs.find(x => x.doc === doc); if (t) t.outline = ol; return; } // 그사이 다른 탭으로 바뀌었으면 그 문서 탭에만 저장
  S.outline = ol;
  renderOutline();
  if (S.outline?.length && S.tab === 'bms' && !S.meta.bms.length && !localStorage.tab) setTab('outline', false);
  for (const o of flatOutline()) { if (doc !== S.doc) return; const d = await destInfo(o.dest); if (d) { o._idx = d.idx; o._y = d.y; } }
  updateOutlineActive();
}
function renderOutline() {
  const root = $('#p-outline'); root.replaceChildren();
  if (!S.outline?.length) { root.append(el('div', { class: 'hint', text: '이 문서에는 목차(북마크)가 없습니다. 북마크 탭에서 직접 만들 수 있습니다.' })); return; }
  const build = list => {
    const ul = el('ul');
    for (const o of list) {
      const li = el('li'), has = o.items?.length;
      const row = el('div', { class: 'item' });
      const caret = el('button', { class: 'caret closed', 'aria-label': '펼치기/접기', 'aria-expanded': 'false' }); if (has) caret.innerHTML = iconSvg('chevD'); else caret.hidden = true;
      const lbl = el('button', { class: 'lbl', onclick: async () => { if (has) caret.click(); const d = o._idx != null ? { idx: o._idx, y: o._y } : await destInfo(o.dest); if (d) gotoPage(d.idx + 1, d.y); else if (o.url) toast('외부 링크는 열지 않습니다'); } }, el('b', { text: o.title || '(제목 없음)' }));
      o._row = row; row.append(lbl, caret); li.append(row);
      if (has) { const sub = build(o.items); sub.hidden = true; li.append(sub); caret.onclick = e => { e?.stopPropagation(); sub.hidden = !sub.hidden; caret.classList.toggle('closed', sub.hidden); caret.setAttribute('aria-expanded', !sub.hidden); }; }
      ul.append(li);
    }
    return ul;
  };
  const bar = el('div', { class: 'bar2' }, el('button', { text: '모두 펼치기', onclick: () => $$('#p-outline ul[hidden]').forEach(u => { u.hidden = false; $$('.caret', u.parentElement).forEach(c => { c.classList.remove('closed'); c.setAttribute('aria-expanded', true); }); }) }), el('button', { text: '모두 접기', onclick: () => { $$('#p-outline li ul').forEach(u => u.hidden = true); $$('#p-outline .caret').forEach(c => { c.classList.add('closed'); c.setAttribute('aria-expanded', false); }); } }));
  root.append(bar, el('div', { class: 'tree' }, build(S.outline))); olSet(false); syncTreeAll(); // 메인 타이틀은 처음부터 보이게
}
function updateOutlineActive() {
  if (!S.outline) return;
  let act = null; for (const o of flatOutline()) if (o._idx != null && o._idx <= S.cur - 1) act = o;
  for (const o of flatOutline()) o._row?.classList.toggle('act', o === act);
}

/* ---------- sidebar: user bookmarks ---------- */
function renderBms() {
  const root = $('#p-bms'); root.replaceChildren(); syncTreeAll();
  if (!S.doc) { root.append(el('div', { class: 'hint', text: '문서를 열면 북마크를 만들 수 있습니다.' })); return; }
  const auto = el('button', { class: 'autobm', title: '문서의 제목·소제목을 찾아 북마크를 만듭니다 (비행 패키지는 CFP PLAN·NOTAM 등 섹션별)', onclick: autoBookmarks });
  auto.innerHTML = iconSvg('autobm') + '<span>자동 북마크</span>';
  const plus = el('button', { class: 'bmplus', 'aria-label': '현재 쪽 북마크', title: '현재 쪽 북마크 (Ctrl+B)', onclick: () => { const ex = S.meta.bms.find(b => b.type === 'bm' && b.page === S.cur); if (ex) { toast('이미 북마크된 쪽입니다'); startRename(ex.id); } else addBm(); } });
  plus.innerHTML = iconSvg('plus');
  root.append(el('div', { class: 'bmhead' }, auto, plus));
  const bms = S.meta.bms;
  if (!bms.length) root.append(el('div', { class: 'hint', text: '북마크가 없습니다. 위 버튼으로 자동 생성하거나, + 로 현재 쪽을 추가하세요. 항목을 끌면 순서를 바꿀 수 있습니다.' }));
  const build = pid => {
    const ul = el('ul');
    for (const b of bms.filter(x => (x.parent || null) === pid)) {
      const li = el('li'), row = el('div', { class: 'item' + (b.type === 'folder' ? ' isfolder' : ''), draggable: 'true', 'data-id': b.id });
      if (b.type === 'bm' && b.page === S.cur) row.classList.add('act');
      if (b.id === S.bmSel) row.classList.add('sel');
      const kids = bms.filter(x => x.parent === b.id).length;
      const lbl = el('button', { class: 'lbl', onclick: () => { S.bmSel = b.id; $$('#p-bms .tree .item').forEach(r => r.classList.toggle('sel', r.dataset.id === String(b.id))); if (b.type === 'folder') { b.open = !b.open; bmsChanged(); } else { goBm(b); if (kids) { b.open = !b.open; bmsChanged(); } } }, ondblclick: () => startRename(b.id) },
        el('b', { text: b.title || '(이름 없음)' }));
      row.append(lbl);
      if (kids || b.type === 'folder') {
        const car = el('button', { class: 'caret', 'aria-label': b.open ? '접기' : '펼치기', 'aria-expanded': !!b.open, onclick: () => { b.open = !b.open; bmsChanged(); } });
        car.innerHTML = iconSvg('chevD'); car.classList.toggle('closed', !b.open); row.append(car);
      }
      row.addEventListener('contextmenu', e => { e.preventDefault(); bmMenu(b, e.clientX, e.clientY); });
      let lp = 0;
      row.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; const x = e.clientX, y = e.clientY; lp = setTimeout(() => bmMenu(b, x, y), 600); });
      ['pointerup', 'pointercancel', 'pointermove', 'dragstart'].forEach(t => row.addEventListener(t, () => clearTimeout(lp)));
      li.append(row);
      if ((b.type === 'folder' || kids) && b.open) li.append(build(b.id));
      ul.append(li);
      row.addEventListener('dragstart', e => { S.drag = b.id; e.dataTransfer.setData('text/plain', b.id); e.dataTransfer.effectAllowed = 'move'; });
      row.addEventListener('dragend', () => { S.drag = null; $$('.item[class*=drop]').forEach(r => r.classList.remove('dropbefore', 'dropafter', 'dropinside')); });
      row.addEventListener('dragover', e => { if (!S.drag || S.drag === b.id) return; e.preventDefault(); const z = dropZone(e, row, b); row.classList.remove('dropbefore', 'dropafter', 'dropinside'); row.classList.add('drop' + z); });
      row.addEventListener('dragleave', () => row.classList.remove('dropbefore', 'dropafter', 'dropinside'));
      row.addEventListener('drop', e => { e.preventDefault(); const z = dropZone(e, row, b); row.classList.remove('dropbefore', 'dropafter', 'dropinside'); moveBm(S.drag, b.id, z); });
    }
    return ul;
  };
  root.append(el('div', { class: 'tree' }, build(null)));
  if (S.renaming) { const inp = $(`.item[data-id="${S.renaming}"] .lbl b`); if (inp) editInline(inp, S.renaming); }
}
function bmMenu(b, x, y) {
  const m = $('#vmenu'); m.replaceChildren();
  const act = (t, fn) => el('button', { role: 'menuitem', onclick: () => { m.hidden = true; fn(); } }, t);
  m.append(act('이름 변경', () => startRename(b.id)), act('위로 이동', () => shiftBm(b.id, -1)), act('아래로 이동', () => shiftBm(b.id, 1)),
    ...(b.type === 'bm' ? [act('색상 바꾸기', () => { const i = COLORS.indexOf(b.color); b.color = COLORS[(i + 1) % COLORS.length]; bmsChanged(); })] : []),
    act('삭제', () => removeBm(b.id)));
  m.hidden = false; m.style.left = Math.min(x, innerWidth - m.offsetWidth - 8) + 'px'; m.style.top = Math.min(y, innerHeight - m.offsetHeight - 8) + 'px'; m.style.right = 'auto';
}
function dropZone(e, row, b) { const r = row.getBoundingClientRect(), f = (e.clientY - r.top) / r.height; if (b.type === 'folder') return f < .25 ? 'before' : f > .75 ? 'after' : 'inside'; return f < .5 ? 'before' : 'after'; }
function moveBm(id, targetId, zone) {
  const arr = S.meta.bms, it = arr.find(b => b.id === id), t = arr.find(b => b.id === targetId); if (!it || !t || it === t) return;
  let c = t; while (c) { if (c.id === it.id) return; c = arr.find(b => b.id === c.parent); }
  arr.splice(arr.indexOf(it), 1);
  if (zone === 'inside') { it.parent = t.id; t.open = true; arr.push(it); }
  else { it.parent = t.parent || null; const i = arr.indexOf(t); arr.splice(zone === 'before' ? i : i + 1, 0, it); }
  bmsChanged();
}
function shiftBm(id, dir) {
  const arr = S.meta.bms, it = arr.find(b => b.id === id), sibs = arr.filter(b => (b.parent || null) === (it.parent || null)), i = sibs.indexOf(it), o = sibs[i + dir];
  if (!o) return; const a = arr.indexOf(it), b = arr.indexOf(o); [arr[a], arr[b]] = [arr[b], arr[a]]; bmsChanged();
}
function startRename(id) { S.renaming = id; renderBms(); }
function editInline(node, id) {
  const b = S.meta.bms.find(x => x.id === id); S.renaming = null; if (!b) return;
  const inp = el('input', { type: 'text', 'aria-label': '북마크 이름', value: b.title });
  inp.className = 'binp'; (node.closest('.lbl') || node).replaceWith(inp); inp.focus(); inp.select();
  let done = false;
  const fin = ok => { if (done) return; done = true; if (ok) { b.title = inp.value.trim() || b.title; bmsChanged(); } else renderBms(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') fin(true); else if (e.key === 'Escape') fin(false); e.stopPropagation(); });
  inp.addEventListener('blur', () => fin(true)); inp.addEventListener('click', e => e.stopPropagation());
  inp.closest('.item')?.setAttribute('draggable', 'false');
}

/* ---------- sidebar: thumbnails ---------- */
function buildThumbs() {
  const root = $('#p-thumbs'); root.replaceChildren();
  const W = 120, io = new IntersectionObserver(es => es.forEach(async en => {
    if (!en.isIntersecting) return; const t = en.target; io.unobserve(t); const p = S.pages[+t.dataset.n - 1]; if (!p) return;
    const vp = p.obj.getViewport({ scale: W / p.obj.getViewport({ scale: 1 }).width, rotation: (p.obj.rotate + S.rot) % 360 }), dpr = Math.min(devicePixelRatio || 1, 2);
    const c = document.createElement('canvas'); c.width = vp.width * dpr; c.height = vp.height * dpr; c.style.width = vp.width + 'px'; c.style.height = vp.height + 'px';
    try { await p.obj.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null, background: '#fff' }).promise; t.querySelector('.ph')?.replaceWith(c); } catch { }
  }), { root, rootMargin: '300px' });
  for (const p of S.pages) {
    const v = p.obj.getViewport({ scale: 1 }), h = Math.round(W * v.height / v.width);
    const t = el('button', { class: 'thumb' + (p.num === S.cur ? ' act' : ''), 'data-n': p.num, 'aria-label': p.num + '쪽으로 이동', onclick: () => gotoPage(p.num) }, el('div', { class: 'ph', style: `width:${W}px;height:${h}px;background:#fff8` }), el('span', { text: p.num }));
    root.append(t); io.observe(t);
  }
}

/* ---------- sidebar: annotation list ---------- */
function renderAnnList() {
  const root = $('#p-annots'); root.replaceChildren();
  if (!S.doc) { root.append(el('div', { class: 'hint', text: '문서를 열면 주석 목록이 표시됩니다.' })); return; }
  const yOf = a => a.rects?.[0]?.[3] ?? a.pt?.[1] ?? a.pts?.[0]?.[1] ?? a.p1?.[1] ?? 0;
  const list = [...S.meta.annots].sort((a, b) => a.page - b.page || yOf(b) - yOf(a));
  root.append(el('div', { class: 'bar2' }, el('button', { text: '주석 JSON 내보내기', onclick: exportJson }), el('button', { text: '가져오기', onclick: () => $('#jsonIn').click() })));
  if (!list.length) { root.append(el('div', { class: 'hint', text: '주석이 없습니다. 위 도구 모음에서 형광펜·밑줄·메모·펜을 사용하세요.' })); return; }
  let lastPage = 0;
  for (const a of list) {
    if (a.page !== lastPage) { root.append(el('div', { class: 'grphead', text: a.page + '쪽' })); lastPage = a.page; }
    const y = yOf(a);
    root.append(el('div', { class: 'item' },
      el('span', { class: 'dot', style: `background:${a.color};background-clip:content-box` }),
      el('button', { class: 'lbl', onclick: () => { gotoPage(a.page, y); const d = S.pages[a.page - 1].div; d.classList.add('flash'); setTimeout(() => d.classList.remove('flash'), 1200); } },
        el('b', { text: a.text || a.quote || TYPE_LABEL[a.type] }), el('small', { text: TYPE_LABEL[a.type] + (a.text && a.quote ? ' · ' + a.quote.slice(0, 40) : '') })),
      el('div', { class: 'acts' }, el('button', { class: 'mini', 'aria-label': '편집', text: '✎', onclick: ev => openPop(a, ev.clientX, ev.clientY) }), el('button', { class: 'mini', 'aria-label': '삭제', text: '✕', onclick: () => deleteAnn(a.id) }))));
  }
}
function exportJson() {
  const data = { app: 'pdfreader', version: 1, name: S.meta.name, annots: S.meta.annots, bms: S.meta.bms };
  download(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }), S.meta.name.replace(/\.pdf$/i, '') + '.notes.json');
}
const jsonIn = el('input', { type: 'file', accept: '.json,application/json', id: 'jsonIn', hidden: true }); document.body.append(jsonIn);
jsonIn.onchange = async () => {
  const f = jsonIn.files[0]; jsonIn.value = ''; if (!f || !S.doc) return;
  try {
    const d = JSON.parse(await f.text()); if (d.app !== 'pdfreader') throw 0;
    const ids = new Set(S.meta.annots.map(a => a.id)), bids = new Set(S.meta.bms.map(a => a.id));
    const na = (d.annots || []).filter(a => !ids.has(a.id) && a.page <= S.pages.length), nb = (d.bms || []).filter(a => !bids.has(a.id));
    S.meta.annots.push(...na); S.meta.bms.push(...nb);
    annsChanged(na.map(a => a.page)); bmsChanged(); toast(`가져옴: 주석 ${na.length}, 북마크 ${nb.length}`);
  } catch { toast('올바른 주석 파일이 아닙니다'); }
};

/* ---------- search ---------- */
// 북마크 이동: 제목에 해당하는 글자 줄(없으면 쪽 위)을 화면 상단에 약간의 여백을 두고 맞춘다
function bmPattern(b) {
  const rule = AUTO_BM.find(r => r.label === b.title); if (rule) return rule.pattern;
  if (!b.parent) return null;
  if (b.title === 'Vertical Cross-Section') return /VERTICAL\s+CROSS[\s-]*SECTION/i;
  const m = /^(.*(?:DEP|DEST|ALTN|ERA|EDTO|REFILE|FIR)) ([A-Z]{3,4})$/.exec(b.title); // "[ERA] RKPC" 형식의 하위 북마크
  return m ? new RegExp('\\[\\s*' + m[1].replace(/ /g, '\\s*') + '\\s*\\]\\s*' + m[2] + '\\b', 'i') : null;
}
async function goBm(b) {
  const doc = S.doc, p = S.pages[b.page - 1]; if (!p) return;
  // COPY OF ATS 제목 줄은 쪽 아래에 있어서, 루트 북마크는 쪽 맨 위를 보여 준다.
  const re = b.title === 'COPY OF ATS' && !b.parent ? null : bmPattern(b); let y = b.y ?? null; // 제목·소제목 자동 북마크는 그 줄 위치(y)를 기억
  if (re) {
    const items = (await p.obj.getTextContent()).items; if (S.doc !== doc) return;
    let text = ''; const ends = items.map(x => (text += x.str + (x.hasEOL ? ' ' : '')).length);
    const m = re.exec(text), it = m && items[ends.findIndex(n => n > m.index)];
    if (it) y = it.transform[5] + (it.height || 10);
  }
  gotoPage(b.page, y, false, true);
}
async function pageText(i) {
  if (S.texts[i] !== undefined) return S.texts[i];
  const tc = await S.pages[i].obj.getTextContent();
  return S.texts[i] = tc.items.map(x => x.str + (x.hasEOL ? ' ' : '')).join('');
}
async function runSearch(q) {
  if (!S.doc) return; q = q.trim(); S.query = q; const tok = ++S.searchTok; S.results = []; S.resIdx = -1;
  for (const p of S.pages) if (p.rendered) markHits(p);
  const root = $('#p-search'); if (q) setTab('search', false); setCnt(q ? '검색 중…' : '');
  if (!q) { root.replaceChildren(el('div', { class: 'hint', text: '검색어를 입력하세요.' })); return; }
  const lq = q.toLowerCase(), prog = el('div', { class: 'stat', text: '검색 중…' }), list = el('div');
  root.replaceChildren(prog, list);
  for (let i = 0; i < S.pages.length; i++) {
    if (tok !== S.searchTok) return;
    const t = await pageText(i), lt = t.toLowerCase(); let pos = 0, n = 0;
    while ((pos = lt.indexOf(lq, pos)) >= 0 && S.results.length < 2000) {
      const r = { page: i + 1, n: n++ }; S.results.push(r);
      const idx = S.results.length - 1;
      list.append(el('button', { class: 'item lbl hit', onclick: () => goResult(idx) }, el('b', { text: (pos > 25 ? '…' : '') + t.slice(Math.max(0, pos - 25), pos + q.length + 40) }), el('small', { text: (i + 1) + '쪽' })));
      pos += lq.length;
    }
    if (i % 20 === 0) { prog.textContent = `검색 중… ${i + 1}/${S.pages.length}쪽 · ${S.results.length}건`; await new Promise(r => setTimeout(r)); }
  }
  prog.textContent = S.results.length ? `${S.results.length}건 (Enter: 다음, Shift+Enter: 이전)` : '결과가 없습니다.';
  setCnt(S.results.length ? '' : '결과 없음');
  if (S.results.length) goResult(0);
}
const setCnt = t => { $('#searchCnt').textContent = t; };
function goResult(i) {
  if (!S.results.length) return; S.resIdx = (i + S.results.length) % S.results.length; const r = S.results[S.resIdx]; setCnt(`${S.resIdx + 1} / ${S.results.length}`);
  $$('#p-search .item').forEach((e, k) => e.classList.toggle('act', k === S.resIdx));
  gotoPage(r.page); setTimeout(() => { for (const p of S.pages) if (p.rendered) markHits(p); $('.hit.cur')?.scrollIntoView({ block: 'center', inline: 'nearest' }); }, 250);
}
function markHits(p) {
  const q = S.query.toLowerCase(); let k = 0; const cur = S.results[S.resIdx];
  for (const s of $$('span:not(.markedContent)', p.text)) {
    if (s.dataset.t != null) { s.textContent = s.dataset.t; delete s.dataset.t; } // 이전 검색 표시 되돌리기
    const t = s.textContent, lo = t.toLowerCase(), hit = !!q && lo.includes(q);
    s.classList.toggle('hit', hit); s.classList.toggle('cur', hit && !!cur && cur.page === p.num && k === cur.n);
    if (!hit) continue; k++;
    // 줄 전체가 아니라 검색어 부분만 <mark>로 감싸 표시
    s.dataset.t = t; const parts = []; let i = 0, j;
    while ((j = lo.indexOf(q, i)) >= 0) { if (j > i) parts.push(t.slice(i, j)); parts.push(el('mark', { class: 'hm', text: t.slice(j, j + q.length) })); i = j + q.length; }
    if (i < t.length) parts.push(t.slice(i)); s.replaceChildren(...parts);
  }
}
$('#searchIn').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.value.trim() === S.query && S.results.length) goResult(S.resIdx + (e.shiftKey ? -1 : 1)); else runSearch(e.target.value);
});
$('#searchIn').addEventListener('search', e => { if (!e.target.value) runSearch(''); });
{ const inp = $('#searchIn'), clr = $('#searchClr'), sync = () => { clr.hidden = !inp.value; };
  inp.addEventListener('input', sync); new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] }); // 검색을 닫으면 값이 비워지므로 ✕도 숨김
  clr.addEventListener('pointerdown', e => e.preventDefault()); // 입력칸이 포커스를 잃어 키보드가 내려가지 않게
  clr.addEventListener('click', () => { inp.value = ''; sync(); if (S.doc && (S.query || S.results.length)) runSearch(''); setCnt(''); inp.focus(); }); }

/* ---------- library (보관함) ---------- */
async function renderLib() {
  const root = $('#p-lib'); root.replaceChildren();
  const metas = (await dbAll('meta')).sort((a, b) => b.opened - a.opened);
  root.append(el('div', { class: 'bar2' }, el('button', { text: 'PDF 열기', onclick: () => $('#fileIn').click() })));
  if (!metas.length) root.append(el('div', { class: 'hint', text: '열어 본 문서가 여기에 보관되어 오프라인에서도 다시 열 수 있습니다.' }));
  for (const m of metas) {
    root.append(el('div', { class: 'item libitem' + (m.id === S.id ? ' act' : '') },
      el('button', { class: 'lbl', onclick: () => openFromLibrary(m.id) }, el('b', { text: m.name }), el('small', { text: `${fmtSize(m.size)} · ${m.lastPage}쪽까지 · 주석 ${m.annots?.length || 0} · 북마크 ${m.bms?.filter(b => b.type === 'bm').length || 0}` })),
      el('div', { class: 'acts', style: 'display:flex' }, el('button', { class: 'mini', 'aria-label': '삭제', text: '✕', onclick: async () => { if (!confirm(`"${m.name}"과(와) 이 문서의 주석·북마크를 이 기기에서 삭제할까요?\n(되돌릴 수 없음)`)) return; const tb = tabs.find(x => x.id === m.id); if (tb) closeTab(tb); await dbDel('files', m.id); await dbDel('meta', m.id); renderLib(); } }))));
  }
  const st = el('div', { class: 'stat' });
  root.append(st);
  try {
    const est = await navigator.storage.estimate(), persisted = await navigator.storage.persisted?.();
    st.textContent = `사용 중 ${fmtSize(est.usage)} / 허용 ${fmtSize(est.quota)} · 영구 저장: ${persisted ? '예' : '아니오 (브라우저가 공간 부족 시 삭제할 수 있음. iOS는 홈 화면에 추가하세요)'}`;
  } catch { st.textContent = ''; }
}

/* ---------- export PDF (주석·북마크를 PDF 표준 형식으로 기록) ---------- */
function download(blob, name) { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
async function exportPdf() {
  if (!S.doc) return;
  toast('PDF 만드는 중…');
  try {
    const rec = await dbGet('files', S.id), bytes = await rec.blob.arrayBuffer();
    const { PDFDocument, PDFName, PDFHexString, PDFNumber, PDFDict, PDFString } = PDFLib;
    const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false }), ctx = pdf.context, pages = pdf.getPages();
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    // 다른 뷰어(미리보기·PDF Expert 등)에서도 그대로 보이도록 주석마다 모양(Appearance Stream)을 함께 기록
    const f2 = n => (+n).toFixed(2);
    const makeAp = (an, rect) => {
      const [r, g, b] = rgb(an.color).map(f2), al = alphaOf(an); let c = '', gs = null;
      if (an.type === 'hl') { c = `/GS gs ${r} ${g} ${b} rg\n` + an.rects.map(([x1, y1, x2, y2]) => `${f2(x1)} ${f2(y1)} ${f2(x2 - x1)} ${f2(y2 - y1)} re f`).join('\n'); gs = { Type: 'ExtGState', CA: al, ca: al, BM: 'Multiply' }; }
      else if (an.type === 'ul' || an.type === 'st') c = `${r} ${g} ${b} RG 1.2 w\n` + an.rects.map(([x1, y1, x2, y2]) => { const y = an.type === 'ul' ? y1 + (y2 - y1) * 0.12 : (y1 + y2) / 2; return `${f2(x1)} ${f2(y)} m ${f2(x2)} ${f2(y)} l S`; }).join('\n');
      else if (an.type === 'ink') c = `${r} ${g} ${b} RG ${an.width} w 1 J 1 j\n` + an.pts.map((q, i) => `${f2(q[0])} ${f2(q[1])} ${i ? 'l' : 'm'}`).join(' ') + ' S';
      else if (an.type === 'rect') { const [x1, y1] = an.p1, [x2, y2] = an.p2; c = `${r} ${g} ${b} RG ${an.width} w\n${f2(Math.min(x1, x2))} ${f2(Math.min(y1, y2))} ${f2(Math.abs(x2 - x1))} ${f2(Math.abs(y2 - y1))} re S`; }
      else if (an.type === 'ellipse') {
        const [x1, y1] = an.p1, [x2, y2] = an.p2, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, rx = Math.abs(x2 - x1) / 2, ry = Math.abs(y2 - y1) / 2, k = 0.5523;
        const P = (...v) => v.map(f2).join(' ');
        c = `${r} ${g} ${b} RG ${an.width} w\n${P(cx + rx, cy)} m ${P(cx + rx, cy + k * ry, cx + k * rx, cy + ry, cx, cy + ry)} c ${P(cx - k * rx, cy + ry, cx - rx, cy + k * ry, cx - rx, cy)} c ${P(cx - rx, cy - k * ry, cx - k * rx, cy - ry, cx, cy - ry)} c ${P(cx + k * rx, cy - ry, cx + rx, cy - k * ry, cx + rx, cy)} c S`;
      } else if (an.type === 'line') { const [x1, y1] = an.p1, [x2, y2] = an.p2; c = `${r} ${g} ${b} RG ${an.width} w 1 J\n${f2(x1)} ${f2(y1)} m ${f2(x2)} ${f2(y2)} l S`;
      } else if (an.type === 'arrow') {
        const [x1, y1] = an.p1, [x2, y2] = an.p2, ang = Math.atan2(y2 - y1, x2 - x1), hl = Math.max(8, an.width * 4.5), h = t => [x2 - hl * Math.cos(ang + t), y2 - hl * Math.sin(ang + t)];
        const a1 = h(0.45), a2 = h(-0.45);
        c = `${r} ${g} ${b} RG ${an.width} w 1 J 1 j\n${f2(x1)} ${f2(y1)} m ${f2(x2)} ${f2(y2)} l S\n${f2(a1[0])} ${f2(a1[1])} m ${f2(x2)} ${f2(y2)} l ${f2(a2[0])} ${f2(a2[1])} l S`;
      } else return null;
      if (an.type !== 'hl' && al < 1) { c = '/GS gs\n' + c; gs = { Type: 'ExtGState', CA: al, ca: al }; }
      return ctx.register(ctx.stream(c, { Type: 'XObject', Subtype: 'Form', BBox: rect, Resources: gs ? { ExtGState: { GS: gs } } : {} }));
    };
    for (const a of S.meta.annots) {
      const pg = pages[a.page - 1]; if (!pg) continue;
      const d = { Type: 'Annot', F: 4, C: rgb(a.color), T: PDFHexString.fromText('PDF 리더') };
      if (a.text) d.Contents = PDFHexString.fromText(a.text);
      if (a.type === 'hl' || a.type === 'ul' || a.type === 'st') {
        d.Subtype = { hl: 'Highlight', ul: 'Underline', st: 'StrikeOut' }[a.type];
        d.QuadPoints = a.rects.flatMap(([x1, y1, x2, y2]) => [x1, y2, x2, y2, x1, y1, x2, y1]);
        d.Rect = [Math.min(...a.rects.map(r => r[0])), Math.min(...a.rects.map(r => r[1])), Math.max(...a.rects.map(r => r[2])), Math.max(...a.rects.map(r => r[3]))];
      } else if (a.type === 'ink') {
        const xs = a.pts.map(p => p[0]), ys = a.pts.map(p => p[1]), w = a.width;
        d.Subtype = 'Ink'; d.InkList = [a.pts.flat()]; d.BS = { W: w };
        d.Rect = [Math.min(...xs) - w, Math.min(...ys) - w, Math.max(...xs) + w, Math.max(...ys) + w];
      } else if (a.type === 'rect' || a.type === 'ellipse' || a.type === 'arrow' || a.type === 'line') {
        const [x1, y1] = a.p1, [x2, y2] = a.p2, w = a.width; d.BS = { W: w };
        d.Rect = [Math.min(x1, x2) - w, Math.min(y1, y2) - w, Math.max(x1, x2) + w, Math.max(y1, y2) + w];
        if (a.type === 'arrow' || a.type === 'line') { d.Subtype = 'Line'; d.L = [x1, y1, x2, y2]; d.LE = ['None', a.type === 'arrow' ? 'OpenArrow' : 'None']; } else d.Subtype = a.type === 'rect' ? 'Square' : 'Circle';
      } else if (a.type === 'text') {
        const { w, h } = textBox(a); d.Subtype = 'FreeText'; d.Rect = [a.pt[0], a.pt[1] - h, a.pt[0] + w, a.pt[1]];
        d.DA = PDFString.of(`/${a.bold ? 'HeBo' : 'Helv'} ${a.size} Tf ${rgb(a.color).map(f2).join(' ')} rg`); if (a.bg) d.C = rgb(a.bg);
      } else { d.Subtype = 'Text'; d.Name = 'Note'; d.Rect = [a.pt[0], a.pt[1] - 20, a.pt[0] + 20, a.pt[1]]; if (!a.text) d.Contents = PDFHexString.fromText('메모'); }
      if (alphaOf(a) < 1) d.CA = alphaOf(a);
      const ap = makeAp(a, d.Rect); if (ap) d.AP = { N: ap };
      pg.node.addAnnot(ctx.register(ctx.obj(d)));
    }
    // 북마크 → 문서 개요(Outlines)
    const build = (pid, parentRef) => {
      const kids = S.meta.bms.filter(b => (b.parent || null) === pid); if (!kids.length) return null;
      const refs = kids.map(() => ctx.nextRef()); let total = 0;
      kids.forEach((b, i) => {
        const sub = b.type === 'folder' ? build(b.id, refs[i]) : null;
        const o = { Title: PDFHexString.fromText(b.title || '북마크'), Parent: parentRef };
        if (i > 0) o.Prev = refs[i - 1]; if (i < kids.length - 1) o.Next = refs[i + 1];
        if (b.type === 'bm' && pages[b.page - 1]) o.Dest = [pages[b.page - 1].ref, 'Fit'];
        if (sub) { o.First = sub.refs[0]; o.Last = sub.refs[sub.refs.length - 1]; o.Count = sub.count; }
        ctx.assign(refs[i], ctx.obj(o)); total += 1 + (sub ? sub.count : 0);
      });
      return { refs, count: total };
    };
    if (S.meta.bms.length) {
      const cat = pdf.catalog, oRef = cat.get(PDFName.of('Outlines')); let root = oRef && ctx.lookup(oRef, PDFDict);
      if (root) {
        const t = build(null, oRef);
        if (t) {
          const lastRef = root.get(PDFName.of('Last'));
          if (lastRef) { ctx.lookup(lastRef, PDFDict).set(PDFName.of('Next'), t.refs[0]); ctx.lookup(t.refs[0], PDFDict).set(PDFName.of('Prev'), lastRef); } else root.set(PDFName.of('First'), t.refs[0]);
          root.set(PDFName.of('Last'), t.refs[t.refs.length - 1]);
          const old = root.get(PDFName.of('Count')); root.set(PDFName.of('Count'), PDFNumber.of((old?.asNumber?.() || 0) + t.count));
        }
      } else {
        const rr = ctx.nextRef(), t = build(null, rr);
        if (t) { ctx.assign(rr, ctx.obj({ Type: 'Outlines', First: t.refs[0], Last: t.refs[t.refs.length - 1], Count: t.count })); cat.set(PDFName.of('Outlines'), rr); }
      }
    }
    const out = await pdf.save();
    download(new Blob([out], { type: 'application/pdf' }), S.meta.name.replace(/\.pdf$/i, '') + '_주석.pdf');
    toast('저장했습니다 (원본은 보관함에 그대로 있습니다)');
  } catch (e) { console.error(e); toast('PDF 저장 실패: ' + (e.message || e)); }
}
$('#btnSave').onclick = exportPdf;

/* ---------- open: buttons, drag & drop, keyboard ---------- */
$('#btnOpen').onclick = $('#btnOpen2').onclick = () => $('#fileIn').click();
const openMany = async files => { for (const f of files) { try { await openFile(f); } catch (e) { console.error(e); toast('열 수 없습니다: ' + (e?.message || e)); } } };
$('#fileIn').onchange = e => { const fs = [...e.target.files]; e.target.value = ''; openMany(fs); };
addEventListener('dragover', e => { if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); document.body.classList.add('dragover'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('dragover'); });
addEventListener('drop', e => { document.body.classList.remove('dragover'); const fs = [...(e.dataTransfer?.files || [])]; if (fs.length) { e.preventDefault(); openMany(fs); } });
document.addEventListener('keydown', e => {
  const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName), mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'o') { e.preventDefault(); $('#fileIn').click(); return; }
  if (mod && e.key.toLowerCase() === 'f') { e.preventDefault(); openSearch(); return; }
  if (mod && e.key === '.') { e.preventDefault(); toggleChrome(); return; }
  if (mod && e.key.toLowerCase() === 'b') { e.preventDefault(); toggleBm(); return; }
  if (mod && e.key === '\\') { e.preventDefault(); toggleSide(); return; }
  if (mod && (e.key === '=' || e.key === '+')) { e.preventDefault(); zoomStep(1); return; }
  if (mod && e.key === '-') { e.preventDefault(); zoomStep(-1); return; }
  if (mod && e.key === '0') { e.preventDefault(); setScale(S.scale, 'width'); return; }
  if (mod && e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && tabs.length > 1) { e.preventDefault(); const i = tabs.indexOf(activeTab); activateTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]); return; }
  if (mod && !inField && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && !inField && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if (e.key === 'Escape') { closePop(); hideSelBar(); if (S.tool) setTool(S.tool); return; }
  if (inField || mod || e.altKey || !S.doc) return;
  const k = e.key;
  const paged = isPaged(), v = viewer();
  if (k === 'ArrowRight' || k === 'ArrowLeft') {
    turn((k === 'ArrowRight' ? 1 : -1) * (rtlActive() ? -1 : 1)); e.preventDefault();
  } else if (paged && (k === 'PageDown' || k === ' ' && !e.shiftKey) && v.scrollTop + v.clientHeight >= v.scrollHeight - 4) { turn(1); e.preventDefault(); }
  else if (paged && (k === 'PageUp' || k === ' ' && e.shiftKey) && v.scrollTop <= 4) { turn(-1); e.preventDefault(); }
  else if (k === 'Home') { gotoPage(1); e.preventDefault(); } else if (k === 'End') { gotoPage(S.pages.length); e.preventDefault(); }
  else if (k === 'F11' || k.toLowerCase() === 'f' && !e.shiftKey) { toggleFullscreen(); e.preventDefault(); }
  else { const t = { h: 'hl', u: 'ul', s: 'st', n: 'note', p: 'ink', e: 'eraser', r: 'rect', o: 'ellipse', a: 'arrow', l: 'line', t: 'text' }[k.toLowerCase()]; if (t) setTool(t); }
});

/* ---------- 보기 방식 · 쪽 넘김 ---------- */
const isPaged = () => S.view === 'single' || S.view === 'spread'; // 'scroll'(연속), 'grid2'(2쪽 연속)는 스크롤 방식
const rtlActive = () => S.rtl && S.view === 'spread';
function groupOf(n) { // 화면에 함께 보이는 쪽 번호들
  const N = S.pages.length; n = clamp(n, 1, N);
  if (S.view !== 'spread') return [n];
  const a = S.cover ? (n === 1 ? 1 : (n % 2 === 0 ? n : n - 1)) : (n % 2 === 1 ? n : n - 1);
  const g = [a]; if (!(S.cover && a === 1) && a + 1 <= N) g.push(a + 1); return g;
}
function updateViewBtns() { const v = S.view === 'grid2' ? 'scroll' : S.view; $$('.vmodes [data-view]').forEach(b => { const on = !!S.doc && b.dataset.view === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
$$('.vmodes [data-view]').forEach(b => b.onclick = () => { if (b.dataset.view === 'spread') setSpread(S.cover); else setView(b.dataset.view); });
function applyView() {
  updateViewBtns();
  const paged = isPaged();
  document.body.classList.toggle('paged', paged);
  if (!S.el) return;
  S.el.classList.toggle('grid2', S.view === 'grid2'); S.el.classList.toggle('hscroll', S.view === 'hscroll'); document.body.classList.toggle('hs', S.view === 'hscroll'); document.body.classList.toggle('g2', S.view === 'grid2');
  S.el.classList.toggle('spread', S.view === 'spread'); S.el.classList.toggle('rtl', rtlActive());
  const grp = paged ? new Set(groupOf(S.cur)) : null;
  for (const p of S.pages) p.div.style.display = grp && !grp.has(p.num) ? 'none' : '';
}
function turn(dir) { // 한 화면(쪽 또는 펼침면)씩 넘김
  if (!S.doc) return;
  if (S.view === 'grid2') {
    const row = S.cur - (S.cur - 1) % 2, to = row + dir * 2;
    if (to < 1) { toast('첫 쪽입니다'); return; }
    if (to > S.pages.length) { toast('마지막 쪽입니다'); return; }
    gotoPage(to); return;
  }
  if (!isPaged()) { gotoPage(S.cur + dir); return; }
  const g = groupOf(S.cur);
  if (dir > 0 && g[g.length - 1] >= S.pages.length) { toast('마지막 쪽입니다'); return; }
  if (dir < 0 && g[0] <= 1) { toast('첫 쪽입니다'); return; }
  S.turnDir = dir; gotoPage(dir > 0 ? g[g.length - 1] + 1 : groupOf(g[0] - 1)[0]);
}
function setSpread(cover) { if (!S.doc) return; S.cover = cover; S.meta.cover = cover; if (S.view === 'spread') { saveMeta(); relayoutKeep(); } else setView('spread'); }
function relayoutKeep() { const n = S.cur; fitIfNeeded(); layout(); gotoPage(n); }
function setView(v) {
  if (!S.doc || S.view === v) return;
  S.view = v; S.meta.view = v; saveMeta(); relayoutKeep();
}
$('#zoneL').onclick = () => turn(rtlActive() ? 1 : -1);
$('#zoneR').onclick = () => turn(rtlActive() ? -1 : 1);
const applyEdge = () => document.body.classList.toggle('edge', S.edge);
applyEdge();

// 터치: 좌우 쓸기로 쪽 넘김, 두 손가락 핀치로 확대/축소
const touches = new Map(); let swipe = null;
viewer().addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch' || !S.doc) return;
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touches.size > 1) swipe = null;
  else if (touches.size === 1) swipe = { x: e.clientX, y: e.clientY };
});
const endTouch = e => {
  if (!touches.has(e.pointerId)) return; touches.delete(e.pointerId);
  if (swipe && touches.size === 0 && e.type === 'pointerup') {
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y, v = viewer(); swipe = null;
    if (isPaged() && !S.tool && !getSelection().toString() && Math.abs(dx) > 70 && Math.abs(dy) < 50 && Math.abs(dx) > Math.abs(dy) * 2 && v.scrollWidth <= v.clientWidth + 2)
      turn((dx < 0 ? 1 : -1) * (rtlActive() ? -1 : 1));
  }
};
viewer().addEventListener('pointerup', endTouch); viewer().addEventListener('pointercancel', endTouch);

/* 두 손가락 핀치 확대·축소(도구가 켜져 있어도 동작). 두 손가락을 함께 끌면 화면 이동 */
let pinch = null;
const fingers = e => [...e.touches].filter(t => t.touchType !== 'stylus');
const pinchState = ([p, q]) => ({ d: Math.hypot(p.clientX - q.clientX, p.clientY - q.clientY) || 1, x: (p.clientX + q.clientX) / 2, y: (p.clientY + q.clientY) / 2 });
viewer().addEventListener('touchstart', e => {
  const f = fingers(e); if (f.length !== 2 || !S.el || !S.doc) return;
  e.preventDefault(); swipe = null; textDrag = null; getSelection().removeAllRanges();
  if (ink) { ink.path.remove(); ink = null; }
  const m = pinchState(f), pg = S.pages.find(p => { const r = p.div.getBoundingClientRect(); return r.width && m.y >= r.top && m.y <= r.bottom && m.x >= r.left && m.x <= r.right; }) || S.pages[S.cur - 1];
  const pr = pg.div.getBoundingClientRect(), er = S.el.getBoundingClientRect();
  S.el.style.transformOrigin = `${m.x - er.left}px ${m.y - er.top}px`;
  pinch = { d0: m.d, r: 1, x: m.x, y: m.y, pg, fx: (m.x - pr.left) / pr.width, fy: (m.y - pr.top) / pr.height };
}, { passive: false });
viewer().addEventListener('touchmove', e => {
  const f = fingers(e); if (!pinch || f.length !== 2) return;
  e.preventDefault();
  const m = pinchState(f), g = pinch;
  // 처음 움직임으로 확대(벌리기)인지 이동(함께 끌기)인지 정한다
  if (!g.mode) {
    const spread = Math.abs(m.d - g.d0), move = Math.hypot(m.x - g.x, m.y - g.y);
    if (spread > 8 && spread > move * 0.7) { // 판정한 순간을 기준(배율 1)으로 삼아 튀지 않게
      g.mode = 'zoom'; const pr = g.pg.div.getBoundingClientRect(), er = S.el.getBoundingClientRect();
      Object.assign(g, { d0: m.d, x: m.x, y: m.y, fx: (m.x - pr.left) / pr.width, fy: (m.y - pr.top) / pr.height });
      S.el.style.transformOrigin = `${m.x - er.left}px ${m.y - er.top}px`; S.el.style.willChange = 'transform';
    } else if (move > 14) g.mode = 'pan'; else return;
    g.lx = m.x; g.ly = m.y;
  }
  if (g.mode === 'pan') { const v = viewer(); if (!v.classList.contains('nox')) v.scrollLeft -= m.x - g.lx; v.scrollTop -= m.y - g.ly; g.lx = m.x; g.ly = m.y; }
  else {
    // 핀치는 기본 맞춤 크기의 50%~200% 안에서 (버튼으로 이미 벗어난 배율은 그대로 두고 더 벗어나지 않게)
    const base = fitScale(S.fit || (isPaged() ? 'page' : 'width'));
    g.r = clamp(m.d / g.d0, Math.min(base * 0.5, S.scale) / S.scale, Math.max(base * 2, S.scale) / S.scale);
    g.tf = `translate3d(${m.x - g.x}px, ${m.y - g.y}px, 0) scale(${g.r})`;
    g.raf ||= requestAnimationFrame(() => { g.raf = 0; if (pinch === g) S.el.style.transform = g.tf; });
  }
  g.mx = m.x; g.my = m.y;
}, { passive: false });
const endPinch = e => {
  if (!pinch || fingers(e).length >= 2) return;
  const g = pinch; pinch = null; cancelAnimationFrame(g.raf); S.el.style.transform = ''; S.el.style.transformOrigin = ''; S.el.style.willChange = '';
  const v = viewer();
  if (g.mode === 'pan') { // 쪽 단위 보기: 두 손가락 쓸기로 쪽 넘김(그 방향으로 더 스크롤할 곳이 없을 때)
    if (!isPaged()) return;
    const dx = g.mx - g.x, dy = g.my - g.y;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) && (dx < 0 ? v.scrollLeft + v.clientWidth >= v.scrollWidth - 4 : v.scrollLeft <= 4)) turn((dx < 0 ? 1 : -1) * (rtlActive() ? -1 : 1));
    else if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) && (dy < 0 ? v.scrollTop + v.clientHeight >= v.scrollHeight - 4 : v.scrollTop <= 4)) turn(dy < 0 ? 1 : -1);
    return;
  }
  if (g.mode !== 'zoom') return;
  setScale(S.scale * g.r, null);
  const pr = g.pg.div.getBoundingClientRect();
  if (!v.classList.contains('nox')) v.scrollLeft += pr.left + g.fx * pr.width - g.mx; v.scrollTop += pr.top + g.fy * pr.height - g.my;
};
viewer().addEventListener('touchend', endPinch); viewer().addEventListener('touchcancel', endPinch);
viewer().addEventListener('gesturestart', e => e.preventDefault());

/* 펜슬·손가락으로 끌면 글자를 골라 형광펜/밑줄/취소선 적용 (iPad는 끌기가 스크롤이 되어 직접 처리) */
let textDrag = null;
function caretAt(x, y) {
  let node, offset;
  if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; offset = r.startOffset; } }
  else { const c = document.caretPositionFromPoint?.(x, y); if (c) { node = c.offsetNode; offset = c.offset; } }
  if (!node || node.nodeType !== 3 || !node.parentElement.closest('.textLayer')) return null;
  const b = node.parentElement.getBoundingClientRect(), pad = 12;
  if (x < b.left - pad || x > b.right + pad || y < b.top - pad || y > b.bottom + pad) return null;
  // 브라우저가 돌려준 위치는 늘이거나 줄인 글자층에서 한두 글자 어긋나므로, 글자별 실제 위치로 가장 가까운 경계를 다시 고른다
  x -= b.height * 0.15; // 글자층이 화면 글자보다 오른쪽으로 치우친 만큼(collectSelection의 0.18 보정과 같은 이유) 눌린 위치를 왼쪽으로 옮겨 잰다
  const rg = document.createRange(); let best = offset, bd = Infinity;
  for (let i = 0; i < node.length; i++) {
    rg.setStart(node, i); rg.setEnd(node, i + 1); const q = rg.getBoundingClientRect(); if (!q.width) continue;
    const dl = Math.abs(x - q.left), dr = Math.abs(x - q.right);
    if (dl < bd) { bd = dl; best = i; } if (dr < bd) { bd = dr; best = i + 1; }
  }
  return { node, offset: best };
}
// 누른 자리가 속한 단어의 [시작, 끝] (공백·기호 위이면 그 자리 그대로)
function wordSpan(c) {
  const t = c.node.data, o = c.offset;
  if (Intl.Segmenter) for (const g of new Intl.Segmenter(undefined, { granularity: 'word' }).segment(t)) {
    if (g.isWordLike && o >= g.index && o <= g.index + g.segment.length) return [g.index, g.index + g.segment.length];
  }
  return [o, o];
}
function isForward(a, c) { const r = document.createRange(); r.setStart(a.node, a.offset); r.collapse(true); return r.comparePoint(c.node, c.offset) >= 0; }
$('#pages').addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' || !TEXT_TOOLS.includes(S.tool) || textDrag || !e.isPrimary && e.pointerType === 'touch') return;
  const page = e.target.closest('.page'); if (!page) return;
  textDrag = { id: e.pointerId, start: caretAt(e.clientX, e.clientY), moved: false, page, sl: viewer().scrollLeft, st: viewer().scrollTop };
  getSelection().removeAllRanges();
});
$('#pages').addEventListener('pointermove', e => {
  const d = textDrag; if (!d || e.pointerId !== d.id) return;
  const c = caretAt(e.clientX, e.clientY); if (!c) return;
  if (!d.start) { d.start = c; return; }
  d.moved = true; // 끌기는 단어 단위로 맞춘다: 시작점은 단어 앞(뒤로 끌면 뒤), 끝점은 진행 방향의 단어 끝으로
  const fw = isForward(d.start, c), [s0, s1] = wordSpan(d.start), [c0, c1] = wordSpan(c);
  getSelection().setBaseAndExtent(d.start.node, fw ? s0 : s1, c.node, fw ? c1 : c0);
  holdPage();
});
// 두 번 탭: 누른 단어 전체에 도구 적용
let wordTap = null, wordTapDone = -1000;
function selectWordAt(x, y) {
  const c = caretAt(x, y); if (!c) return false;
  const t = c.node.data; let s = c.offset, e = c.offset;
  if (Intl.Segmenter) for (const g of new Intl.Segmenter(undefined, { granularity: 'word' }).segment(t)) {
    if (g.isWordLike && c.offset >= g.index && c.offset <= g.index + g.segment.length) { s = g.index; e = g.index + g.segment.length; if (c.offset < e) break; }
  }
  if (e <= s) { const w = /[\p{L}\p{N}_]/u; while (s > 0 && w.test(t[s - 1])) s--; while (e < t.length && w.test(t[e])) e++; }
  if (e <= s) return false;
  getSelection().setBaseAndExtent(c.node, s, c.node, e); return true;
}
$('#pages').addEventListener('pointerup', e => {
  const d = textDrag; if (!d || e.pointerId !== d.id) return; textDrag = null;
  if (d.moved && selectionInfo()) { makeTextAnns(S.tool, S.color); return; }
  if (!d.page.querySelector('.textLayer span')) { toast('이 쪽에는 선택할 수 있는 글자가 없습니다 (스캔·그림 문서). 펜으로 표시하세요'); return; }
  const now = performance.now(), w = wordTap;
  if (w && now - w.t < 400 && Math.hypot(e.clientX - w.x, e.clientY - w.y) < 24) { wordTap = null; wordTapDone = now; if (selectWordAt(e.clientX, e.clientY)) makeTextAnns(S.tool, S.color); }
  else wordTap = { t: now, x: e.clientX, y: e.clientY };
});
viewer().addEventListener('dblclick', e => { // 마우스: 두 번 클릭한 단어 (브라우저가 고른 단어를 바로 칠함)
  if (!TEXT_TOOLS.includes(S.tool) || !e.target.closest('.textLayer') || performance.now() - wordTapDone < 600) return;
  if (!selectionInfo() && !selectWordAt(e.clientX, e.clientY)) return;
  setTimeout(() => { if (TEXT_TOOLS.includes(S.tool) && selectionInfo()) makeTextAnns(S.tool, S.color); }, 0);
});
$('#pages').addEventListener('pointercancel', () => { textDrag = null; });
// 글자를 고르는 동안 쪽이 움직이지 않게: 끌기 스크롤 차단 + 선택에 따른 자동 스크롤 되돌리기 (탭은 그대로 동작)
const holdPage = () => { const d = textDrag, v = viewer(); if (!d) return; if (v.scrollLeft !== d.sl) v.scrollLeft = d.sl; if (v.scrollTop !== d.st) v.scrollTop = d.st; };
viewer().addEventListener('scroll', holdPage);
$('#pages').addEventListener('touchmove', e => {
  if (!TEXT_TOOLS.includes(S.tool) || fingers(e).length > 1) return;
  if (e.cancelable) e.preventDefault();
}, { passive: false });

function toggleFullscreen() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => toast('전체 화면을 지원하지 않는 환경입니다')); }
function buildVMenu() {
  const m = $('#vmenu');
  const head = t => el('div', { class: 'vh', text: t });
  const it = (txt, on, fn, role = 'menuitemradio') => el('button', { role, 'aria-checked': !!on, class: on ? 'on' : '', onclick: () => { fn(); buildVMenu(); } }, (on ? '✓  ' : '     ') + txt);
  const act = (txt, fn) => el('button', { role: 'menuitem', onclick: () => { m.hidden = true; fn(); } }, '     ' + txt);
  const has = !!S.doc;
  m.replaceChildren(
    head('보기 방식'),
    it('2쪽 연속 스크롤', S.view === 'grid2', () => setView('grid2')),
    head('화면'),
    act('도구 숨기기', toggleChrome),
    act('테마: ' + THEME_LABEL[S.theme], () => { $('#btnNight').click(); }),
    act('회전', () => $('#btnRot').click()),
    head('문서'),
    act('저장된 문서 (보관함)', () => setTab('lib', true)),
    act('문서 정보', showInfo),
    act('앱 정보', showAbout),
  );
  m.hidden = false;
  const r = $('#btnView').getBoundingClientRect();
  m.style.left = clamp(r.left, 6, innerWidth - m.offsetWidth - 6) + 'px'; m.style.top = Math.min(r.bottom + 4, innerHeight - m.offsetHeight - 6) + 'px';
}
/* ---------- 최소 화면: 주석 도구 줄·검색창·도구 모음 숨김 ---------- */
function setTools(on) { document.body.classList.toggle('tools', on); $('#btnTools').setAttribute('aria-expanded', on); localStorage.tools = on ? '1' : '0'; }
$('#btnTools').onclick = () => setTools(!document.body.classList.contains('tools'));
function openSearch() { document.body.classList.add('searching'); const i = $('#searchIn'); i.focus(); i.select(); setTimeout(() => { if (document.body.classList.contains('searching') && document.activeElement !== i && !$('#searchIn').value) { i.focus(); i.select(); } }, 200); } // 레이아웃 갱신이 포커스를 가져가도 입력 칸에 되돌린다
function closeSearch() { document.body.classList.remove('searching'); const i = $('#searchIn'); i.value = ''; i.blur(); if (S.doc && (S.query || S.results.length)) runSearch(''); setCnt(''); viewer().focus(); }
$('#btnSDone').onclick = closeSearch;
$('#btnSPrev').onclick = () => goResult(S.resIdx - 1); $('#btnSNext').onclick = () => goResult(S.resIdx + 1);
$('#btnAutoBm').onclick = autoBookmarks;
$('#btnSearch').onclick = () => { if (document.body.classList.contains('searching')) closeSearch(); else openSearch(); };
$('#searchIn').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeSearch(); } });
function toggleChrome() { document.body.classList.toggle('immersive'); if (document.body.classList.contains('immersive')) toast('도구 모음 숨김 — 우상단 ⌄ 또는 Ctrl+. 로 복원'); }
$('#chromeBtn').onclick = toggleChrome;
if (localStorage.tools === '1') setTools(true);
new ResizeObserver(debounce(() => { if (S.doc && S.fit) setScale(S.scale, S.fit); }, 120)).observe(viewer());
$('#btnView').onclick = () => { if ($('#vmenu').hidden) buildVMenu(); else $('#vmenu').hidden = true; };
document.addEventListener('pointerdown', e => { if (!$('#vmenu').hidden && !e.target.closest('#vmenu,#btnView')) $('#vmenu').hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#vmenu').hidden = true; });
const pdfDate = s => { const m = /D:(\d{4})(\d\d)(\d\d)(\d\d)?(\d\d)?/.exec(s || ''); return m ? `${m[1]}-${m[2]}-${m[3]}${m[4] ? ` ${m[4]}:${m[5] || '00'}` : ''}` : ''; };
function showAbout() {
  const feats = [
    ['읽기', '연속·한 쪽·2쪽 스크롤 보기, 핀치 확대(최대 200%), 문서 안 링크 이동, 여러 문서 탭(길게 눌러 순서 변경)'],
    ['목차·북마크', 'PDF 목차, 직접 만드는 북마크, 제목·소제목(1.1 등) 자동 북마크, 비행 서류는 CFP PLAN·NOTAM 등 섹션별'],
    ['주석', '형광펜·밑줄·취소선, 펜, 도형, 메모, 텍스트(서식 막대), 지우개 · 도구별 마지막 색과 굵기 기억'],
    ['검색', '문서 전체 검색, 검색어만 표시, 결과 사이 이동'],
    ['보관함', '열어 본 문서와 주석·북마크를 기기에 저장해 오프라인에서도 다시 열기 (⋯ → 저장된 문서)'],
    ['저장', '주석을 넣은 PDF 내보내기, 주석 JSON 내보내기·가져오기'],
    ['개인정보', '문서는 기기 안에서만 처리하며 외부로 보내지 않습니다'],
  ];
  const d = el('dialog', { class: 'info about' }, el('h3', { text: 'PDF 리더' }),
    el('div', { class: 'irow' }, el('span', { text: '개발' }), el('b', { text: 'BS Jeon' })),
    el('div', { class: 'irow' }, el('span', { text: '버전' }), el('b', { text: 'v' + ($('script[src*="app.js"]')?.src.match(/v=(\d+)/)?.[1] || '-') })),
    el('h4', { text: '기능' }), ...feats.map(f => el('div', { class: 'irow' }, el('span', { text: f[0] }), el('b', { text: f[1] }))),
    el('button', { class: 'tb', text: '닫기', onclick: () => d.close() }));
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}
$('#btnAbout').onclick = showAbout;
async function showInfo() {
  if (!S.doc) { toast('열린 문서가 없습니다'); return; }
  const { info = {} } = await S.doc.getMetadata().catch(() => ({}));
  const rows = [['파일', S.meta.name], ['쪽수', S.pages.length], ['크기', fmtSize(S.meta.size)], ['제목', info.Title], ['작성자', info.Author], ['주제', info.Subject], ['작성 프로그램', info.Creator], ['PDF 변환기', info.Producer], ['PDF 버전', info.PDFFormatVersion], ['만든 날', pdfDate(info.CreationDate)], ['수정한 날', pdfDate(info.ModDate)], ['주석 / 북마크', `${S.meta.annots.length} / ${S.meta.bms.filter(b => b.type === 'bm').length}`]].filter(r => r[1] !== '' && r[1] != null);
  const d = el('dialog', { class: 'info' }, el('h3', { text: '문서 정보' }), ...rows.map(r => el('div', { class: 'irow' }, el('span', { text: r[0] }), el('b', { text: String(r[1]) }))), el('button', { class: 'tb', text: '닫기', onclick: () => d.close() }));
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}

/* ---------- init ---------- */
if (S.tab === 'search' || S.tab === 'lib') S.tab = 'bms'; // 왼쪽 레일에서 검색·보관함 아이콘을 뺐으므로 북마크로
initIcons(); setTab(S.tab, false); renderBms(); renderAnnList(); renderOutline(); updateZoomUi(); renderTabs();
(async () => { // 지난번에 열어 둔 탭 복원 (보관함에서 읽으므로 오프라인에서도 동작)
  try {
    const st = JSON.parse(localStorage.openTabs || 'null'); if (!st?.ids?.length) return;
    const metas = await Promise.all(st.ids.map(id => dbGet('meta', id).catch(() => null))); // 이름만 읽어 탭을 먼저 보여 주고, 문서는 보던 탭만 바로 연다(나머지는 누를 때)
    st.ids.forEach((id, i) => { if (metas[i] && !tabs.some(t => t.id === id)) tabs.push({ id, name: metas[i].name, meta: null, el: null, lazy: true }); });
    renderTabs();
    const a = tabs.find(t => t.id === st.active) || tabs[0]; if (a) activateTab(a);
  } catch { }
})();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });

/* ---------- 하단 쪽 표시(스크롤 중 잠깐 나타남, 누르면 쪽 이동) · 가로 스크롤 휠 · 더블탭 확대 ---------- */
let pillT;
function showPill() { const b = $('#pgPill'); if (!S.doc) return; b.textContent = S.cur + ' / ' + S.pages.length; b.classList.add('show'); clearTimeout(pillT); pillT = setTimeout(() => b.classList.remove('show'), 1400); }
$('#pgPill').onclick = () => { const n = parseInt(prompt('이동할 쪽 번호 (1–' + S.pages.length + ')', S.cur), 10); if (n) gotoPage(n); };
let lastWheel = 0;
viewer().addEventListener('wheel', e => { // 한 쪽·두 쪽 보기: 스크롤 한 번(제스처 하나)에 한 쪽(펼침면)씩 넘김
  if (!S.doc || !isPaged() || e.ctrlKey || S.tool || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
  const v = viewer(), up = e.deltaY < 0, overflow = v.scrollHeight > v.clientHeight + 4;
  if (overflow) { const atEdge = up ? v.scrollTop <= 1 : v.scrollTop + v.clientHeight >= v.scrollHeight - 2; if (!atEdge) { lastWheel = 0; return; } } // 확대해서 쪽이 화면보다 크면 끝에서 넘김
  e.preventDefault();
  const now = performance.now(), fresh = now - lastWheel > 160; lastWheel = now; // 관성 스크롤로 이어지는 이벤트는 무시
  if (!fresh) return;
  turn(up ? -1 : 1);
  if (overflow) { if (!up) v.scrollTop = 0; else setTimeout(() => { v.scrollTop = v.scrollHeight; }, 30); }
}, { passive: false });
viewer().addEventListener('wheel', e => { if (S.view === 'hscroll' && !e.ctrlKey && !e.deltaX && e.deltaY) { viewer().scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
let lastTap = null;
$('#pages').addEventListener('pointerup', e => {
  if (e.pointerType !== 'touch' || S.tool || !S.doc || ink || er || edgeSide(e.clientX) || e.target.closest('.lnk,.ftxt,.ftsel,.ftbar,.ftxtin')) return;
  const t = performance.now();
  if (lastTap && t - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) { lastTap = null; if (S.fit === 'width' || S.fit === 'page') setScale(S.scale * 2, null); else setScale(S.scale, 'width'); }
  else lastTap = { t, x: e.clientX, y: e.clientY };
});
window.__pdfreaderStarted = true;

/* iOS의 Chrome 등으로 열린 경우(공유받은 링크): 이 브라우저에서 바로 홈 화면에 추가하는 안내 (Safari로 옮길 필요 없음) */
if (/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent) && !sessionStorage.getItem('noSafariTip')) {
  const bar = el('div', { id: 'safariTip', role: 'status' },
    el('span', { text: '홈 화면 앱으로 쓰려면 주소창의 공유 버튼 → "홈 화면에 추가"를 누르세요.' }),
    el('button', { 'aria-label': '안내 닫기', text: '✕', onclick: () => { sessionStorage.setItem('noSafariTip', '1'); bar.remove(); } }));
  document.body.prepend(bar);
}

/* ---------- 한 줄 도구 모음: 묶음 버튼(누르면 마지막 도구, 길게 누르면 선택)과 팝오버 ---------- */
const GROUPS = { shape: { tools: SHAPES, pop: '#popShape', last: SHAPES.includes(localStorage.shapeLast) ? localStorage.shapeLast : 'rect' } };
let markLast = TEXT_TOOLS.includes(localStorage.markLast) ? localStorage.markLast : 'hl'; // 형광펜·밑줄·취소선·색은 드롭다운(#btnMark → #popColor)에 넣고 평소엔 닫아 둔다
const closePops = () => $$('.tpop').forEach(p => { p.hidden = true; });
function openTPop(sel, anchor) {
  const p = $(sel), was = !p.hidden; closePops(); if (was) return;
  p.hidden = false;
  const r = anchor.getBoundingClientRect();
  p.style.left = clamp(r.left + r.width / 2 - p.offsetWidth / 2, 6, innerWidth - p.offsetWidth - 6) + 'px'; p.style.top = r.bottom + 6 + 'px';
}
function syncToolbar() {
  for (const [g, G] of Object.entries(GROUPS)) {
    const b = $(`.grpbtn[data-group="${g}"]`), on = G.tools.includes(S.tool);
    if (on) { G.last = S.tool; localStorage[g + 'Last'] = G.last; }
    if (b.dataset.icon !== G.last) { b.dataset.icon = G.last; b.innerHTML = iconSvg(G.last) + '<span class="cdot"></span>'; }
    b.querySelector('.cdot').style.background = toolColor(G.last);
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  }
  const mb = $('#btnMark'), mOn = TEXT_TOOLS.includes(S.tool); if (mOn) { markLast = S.tool; localStorage.markLast = markLast; }
  if (mb.dataset.icon !== markLast) { mb.dataset.icon = markLast; mb.querySelector('i').innerHTML = iconSvg(markLast); }
  mb.classList.toggle('on', mOn); mb.setAttribute('aria-pressed', mOn);
  $('#btnMark .cdot').style.background = toolColor(markLast); // 각 버튼에 그 도구의 마지막 색 표시
  $('#toolrow .tool[data-tool="ink"] .cdot').style.background = toolColor('ink');
  $('#btnViewMode').innerHTML = iconSvg({ hscroll: 'vH', single: 'vOne', spread: 'vTwo' }[S.view] || 'vScroll');
}
for (const [g, G] of Object.entries(GROUPS)) {
  const b = $(`.grpbtn[data-group="${g}"]`); let timer = 0, long = false;
  b.addEventListener('pointerdown', () => { long = false; timer = setTimeout(() => { long = true; openTPop(G.pop, b); }, 450); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => clearTimeout(timer));
  b.addEventListener('contextmenu', e => { e.preventDefault(); clearTimeout(timer); if ($(G.pop).hidden) openTPop(G.pop, b); long = true; });
  // 처음 누르면 도구 선택, 선택된 상태에서 다시 누르면 종류 선택(같은 것을 고르면 끔)
  b.addEventListener('click', () => { if (long) { long = false; return; } closePops(); setTool(G.tools.includes(S.tool) ? S.tool : G.last); }); // 다시 누르면 해제
}
$('#btnMark').onclick = () => { closePops(); setTool(TEXT_TOOLS.includes(S.tool) ? S.tool : markLast); }; // 마지막 형광펜 도구 켜기/끄기
// 설정 창(#popColor)을 도구에 맞게 보여준다: 형광펜 묶음이면 종류 줄, 색이 의미 없는 도구(텍스트·지우개)면 색 줄을 숨김
function prepDetail(mark, tool) {
  $('#popColor .prow').style.display = mark ? '' : 'none';
  $('#colors').style.display = tool === 'text' || tool === 'eraser' ? 'none' : '';
}
for (const b of [$('#btnMark'), ...$$('#toolrow > .tool')]) { // 도구 아이콘을 길게 누르면 그 도구의 세부 설정(색·굵기·투명도·지우개 방식)
  let timer = 0; b.dataset.lp = '';
  b.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return; b.dataset.lp = '';
    timer = setTimeout(() => {
      getSelection().removeAllRanges(); b.dataset.lp = '1'; const mark = b === $('#btnMark'), t = mark ? (TEXT_TOOLS.includes(S.tool) ? S.tool : markLast) : b.dataset.tool;
      if (S.tool !== t) setTool(t); prepDetail(mark, t); openTPop('#popColor', b); syncToolbar(); navigator.vibrate?.(8);
    }, 450);
  });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => clearTimeout(timer));
  b.addEventListener('contextmenu', e => e.preventDefault());
  b.addEventListener('selectstart', e => e.preventDefault());
  b.addEventListener('click', e => { if (b.dataset.lp) { b.dataset.lp = ''; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
$$('#toolrow .ddarrow').forEach(a => { a.onclick = () => { if (a.dataset.pop === '#popColor') prepDetail(true, S.tool); openTPop(a.dataset.pop, a.previousElementSibling); }; }); // 종류·색은 오른쪽 화살표로
$('#btnViewMode').onclick = e => openTPop('#popView', e.currentTarget);
$('#popShape').addEventListener('click', e => { if (e.target.closest('.tool')) { closePops(); syncToolbar(); } });
$('#popColor').addEventListener('click', e => { if (e.target.closest('.tool')) syncToolbar(); }); // 도구를 고른 뒤 색도 바로 고를 수 있게 열어 둔다 (바깥을 누르면 닫힘)
document.addEventListener('click', () => requestAnimationFrame(syncToolbar));
document.addEventListener('keyup', () => requestAnimationFrame(syncToolbar));
document.addEventListener('pointerdown', e => { if (!e.target.closest('.tpop,.grpbtn,.ddarrow,#btnViewMode')) closePops(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePops(); });
syncToolbar();

/* ---------- 화면 양옆 탭으로 쪽 넘김 (도구를 끈 상태, 손가락·펜슬) ---------- */
function edgeSide(x) { // 왼쪽 -1, 오른쪽 1, 가운데 0
  const r = viewer().getBoundingClientRect(), w = Math.max(44, Math.min(100, r.width * 0.1));
  return x < r.left + w ? -1 : x > r.right - w ? 1 : 0;
}
let edgeTap = null, edgeTurned = -1000;
// window 캡처 단계: 열린 팝오버가 닫히기 전에 상태를 확인
window.addEventListener('pointerdown', e => {
  edgeTap = null;
  if (e.pointerType === 'mouse' || !e.isPrimary || !S.edge || S.tool || !S.doc || !viewer().contains(e.target)) return;
  if (e.target.closest('a,button,input,select,textarea,.note,.cmt') || $('.tpop:not([hidden])') || !$('#selbar').hidden || String(getSelection())) return;
  edgeTap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
}, true);
window.addEventListener('pointercancel', () => { edgeTap = null; }, true);
window.addEventListener('pointerup', e => {
  const d = edgeTap; edgeTap = null;
  if (!d || e.pointerId !== d.id || S.tool || performance.now() - d.t > 350 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
  const side = edgeSide(e.clientX);
  if (side) { edgeTurned = performance.now(); turn(side * (rtlActive() ? -1 : 1)); }
}, true);
// 넘김 탭 뒤의 클릭·두 번 탭 글자 선택(파란 음영)을 막는다
viewer().addEventListener('touchend', e => { if (performance.now() - edgeTurned < 100 && e.cancelable) e.preventDefault(); }, { passive: false });

// 텍스트 하이라이터에서 넘어온 경우에만 돌아가기 버튼을 보여 준다.
if (sessionStorage.fromHighlighter) {
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'btnBackHL';
  b.textContent = '✕';
  b.setAttribute('aria-label', '텍스트 하이라이터로 돌아가기');
  b.onclick = () => { delete sessionStorage.fromHighlighter; location.assign('/texthighlighter/'); };
  document.body.append(b);
}
