// 광고 추적 꼬리표 (HQ 규칙 17장): 광고 링크의 utm 값을 받아 두었다가 결제 주소 · 주문에 그대로 넘긴다.
// 주문번호는 마중물 팀 코드 CLA- 로 시작한다 (HQ 규칙 14장: 통장 하나, 팀 꼬리표로 매출 구분).
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
const clean = v => String(v ?? '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 40);

// 주소의 ?utm_... 를 읽는다. 없는 값은 빼고 돌려준다.
export function readUtm(search) {
  const q = new URLSearchParams(search || '');
  const out = {};
  for (const k of UTM_KEYS) { const v = clean(q.get(k)); if (v) out[k] = v; }
  return out;
}

// 처음 들어온 광고를 기억한다 (같은 창에서 다른 페이지로 갔다 와도 유지). 새 utm 이 오면 그것으로 바꾼다.
export function rememberUtm(search, store) {
  const now = readUtm(search);
  try {
    if (Object.keys(now).length) { store.setItem('inyeon_utm', JSON.stringify(now)); return now; }
    const old = JSON.parse(store.getItem('inyeon_utm') || '{}');
    return old && typeof old === 'object' ? readUtm(new URLSearchParams(old).toString()) : {};
  } catch { return now; }
}

// 주문번호: CLA-YYMMDD-무작위 8자 (HQ 결제 창구 형식 CLA-[A-Za-z0-9_-]{6,60} 에 맞춤)
export function newOrderId(now = new Date(), rand = Math.random) {
  const d = new Date(now.getTime() + 9 * 36e5).toISOString().slice(2, 10).replaceAll('-', '');
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let r = ''; for (let i = 0; i < 8; i++) r += abc[Math.floor(rand() * abc.length)];
  return `CLA-${d}-${r}`;
}

// 결제 주소에 주문번호 · 팀 코드 · utm 을 붙인다. 결제사 주소에 원래 있던 값은 지우지 않는다.
export function checkoutUrl(base, { orderId, utm = {} }) {
  const u = new URL(base);
  u.searchParams.set('ref', 'CLA');
  if (orderId) u.searchParams.set('order_id', orderId);
  for (const [k, v] of Object.entries(utm)) if (UTM_KEYS.includes(k) && v) u.searchParams.set(k, clean(v));
  return u.toString();
}
