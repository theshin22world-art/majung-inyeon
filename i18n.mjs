// 언어 바꾸기 (대표 지시 #130): 오른쪽 위 드롭다운. 영어가 원문이고, 다른 언어는 lang/<코드>.json 사전으로 글자를 바꾼다.
// 사전에 없는 글자는 영어 그대로 둔다. 풀이 본문(일주 카드 · 궁합 제목)은 아직 영어다.
export const LANGS = { en: 'English', ko: '한국어' };
const KEY = 'inyeon_lang';
let dict = null;            // 현재 사전 (영어면 null)
const originals = new Map(); // 글자 노드 → 영어 원문

export function pickLang(search, store, nav) {
  const q = new URLSearchParams(search || '').get('lang');
  if (q && LANGS[q]) { try { store.setItem(KEY, q); } catch {} return q; }
  try { const s = store.getItem(KEY); if (s && LANGS[s]) return s; } catch {}
  const n = String(nav || '').toLowerCase();
  return n.startsWith('ko') ? 'ko' : 'en';
}

export async function loadLang(code) {
  if (code === 'en') { dict = null; return null; }
  const r = await fetch(`lang/${code}.json`);
  if (!r.ok) { dict = null; return null; }
  dict = await r.json();
  return dict;
}

// 동적 글자: 사전의 _dyn 에서 찾고, {a} 같은 자리는 vars 로 채운다
export function t(key, vars = {}, fallback = key) {
  const d = dict && dict._dyn ? dict._dyn[key] : undefined;
  let s = d !== undefined ? d : fallback;
  if (typeof s === 'string') for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

// 화면의 고정 글자를 모두 사전으로 바꾼다 (되돌릴 때는 영어 원문으로)
export function applyLang(root, code) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.parentElement && ['SCRIPT', 'STYLE', 'OPTION'].includes(n.parentElement.tagName)) continue;
    if (n.nodeValue.trim()) nodes.push(n);
  }
  for (const n of nodes) {
    if (!originals.has(n)) originals.set(n, n.nodeValue);
    const orig = originals.get(n), key = orig.trim();
    const rep = dict && typeof dict[key] === 'string' ? dict[key] : null;
    n.nodeValue = rep ? orig.replace(key, rep) : orig;
  }
  // 글자가 속성에 있는 것: 타자 효과 제목(data-t) · 입력칸 안내(placeholder)
  for (const el of root.querySelectorAll('[data-t],[placeholder]')) {
    for (const attr of ['data-t', 'placeholder']) {
      if (!el.hasAttribute(attr)) continue;
      const k = `${attr}:`; if (!originals.has(el)) originals.set(el, {});
      const o = originals.get(el); if (o[k] === undefined) o[k] = el.getAttribute(attr);
      const rep = dict && typeof dict[o[k].trim()] === 'string' ? dict[o[k].trim()] : null;
      el.setAttribute(attr, rep || o[k]);
    }
  }
  document.documentElement.lang = code;
  const meta = dict && dict._meta;
  if (!originals.has(document)) originals.set(document, { title: document.title, desc: document.querySelector('meta[name=description]')?.content || '' });
  const o = originals.get(document);
  document.title = meta?.title || o.title;
  const m = document.querySelector('meta[name=description]'); if (m) m.content = meta?.description || o.desc;
}

// 오른쪽 위 드롭다운
export function mountSwitcher(parent, code, onChange) {
  const sel = document.createElement('select');
  sel.className = 'lang'; sel.id = 'lang'; sel.setAttribute('aria-label', 'Language');
  for (const [k, v] of Object.entries(LANGS)) { const o = document.createElement('option'); o.value = k; o.textContent = v; if (k === code) o.selected = true; sel.append(o); }
  sel.addEventListener('change', () => { try { localStorage.setItem(KEY, sel.value); } catch {} onChange(sel.value); });
  parent.append(sel);
  return sel;
}
