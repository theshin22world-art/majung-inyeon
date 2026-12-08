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

// 마찰 줄이기(북극성 교차 검토 #167 반영): 키 전체(8자 x 4)를 붙여 넣으면 버튼을 누르지 않아도 바로 확인한다.
// 주소에 ?key= 가 붙어 왔을 때도 같다.
const FULL = 35;   // XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX
let autoDone = false;
function autoGo() {
  if (autoDone || cleanKey($('#key').value).length < FULL) return;
  autoDone = true; $('#uf').requestSubmit();
}
$('#key').addEventListener('input', () => setTimeout(autoGo, 50));
$('#key').addEventListener('paste', () => setTimeout(autoGo, 50));
if (q && cleanKey(q).length >= FULL) setTimeout(autoGo, 0);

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
