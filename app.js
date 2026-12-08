// 판매 화면 동작: 생일 입력 → 계산(브라우저 안에서) → 무료 맛보기 → 결제 벽
// 결제는 아직 연결하지 않았다. 결제사가 정해지면 CHECKOUT_URL 만 넣는다 (주문에 팀 코드 CLA 를 붙인다).
import { computeSaju, computeMatch } from './lib/engine/saju.mjs';
import { buildPreview, buildReport } from './lib/report/content.mjs';
import { savedKey } from './verify.mjs';
import { rememberUtm, newOrderId, checkoutUrl } from './track.mjs';
import { W, H, cardModel, shareUrl, drawCard } from './share.mjs';
import { pickLang, loadLang, t, applyLang, mountSwitcher } from './i18n.mjs';
import { init as initMotion, setReel } from './motion.mjs';

// 언어: ?lang= → 저장값 → 브라우저 언어. 바꾸면 새로 고침 (대표 지시 #130)
const LANG = pickLang(location.search, localStorage, navigator.language);
await loadLang(LANG);
applyLang(document.body, LANG);
try { mountSwitcher(document.querySelector('.topbar .r') || document.querySelector('.topbar') || document.body, LANG, () => location.reload()); } catch {}
try { initMotion(); } catch (x) { console.warn('motion', x); }   // 샘플 템플릿의 움직임 (번역이 끝난 글자로). 실패해도 폼은 살아 있어야 한다

const CHECKOUT_URL = 'https://shiniverse85.gumroad.com/l/inyeon';   // Gumroad 상품 (대표 결정 · 2026-12-08 게시). 주문번호 CLA- · utm 은 자동으로 붙는다
let UTM = {};
try { UTM = rememberUtm(location.search, sessionStorage); } catch { UTM = {}; }

// 자주 나오는 출생 도시. [표시 이름, 시간대]. 목록에 없으면 맨 아래 "다른 시간대"에서 고른다.
const CITIES = [
  ['New York, USA', 'America/New_York'], ['Los Angeles, USA', 'America/Los_Angeles'], ['Chicago, USA', 'America/Chicago'], ['Houston, USA', 'America/Chicago'],
  ['Denver, USA', 'America/Denver'], ['Phoenix, USA', 'America/Phoenix'], ['Seattle, USA', 'America/Los_Angeles'], ['Miami, USA', 'America/New_York'],
  ['Honolulu, USA', 'Pacific/Honolulu'], ['Anchorage, USA', 'America/Anchorage'], ['Toronto, Canada', 'America/Toronto'], ['Vancouver, Canada', 'America/Vancouver'],
  ['Mexico City, Mexico', 'America/Mexico_City'], ['Sao Paulo, Brazil', 'America/Sao_Paulo'], ['London, UK', 'Europe/London'], ['Dublin, Ireland', 'Europe/Dublin'],
  ['Paris, France', 'Europe/Paris'], ['Berlin, Germany', 'Europe/Berlin'], ['Madrid, Spain', 'Europe/Madrid'], ['Rome, Italy', 'Europe/Rome'],
  ['Lagos, Nigeria', 'Africa/Lagos'], ['Johannesburg, South Africa', 'Africa/Johannesburg'], ['Dubai, UAE', 'Asia/Dubai'], ['Mumbai, India', 'Asia/Kolkata'],
  ['Singapore', 'Asia/Singapore'], ['Manila, Philippines', 'Asia/Manila'], ['Hong Kong', 'Asia/Hong_Kong'], ['Seoul, South Korea', 'Asia/Seoul'],
  ['Tokyo, Japan', 'Asia/Tokyo'], ['Sydney, Australia', 'Australia/Sydney'], ['Melbourne, Australia', 'Australia/Melbourne'], ['Auckland, New Zealand', 'Pacific/Auckland'],
];
const MONTHS = t('months', {}, ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
const $ = s => document.querySelector(s);
const form = $('#f');
const opt = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; return o; };

