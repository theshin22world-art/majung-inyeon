// 움직임: 대표가 준 샘플(depolme.html)의 스크립트에서 쓰는 부분만 옮겼다. 새 효과는 없다.
// (사진 슬라이드 · 지도 핀 · 스크롤 고정 사진은 뺐다.) app.js 가 글자 번역을 끝낸 뒤 init() 을 부른다.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

function split(el) {
  const out = [];
  const walk = n => { [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) { const f = document.createDocumentFragment(); [...c.textContent].forEach(ch => { const s = document.createElement('span'); s.className = 'c'; s.textContent = ch; f.appendChild(s); out.push(s); }); c.replaceWith(f); }
    else walk(c);
  }); };
  walk(el); return out;
}

// 숫자 릴: data-v 자릿수만큼 0~9 띠를 만들고, 보일 때 굴린다
export function buildReel(n) {
  const v = n.dataset.v || '';
  n.innerHTML = [...v].map(() => `<span class="reel"><span>${'01234567890123456789'.split('').map(d => `<i>${d}</i>`).join('')}</span></span>`).join('');
}
export function roll(el) {
  [...(el.dataset.v || '')].forEach((d, i) => { const r = el.children[i] && el.children[i].firstElementChild; if (!r) return; r.style.transitionDelay = (i * .12) + 's'; r.style.transform = `translateY(-${(10 + +d)}em)`; });
}
export function setReel(el, value) {
  el.dataset.v = String(value); buildReel(el);
  requestAnimationFrame(() => requestAnimationFrame(() => roll(el)));
}

function type(el, txt, sp = 38) {
  if (el.dataset.done) return; el.dataset.done = 1;
  let i = 0; el.classList.add('typing');
  const t = setInterval(() => { el.textContent = txt.slice(0, ++i); if (i >= txt.length) { clearInterval(t); setTimeout(() => el.classList.remove('typing'), 500); } }, RM ? 0 : sp);
}

export function init() {
  // 접는 목록 (질문)
  $$('.ci button').forEach(b => b.onclick = () => { const o = b.parentElement.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  // 단계 아코디언 (리포트 구성)
  $$('#steps .step-h').forEach(b => b.onclick = () => {
    const st = b.parentElement, was = st.classList.contains('open');
    $$('#steps .step').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
    if (!was) { st.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });

  const stEl = $('#state');
  const stChars = stEl ? split(stEl) : [];
  if (stChars[0]) stChars[0].classList.add('k'); if (stChars[1]) stChars[1].classList.add('k');

  $$('.num[data-v]').forEach(buildReel);
  $$('.type').forEach(e => e.textContent = '');
  const mark = $('#mark');
  if (mark) mark.innerHTML = [...(mark.dataset.t || '')].map((c, i) => `<span style="transition-delay:${i * .08}s">${c === ' ' ? '&nbsp;' : c}</span>`).join('');

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const t = e.target; t.classList.add('in');
    if (t.classList.contains('type')) type(t, t.dataset.t);
    if (t.id === 'stats') $$('#stats .num').forEach(roll);
    io.unobserve(t);
  }), { threshold: .25, rootMargin: '0px 0px -8% 0px' });
  $$('.rv,.up,.type,#stats,.chk,#trust,#mark').forEach(e => io.observe(e));
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = $$('.scard').indexOf(e.target); setTimeout(() => e.target.classList.remove('blur'), (i % 2) * 180); io2.unobserve(e.target); } }), { threshold: .35 });
  $$('.svc-grid:not(#lockedList) .scard').forEach(e => io2.observe(e));

  requestAnimationFrame(() => setTimeout(() => $('#hero') && $('#hero').classList.add('ready'), 120));

  // 히어로 카드 릴 (3장, 자동 넘김)
  const hc = $$('.hcard'); let cur = 0, t0 = performance.now(); const DUR = 6500;
  function go(n) {
    if (!hc.length) return;
    cur = (n + hc.length) % hc.length; hc.forEach((c, i) => c.classList.toggle('on', i === cur));
    const w = hc[0].getBoundingClientRect().width + 12; $('#track').style.transform = `translateX(${-cur * w}px)`; $('#pn').textContent = '0' + (cur + 1); t0 = performance.now();
  }
  hc.forEach((c, i) => c.onclick = () => go(i));
  function tick(now) { if (!hc.length) return; const p = clamp((now - t0) / DUR, 0, 1); $('#pb').style.transform = `scaleX(${(cur + p) / hc.length})`; if (p >= 1) go(cur + 1); requestAnimationFrame(tick); }
  requestAnimationFrame(tick);

  // 위 메뉴: 히어로를 지나면 밝은 판, 보고 있는 칸에 표시
  const nav = $('#nav'), hero = $('#hero'), links = $$('.pill a[data-s]');
  const secs = ['about', 'inside', 'faq'].map(id => document.getElementById(id)).filter(Boolean);
  function onScroll() {
    const vh = innerHeight, hr = hero.getBoundingClientRect();
    nav.style.top = Math.max(18, hr.top + 18) + 'px';
    nav.classList.toggle('light', hr.bottom < 90);
    let act = 'top'; secs.forEach(s => { if (s.getBoundingClientRect().top < vh * .4) act = s.id; });
    links.forEach(a => a.classList.toggle('on', a.dataset.s === act));
    if (stEl) { const r = stEl.getBoundingClientRect(), p = clamp((vh * .85 - r.top) / (vh * .55 + r.height * .5), 0, 1), k = Math.floor(p * stChars.length); stChars.forEach((c, i) => c.classList.toggle('on', i < k)); }
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', () => { onScroll(); go(cur); }); onScroll();

  const menu = $('#menu');
  if (menu) { $('#burger').onclick = () => menu.classList.add('open'); $('#menuX').onclick = () => menu.classList.remove('open'); $$('.menu a').forEach(a => a.onclick = () => menu.classList.remove('open')); }
}
