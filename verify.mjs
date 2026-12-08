// Gumroad 라이선스 키 확인 (결제 뒤 전체 리포트 잠금 열기). 비밀값 없음: 상품 ID 와 키만 보낸다.
export const PRODUCT_ID = 'UaLJ4P7T9jSXC5ozvP6gEw==';
export const VERIFY_URL = 'https://api.gumroad.com/v2/licenses/verify';
export const MAX_USES = 12;   // 한 키로 리포트를 다시 여는 횟수 상한 (두 사람 · 여러 기기 감안)
const KEY = 'inyeon_key';

export const cleanKey = s => String(s || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 64);

// Gumroad 응답을 판정한다. 환불 · 분쟁이면 거절, 사용 횟수 초과면 거절.
export function judge(resp, maxUses = MAX_USES) {
  if (!resp || resp.success !== true || !resp.purchase) return { ok: false, reason: 'notfound' };
  const p = resp.purchase;
  if (p.refunded || p.chargebacked || p.disputed) return { ok: false, reason: 'refunded' };
  if (Number(resp.uses) > maxUses) return { ok: false, reason: 'uses' };
  return { ok: true, email: p.email || '', orderId: p.custom_fields?.order_id || '' };
}

export async function verifyKey(key, fetchFn = fetch) {
  const body = new URLSearchParams({ product_id: PRODUCT_ID, license_key: cleanKey(key), increment_uses_count: 'true' });
  let resp;
  try {
    const r = await fetchFn(VERIFY_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    resp = await r.json();
  } catch { return { ok: false, reason: 'network' }; }
  return judge(resp);
}

export const savedKey = store => { try { return cleanKey(store.getItem(KEY)); } catch { return ''; } };
export const saveKey = (store, key) => { try { store.setItem(KEY, cleanKey(key)); } catch {} };
