// /unlock: 라이선스 키 확인 → 브라우저에 저장 → 첫 화면이 전체 리포트를 그린다
import { verifyKey, saveKey, cleanKey } from './verify.mjs';

const $ = s => document.querySelector(s);
const MSG = {
  notfound: 'That key was not found for this product. Check for typos, or copy it again from your receipt.',
  refunded: 'This purchase was refunded, so the reading is closed.',
  uses: 'This key has been used on too many devices. Reply to your receipt email and we will reset it.',
  network: 'Could not reach the license server. Please try again in a moment.',
};
const q = new URLSearchParams(location.search).get('key');
if (q) $('#key').value = cleanKey(q);

$('#uf').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('#uerr'), go = $('#go'); err.hidden = true;
  const key = cleanKey($('#key').value);
  if (key.length < 8) { err.textContent = 'Please paste the whole license key.'; err.hidden = false; return; }
  go.disabled = true; go.textContent = 'Checking…';
  const r = await verifyKey(key);
  go.disabled = false; go.textContent = 'Open my reading';
  if (!r.ok) { err.textContent = MSG[r.reason] || MSG.notfound; err.hidden = false; return; }
  saveKey(localStorage, key);
  location.href = './?unlocked=1#start';
});
