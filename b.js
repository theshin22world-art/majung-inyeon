// 2호 화면(Edition B, 대표 지시 #190): 한국 1위 사주 사이트의 흐름(고민 고르기 → 생일 → 점수 대시보드 → "지금 조심할 것" 노출 → 열여섯 장 목차 → 하단 고정 결제)을
// 우리 한지 디자인으로 옮긴 미국판. 폼 · 무료 결과 · 목차 · 주문서는 app.js 가 그대로 맡고, 이 파일은 2호에만 있는 부분을 보탠다.
// app.js 보다 먼저 실행된다 (b.html 의 script 순서). 광고 꼬리표가 없으면 utm_content=edb 를 붙여 매출을 1호와 구분한다.
import { computeSaju, computeMatch } from './lib/engine/saju.mjs';
import { buildDiagnosis } from './lib/report/content.mjs';
import { t } from './i18n.mjs';

try {
  const q = new URLSearchParams(location.search);
  if (!q.has('utm_content')) { q.set('utm_content', 'edb'); history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`); }
} catch {}

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 고민 고르기: 고른 고민에 따라 결과 첫 줄과 먼저 볼 장을 바꾼다 (장 번호는 content.mjs buildChapters 순서)
const CONCERNS = {
  right: { q: 'Are we right for each other?', ch: [3, 6], line: 'Chapters 03 and 06 answer this directly. Start with the free part below.' },
  fight: { q: 'Why do we keep fighting?', ch: [7, 8, 9], line: 'Chapters 07, 08 and 09 are about exactly this. The free part below shows where it starts.' },
  going: { q: 'Is this going anywhere?', ch: [11, 13, 14], line: 'Chapters 11, 13 and 14 cover pace and the year ahead. Read the free part first.' },
  yes: { q: 'Should I say yes?', ch: [3, 10, 15], line: 'Chapters 03, 10 and 15 are the ones families used to read before an engagement.' },
  trust: { q: 'Can I trust them?', ch: [4, 5, 8], line: 'Chapters 04, 05 and 08 show how each of you loves and what each of you hides.' },
  curious: { q: 'Just curious', ch: [1, 2], line: 'Start with chapters 01 and 02: the shape of each chart.' },
};
let concern = '';
try { concern = sessionStorage.getItem('inyeon_concern') || ''; } catch {}
const chips = $('#concerns');
if (chips) {
  chips.innerHTML = Object.entries(CONCERNS).map(([k, c]) => `<button type="button" data-k="${k}" class="${k === concern ? 'on' : ''}">${esc(t(`concern.${k}`, {}, c.q))}</button>`).join('');
  chips.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    concern = b.dataset.k; try { sessionStorage.setItem('inyeon_concern', concern); } catch {}
    for (const x of chips.querySelectorAll('button')) x.classList.toggle('on', x === b);
    $('#start').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

// 폼이 제출될 때 app.js 가 결과를 그린 뒤, 2호 전용 부분(대시보드 · 조심할 것 · 고민 답)을 덧붙인다
const form = $('#f');
function readP(p) {
  const y = +form[`${p}_y`].value, m = +form[`${p}_m`].value, d = +form[`${p}_d`].value, zone = form[`${p}_tz`].value;
  if (!y || !m || !d || !zone) return null;
  const tm = form[`${p}_unknown`].checked ? '' : form[`${p}_t`].value, input = { year: y, month: m, day: d, timeZone: zone };
  if (tm) { const [h, mi] = tm.split(':').map(Number); input.hour = h; input.minute = mi; }
  try { return computeSaju(input); } catch { return null; }
}
form.addEventListener('submit', () => {
  const a = readP('a'), b = readP('b'); if (!a || !b) return;
  const na = form.a_name.value.trim() || t('who.you', {}, 'You'), nb = form.b_name.value.trim() || t('who.partner', {}, 'Your partner');
  const dg = buildDiagnosis(a, b, computeMatch(a, b), [na, nb]);
  $('#diagState').textContent = dg.state;
  $('#gauges').innerHTML = dg.gauges.map(g => `<div class="prog"><span>${esc(t(`gauge.${g.key}`, {}, g.label))}</span><i><b style="transform:scaleX(${g.n / 100})"></b></i><span>${g.n}</span></div>`).join('');
  $('#watchCount').textContent = t('watch.count', { n: dg.watch.length }, `There are ${dg.watch.length} things to watch in this pairing right now.`);
  $('#watchList').innerHTML = dg.watch.map((w, i) => `<article class="scard${i ? ' blur' : ''}"><div><span class="who">${String(i + 1).padStart(2, '0')}</span><h3>${esc(w.title)}</h3><p>${esc(w.body)}</p></div></article>`).join('');
  $('#watchMore').textContent = dg.watch.length > 1 ? t('watch.more', { n: dg.watch.length - 1 }, `The other ${dg.watch.length - 1} open with the full reading.`) : '';
  const c = CONCERNS[concern];
  $('#concernLine').hidden = !c;
  if (c) $('#concernLine').innerHTML = `<b>${esc(t(`concern.${concern}`, {}, c.q))}</b> ${esc(t(`concern.${concern}.line`, {}, c.line))}`;
  $('#sticky').hidden = false; document.body.classList.add('has-sticky');
});
$('#stickyBuy').addEventListener('click', () => $('#buy').click());