for (const p of ['a', 'b']) {
  const m = form[`${p}_m`], d = form[`${p}_d`], y = form[`${p}_y`], tz = form[`${p}_tz`];
  m.append(opt('', t('Month'))); MONTHS.forEach((n, i) => m.append(opt(i + 1, n)));
  d.append(opt('', t('Day'))); for (let i = 1; i <= 31; i++) d.append(opt(i, i));
  y.append(opt('', t('Year'))); for (let i = new Date().getFullYear(); i >= 1930; i--) y.append(opt(i, i));
  tz.append(opt('', t('Choose a city')));
  CITIES.forEach(([name, zone]) => tz.append(opt(zone, name)));
  const other = document.createElement('optgroup'); other.label = t('Other time zones');
  let zones = []; try { zones = Intl.supportedValuesOf('timeZone'); } catch { zones = []; }
  zones.forEach(z => other.append(opt(z, z.replaceAll('_', ' '))));
  tz.append(other);
  form[`${p}_unknown`].addEventListener('change', e => { form[`${p}_t`].disabled = e.target.checked; if (e.target.checked) form[`${p}_t`].value = ''; });
}

function readPerson(p, label) {
  const y = +form[`${p}_y`].value, m = +form[`${p}_m`].value, d = +form[`${p}_d`].value, zone = form[`${p}_tz`].value;
  const who = label === 'you' ? t('who.you', {}, 'you') : t('who.partner', {}, 'your partner');
  if (!y || !m || !d) throw new Error(t('err.date', { who }, `Please enter the full birth date for ${who}.`));
  if (!zone) throw new Error(t('err.zone', { who }, `Please choose where ${label === 'you' ? 'you were' : 'your partner was'} born.`));
  const tm = form[`${p}_unknown`].checked ? '' : form[`${p}_t`].value;
  const input = { year: y, month: m, day: d, timeZone: zone };
  if (tm) { const [h, mi] = tm.split(':').map(Number); input.hour = h; input.minute = mi; }
  try { return computeSaju(input); } catch { throw new Error(t('err.exists', { who }, `That date does not exist. Please check the birth date for ${who}.`)); }
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 두 사람 카드: 샘플의 서비스 카드(scard) 규격. 그림 자리에 일주 한자
function renderCard(el, card, who) {
  el.className = `scard ${card.element.toLowerCase()}`;
  el.innerHTML = `<span class="han">${card.han}</span><div><span class="who">${esc(who)}</span><h3>${card.title}</h3><p>${card.headline}</p><span class="meta">${card.ko} ${t('day pillar')}</span></div>`;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const err = $('#err'); err.hidden = true;
  let a, b;
  try { a = readPerson('a', 'you'); b = readPerson('b', 'your partner'); }
  catch (x) { err.textContent = x.message; err.hidden = false; err.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  const na = form.a_name.value.trim() || t('who.you', {}, 'You'), nb = form.b_name.value.trim() || t('who.partner', {}, 'Your partner');
  const match = computeMatch(a, b), pv = buildPreview(a, b, match, [na, nb]);
  renderCard($('#cardA'), pv.cards[0], na); renderCard($('#cardB'), pv.cards[1], nb);
  $('#free').innerHTML = renderFree(pv, [na, nb]);   // 대표 지시 #188: 무료 결과를 두껍게
  $('#chapters').innerHTML = renderChapters(pv.chapters);
  $('#relTitle').textContent = pv.relationTitle; $('#relLine').textContent = pv.oneLine;
  const notes = [];
  if (!a.timeKnown || !b.timeKnown) notes.push(t('note.time', {}, 'Birth time missing for at least one of you, so the hour pillar is left out.'));
  if (a.warnings.includes('term_boundary') || b.warnings.includes('term_boundary')) notes.push(t('note.term', {}, 'One of you was born within minutes of a solar term change. The month pillar could fall on either side.'));
  $('#notes').hidden = !notes.length; $('#notes').textContent = notes.join(' ');
  // 잠긴 목차에 두 사람 이름을 넣는다: 이미 "우리 것" 인 내용이 잠겨 있다고 느끼게 (마케팅 교본 2절 2번)
  const pair = form.a_name.value.trim() && form.b_name.value.trim() ? `${esc(na)} & ${esc(nb)}` : t('You two');
  $('#lockedList').innerHTML = pv.lockedSections.map((sec, i) => `<article class="scard blur"><div><span class="who">${String(i + 1).padStart(2, '0')}</span><h3>${pair}: ${esc(sec)}</h3><p>${t('locked.sub', {}, 'Written from your two charts. It appears after you unlock the report.')}</p></div></article>`).join('');
  // 입력을 이 브라우저에 남긴다 (결제 뒤 /unlock 에서 돌아왔을 때 다시 묻지 않으려고). 서버로는 가지 않는다.
  try { localStorage.setItem('inyeon_inputs', JSON.stringify(Object.fromEntries(['a_name','a_m','a_d','a_y','a_t','a_tz','a_unknown','b_name','b_m','b_d','b_y','b_t','b_tz','b_unknown'].map(k => [k, form[k].type === 'checkbox' ? form[k].checked : form[k].value])))); } catch {}
  const unlocked = !!savedKey(localStorage);
  $('.locked').hidden = unlocked;
  const rep = $('#report'); rep.hidden = !unlocked;
  if (unlocked) rep.innerHTML = renderReport(buildReport(a, b, match, [na, nb]));
  $('#chapters').hidden = unlocked;
  const named = !!(form.a_name.value.trim() && form.b_name.value.trim());
  $('#paywallTitle').textContent = named ? t('paywall.named', { a: na, b: nb }, `Unlock ${na} & ${nb}'s full reading`) : t('paywall.plain', {}, 'Unlock your full reading');
  lastShare = cardModel({ names: [na, nb], cards: pv.cards, score: pv.score, relationTitle: pv.relationTitle });
  $('#shareNote').textContent = '';
  const res = $('#result'); res.hidden = false;
  setReel($('#scoreNum'), pv.score);   // 샘플의 숫자 릴로 점수를 굴린다
  if (!new URLSearchParams(location.search).has('shot')) res.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// 네 기둥 표 (샘플의 .rp .pl 규격)
const PK = { hour: 'hour', day: 'day', month: 'month', year: 'year' };
const pillarsHtml = p => `<div class="rp">${['hour', 'day', 'month', 'year'].map(k => `<div class="pl"><span>${esc(t(`pillar.${k}`, {}, PK[k]))}</span>${p[k] ? `<b>${p[k].han[0]}</b><b>${p[k].han[1]}</b>` : '<b>?</b><b>?</b>'}</div>`).join('')}</div>`;
// 오행 균형 그래프 (샘플의 .prog 진행 막대 규격을 다섯 줄로)
const barsHtml = bal => `<div class="bars">${bal.bars.map(x => `<div class="prog"><span>${esc(t(`el.${x.element}`, {}, x.element))}</span><i><b style="transform:scaleX(${x.pct / 100})"></b></i><span>${x.n}</span></div>`).join('')}</div>`;

// 무료 결과 본문 (대표 지시 #188): 두 사람의 네 기둥 · 오행 균형 · 일주 성격 · 끌림과 마찰 3편. 글은 전부 content.mjs 에서 나온다
function renderFree(pv, names) {
  const person = (i) => {
    const c = pv.cards[i], bal = pv.balance[i];
    return `<div class="fp"><h2 class="who-h">${esc(names[i])} <span class="han">${c.han}</span> <span class="small">${esc(c.title)} · ${esc(pv.zodiac[i])}</span></h2>${pillarsHtml(pv.pillars[i])}${barsHtml(bal)}<p>${esc(c.core)}</p><p>${esc(c.love)}</p></div>`;
  };
  const secs = pv.free.map(s => `<h2>${esc(s.title)}</h2>${s.body.map(x => `<p>${esc(x)}</p>`).join('')}`).join('');
  return `<div class="lab">${esc(t('free.title', {}, 'Your two charts, read free'))}</div><div class="fp-grid">${person(0)}${person(1)}</div>${secs}`;
}
// 열여섯 장 목차: 첫 문장은 열어 두고, 나머지는 결제 뒤 (샘플의 FAQ 아코디언 .chk .ci 규격)
function renderChapters(chs) {
  return `<div class="lab chk-t"><span class="n">(04)</span>${esc(t('chapters.title', {}, 'Sixteen chapters in your full reading'))}</div><div class="chk in chapters">${chs.map(c => `<div class="ci open"><button type="button" aria-expanded="true"><span class="n">${String(c.n).padStart(2, '0')}</span>${esc(c.title)}<span class="pl"></span></button><div class="ex"><p>${esc(c.open)} <b>${esc(t('chapters.more', {}, 'Continues in your full reading.'))}</b></p></div></div>`).join('')}</div>`;
}

// 전체 리포트 (결제 뒤): 글은 전부 content.mjs 에서만 나온다
function renderReport(r) {
  const sec = (title, body) => `<h2>${esc(title)}</h2>${body.map(x => `<p>${esc(x)}</p>`).join('')}`;
  const people = r.people.map(p => `<h2 class="who-h">${esc(p.name)} <span class="han">${p.han}</span> <span class="small">${esc(p.title)}</span></h2><p>${esc(p.core)}</p><p>${esc(p.love)}</p><p>${esc(p.watch)}</p>${pillarsHtml(p.pillars)}`).join('');
  const chapters = r.chapters.map(c => `<h2><span class="small">${String(c.n).padStart(2, '0')}</span> ${esc(c.title)}</h2>${c.body.map(x => `<p>${esc(x)}</p>`).join('')}`).join('');
  return `<div class="lab"><span class="n">(04)</span>${esc(t('Your full reading', {}, 'Your full reading'))}</div>${people}${chapters}${r.notes.length ? `<p class="note">${esc(r.notes.join(' '))}</p>` : ''}<p class="fine">${esc(r.disclaimer)}</p>`;
}

// 공유 점수 카드: 휴대폰은 공유 창(그림 + 주소), 컴퓨터는 그림 내려받기
let lastShare = null;
async function makeCardBlob() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  drawCard(c.getContext('2d'), lastShare, location.host || 'inyeon');
  return new Promise(r => c.toBlob(r, 'image/png'));
}
$('#share').addEventListener('click', async () => {
  if (!lastShare) return;
  const note = $('#shareNote'), url = shareUrl(location.origin + location.pathname);
  try {
    const blob = await makeCardBlob();
    const file = new File([blob], 'inyeon-match.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: t('share.text', { score: lastShare.score }, `Our Korean saju match: ${lastShare.score}. What is yours?`), url });
      return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'inyeon-match.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    try { await navigator.clipboard.writeText(url); note.textContent = t('share.saved', {}, 'Card saved. Link copied too.'); } catch { note.textContent = t('share.saved2', {}, 'Card saved.'); }
  } catch (x) { if (x && x.name !== 'AbortError') note.textContent = t('share.fail', {}, 'Could not make the card on this browser.'); }
});

// 자체 주문서 (대표 지시 #192): 우리 디자인의 주문서 창 안에 Gumroad 카드 입력창을 띄운다. 카드 정보는 Gumroad 창 안에서만 다룬다
const order = $('#order');
function openOrder() {
  if (!CHECKOUT_URL) { $('#buyNote').textContent = t('buy.soon', {}, 'Checkout opens soon. Your preview stays free.'); return; }
  const url = checkoutUrl(CHECKOUT_URL, { orderId: newOrderId(), utm: UTM }) + '&wanted=true';
  const fr = $('#orderFrame'); if (fr.src !== url) fr.src = url;
  $('#orderPair').textContent = $('#paywallTitle').textContent;
  order.hidden = false; requestAnimationFrame(() => order.classList.add('open'));
  document.body.style.overflow = 'hidden';
}
function closeOrder() { order.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => { order.hidden = true; }, 400); }
$('#buy').addEventListener('click', openOrder);
$('#orderX').addEventListener('click', closeOrder);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !order.hidden) closeOrder(); });

