// /start: 1호(./)와 2호(./b)로 반반 나눠 보낸다 (대표 지시 #190). 한 번 간 쪽은 같은 브라우저에서 유지한다 (같은 사람이 두 화면을 보지 않게).
let side = '';
try { side = localStorage.getItem('inyeon_side') || ''; } catch {}
if (side !== 'a' && side !== 'b') { side = Math.random() < 0.5 ? 'a' : 'b'; try { localStorage.setItem('inyeon_side', side); } catch {} }
location.replace((side === 'b' ? './b' : './') + location.search + location.hash);
