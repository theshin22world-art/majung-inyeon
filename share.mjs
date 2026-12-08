// 공유 점수 카드 (마케팅 교본 2절 7번 · 인터뷰 킬러 작전 1번 "커플 공유 고리")
// 무료 맛보기 결과를 스토리 크기(1080x1920) 그림으로 만든다. 생년월일 · 시간 · 도시는 그림과 주소 어디에도 넣지 않는다.
export const W = 1080, H = 1920;
const COLORS = { wood: '#3f7d5a', fire: '#c8553d', earth: '#b0863a', metal: '#7d848f', water: '#2f5d8a' };
const clip = (s, n) => { const t = String(s ?? '').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };

// 그림에 넣을 글자만 고른다 (시험 대상: 생년월일 같은 개인 정보가 섞이지 않는지)
export function cardModel({ names = [], cards = [], score = 0, relationTitle = '' }) {
  const s = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  return {
    score: s,
    title: clip(relationTitle, 34),
    people: [0, 1].map(i => ({
      name: clip(names[i] || (i ? 'Partner' : 'Me'), 14),
      han: clip(cards[i]?.han, 2),
      ko: clip(cards[i]?.ko, 12),
      label: clip(cards[i]?.title, 26),
      color: COLORS[String(cards[i]?.element || '').toLowerCase()] || '#5b544a',
    })),
  };
}

// 공유 주소: 받은 사람이 들어오면 어디서 왔는지(share) 셀 수 있게 utm 만 붙인다
export function shareUrl(origin) {
  const u = new URL(origin);
  u.search = ''; u.hash = '';
  u.searchParams.set('utm_source', 'share');
  u.searchParams.set('utm_medium', 'card');
  u.searchParams.set('utm_campaign', 'cla-inyeon-share');
  return u.toString();
}

// 캔버스에 그린다 (브라우저 전용)
export function drawCard(ctx, m, host) {
  const serif = '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
  const han = '"Noto Serif KR","Songti SC","Batang","MS Mincho",serif';
  const sans = '-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
  ctx.fillStyle = '#f6f1e7'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#d9cfbd'; ctx.lineWidth = 4; ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#b23a2b'; ctx.font = `700 92px ${han}`; ctx.fillText('인연', W / 2, 230);
  ctx.fillStyle = '#5b544a'; ctx.font = `600 34px ${sans}`; ctx.fillText('KOREAN SAJU MATCH', W / 2, 296);
  // 점수 고리
  const cx = W / 2, cy = 640, r = 210;
  ctx.lineWidth = 34; ctx.lineCap = 'round';
  ctx.strokeStyle = '#efe7d8'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#b23a2b'; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (m.score / 100)); ctx.stroke();
  ctx.fillStyle = '#1d1a16'; ctx.font = `600 170px ${serif}`; ctx.fillText(String(m.score), cx, cy + 58);
  ctx.fillStyle = '#5b544a'; ctx.font = `500 36px ${sans}`; ctx.fillText('Saju match score', cx, cy + 300);
  ctx.fillStyle = '#1d1a16'; ctx.font = `600 58px ${serif}`; ctx.fillText(m.title, cx, 1080);
  // 두 사람 카드
  m.people.forEach((p, i) => {
    const x = 120 + i * 440, y = 1170, w = 400, h = 460;
    ctx.fillStyle = p.color; roundRect(ctx, x, y, w, h, 36); ctx.fill();
    ctx.fillStyle = '#fff8f0';
    ctx.font = `600 38px ${sans}`; ctx.fillText(p.name, x + w / 2, y + 74);
    ctx.font = `700 150px ${han}`; ctx.fillText(p.han, x + w / 2, y + 260);
    ctx.font = `500 32px ${sans}`; ctx.fillText(`${p.ko} day pillar`, x + w / 2, y + 330);
    ctx.font = `600 34px ${serif}`; ctx.fillText(p.label, x + w / 2, y + 400);
  });
  ctx.fillStyle = '#1d1a16'; ctx.font = `600 40px ${sans}`; ctx.fillText('What is your match?', W / 2, 1730);
  ctx.fillStyle = '#5b544a'; ctx.font = `500 34px ${sans}`; ctx.fillText(host, W / 2, 1786);
  ctx.font = `400 26px ${sans}`; ctx.fillText('For reflection and enjoyment.', W / 2, 1830);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