// 결제 뒤 돌아왔을 때(?unlocked) 또는 키가 있을 때: 남겨 둔 입력으로 바로 결과를 연다
if (savedKey(localStorage)) {
  try {
    const saved = JSON.parse(localStorage.getItem('inyeon_inputs') || 'null');
    if (saved) { for (const [k, v] of Object.entries(saved)) { if (form[k]) { if (form[k].type === 'checkbox') form[k].checked = !!v; else form[k].value = v; } } form.a_t.disabled = form.a_unknown.checked; form.b_t.disabled = form.b_unknown.checked; form.requestSubmit(); }
  } catch {}
}

// 시험 · 캡처용: ?demo 를 붙이면 예시 값(지어낸 날짜)으로 채우고 결과까지 연다
if (new URLSearchParams(location.search).has('demo')) {
  const set = (k, v) => { form[k].value = v; };
  set('a_name', 'Ava'); set('a_m', 5); set('a_d', 3); set('a_y', 1994); set('a_t', '08:20'); set('a_tz', 'America/Los_Angeles');
  set('b_name', 'Noah'); set('b_m', 11); set('b_d', 22); set('b_y', 1992); set('b_tz', 'America/New_York');
  form.b_unknown.checked = true; form.b_t.disabled = true;
  form.requestSubmit();
}
