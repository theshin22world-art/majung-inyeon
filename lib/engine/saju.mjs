// 마중물 K-사주 엔진: 태어난 날짜 · 시각 · 도시(시간대) → 네 기둥 · 오행 · 띠
// 외부 라이브러리 없음. 브라우저와 Node 양쪽에서 같은 파일을 쓴다.
//
// 규칙 (바꾸면 tests/engine.test.mjs 도 같이 바꿀 것)
// 1. 해(年) 기둥은 입춘(태양 황경 315도) 순간에 바뀐다. 설날이 아니다.
// 2. 달(月) 기둥은 12절(황경 315도부터 30도 간격) 순간에 바뀐다.
// 3. 날(日) 기둥은 율리우스 날수로 센다. 밤 11시(자시)부터 다음 날로 친다 (lateZi: 'next' 기본).
// 4. 날 · 시 기둥은 "그 지역 표준시"로 본다. 서머타임은 뺀다. 경도를 주면 지방 평균태양시로 한 번 더 고친다.
// 5. 태양 황경 계산 오차는 최대 0.01도(시간으로 약 15분). 절기 경계 30분 안쪽에 태어난 사람은 boundary 경고를 붙인다.

export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const STEMS_KO = ['Gap', 'Eul', 'Byeong', 'Jeong', 'Mu', 'Gi', 'Gyeong', 'Sin', 'Im', 'Gye'];
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const BRANCHES_KO = ['Ja', 'Chuk', 'In', 'Myo', 'Jin', 'Sa', 'O', 'Mi', 'Sin', 'Yu', 'Sul', 'Hae'];
export const ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
export const ELEMENTS = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
const STEM_ELEMENT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
const BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

const rad = d => d * Math.PI / 180;
const mod = (a, n) => ((a % n) + n) % n;

/** 그레고리력 날짜 → 율리우스 날 번호 (정오 기준 정수) */
export function jdn(y, m, d) {
  const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

// 지구 자전 보정값(초). 10년 간격 표를 직선으로 잇는다. 1900~2050 밖은 끝값을 쓴다.
const DT = [[1900, -3], [1910, 10], [1920, 21], [1930, 24], [1940, 24], [1950, 29], [1960, 33], [1970, 40], [1980, 51], [1990, 57], [2000, 64], [2010, 66], [2020, 69], [2030, 70], [2050, 75]];
function deltaT(year) {
  if (year <= DT[0][0]) return DT[0][1];
  for (let i = 1; i < DT.length; i++) if (year <= DT[i][0]) { const [y0, v0] = DT[i - 1], [y1, v1] = DT[i]; return v0 + (v1 - v0) * (year - y0) / (y1 - y0); }
  return DT[DT.length - 1][1];
}

/** 어떤 순간(UTC 밀리초)의 태양 겉보기 황경(도, 0~360) */
export function solarLongitude(utcMs) {
  const year = 1970 + utcMs / 31556952000;
  const jde = utcMs / 86400000 + 2440587.5 + deltaT(year) / 86400;
  const T = (jde - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = rad(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  const omega = rad(125.04 - 1934.136 * T);
  return mod(L0 + C - 0.00569 - 0.00478 * Math.sin(omega), 360);
}

/** 황경이 target 도가 되는 순간(UTC 밀리초)을 nearMs 근처에서 찾는다. 시험과 경계 안내에 쓴다. */
export function solarTermTime(target, nearMs) {
  let lo = nearMs - 20 * 86400000, hi = nearMs + 20 * 86400000;
  const f = t => mod(solarLongitude(t) - target + 180, 360) - 180;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; }
  return Math.round((lo + hi) / 2);
}

/** 시간대의 UTC 차이(분). 그 순간 실제로 쓰인 값(서머타임 포함). */
export function tzOffsetMin(utcMs, timeZone) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const p = Object.fromEntries(f.formatToParts(new Date(utcMs)).map(x => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / 60000);
}

/** 그 해 그 지역의 표준시 차이(분): 1월과 7월 중 작은 값 (서머타임은 늘 더하는 쪽이므로) */
export function standardOffsetMin(year, timeZone) {
  return Math.min(tzOffsetMin(Date.UTC(year, 0, 15, 12), timeZone), tzOffsetMin(Date.UTC(year, 6, 15, 12), timeZone));
}

/** 벽시계 시각 → UTC 밀리초. 서머타임으로 없는 시각이면 gap=true (한 시간 뒤로 민 값). */
export function wallToUtc(y, m, d, h, min, timeZone) {
  const naive = Date.UTC(y, m - 1, d, h, min);
  let utc = naive - tzOffsetMin(naive, timeZone) * 60000;
  utc = naive - tzOffsetMin(utc, timeZone) * 60000;
  const back = utc + tzOffsetMin(utc, timeZone) * 60000;
  return { utcMs: utc, gap: back !== naive };
}

const pillar = i => { const s = mod(i, 10), b = mod(i, 12); return { index: mod(i, 60), stem: s, branch: b, han: STEMS[s] + BRANCHES[b], ko: `${STEMS_KO[s]}-${BRANCHES_KO[b].toLowerCase()}`, element: ELEMENTS[STEM_ELEMENT[s]], yang: s % 2 === 0, animal: ANIMALS[b] }; };
// 천간 s, 지지 b 를 가진 60갑자 번호
const sexagenary = (s, b) => { for (let i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return i; throw new Error('없는 조합'); };

/**
 * 사주 계산.
 * input: { year, month, day, hour, minute, timeZone, longitude?, lateZi? }
 *   hour 를 안 주면(undefined · null) 시각 모름: 시 기둥은 null, 정오로 해 · 달을 계산하고 dayUncertain 을 알려 준다.
 *   timeZone: 'America/New_York' 같은 IANA 이름. longitude: 동경 +, 서경 -. 주면 지방 평균태양시로 고친다.
 */
export function computeSaju(input) {
  const { year, month, day, timeZone, longitude = null, lateZi = 'next' } = input;
  const timeKnown = input.hour !== undefined && input.hour !== null && input.hour !== '';
  const hour = timeKnown ? +input.hour : 12, minute = timeKnown ? +(input.minute || 0) : 0;
  if (![year, month, day].every(Number.isInteger)) throw new Error('year, month, day 는 정수여야 합니다');
  if (year < 1900 || year > 2100) throw new Error('1900~2100년만 계산합니다');
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) throw new Error('없는 날짜입니다');
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) throw new Error('없는 시각입니다');
  if (!timeZone) throw new Error('timeZone 이 필요합니다');

  const { utcMs, gap } = wallToUtc(year, month, day, hour, minute, timeZone);
  const warnings = [];
  if (gap) warnings.push('dst_gap');

  // 해 · 달: 실제 순간의 태양 황경으로 정한다 (어느 나라에서 태어났든 같은 순간이면 같은 답)
  const lon = solarLongitude(utcMs);
  const u = new Date(utcMs);
  let sajuYear = u.getUTCFullYear();
  if (u.getUTCMonth() <= 1 && lon >= 270 && lon < 315) sajuYear -= 1;
  const yearP = pillar(sexagenary(mod(sajuYear - 4, 10), mod(sajuYear - 4, 12)));
  const monthNo = Math.floor(mod(lon - 315, 360) / 30);           // 0 = 인월(입춘부터)
  const monthBranch = mod(monthNo + 2, 12);
  const monthStem = mod((yearP.stem % 5) * 2 + 2 + monthNo, 10);
  const monthP = pillar(sexagenary(monthStem, monthBranch));
  const toEdge = Math.min(mod(lon - 315, 30), 30 - mod(lon - 315, 30));   // 가장 가까운 달 경계까지(도)
  if (toEdge < 0.02) warnings.push('term_boundary');

  // 날 · 시: 표준시(서머타임 제거) 또는 지방 평균태양시
  const stdOff = standardOffsetMin(year, timeZone);
  const localOff = longitude === null ? stdOff : longitude * 4;
  const local = new Date(utcMs + localOff * 60000);
  let ly = local.getUTCFullYear(), lm = local.getUTCMonth() + 1, ld = local.getUTCDate();
  const lh = local.getUTCHours(), lmin = local.getUTCMinutes();
  let dayNo = jdn(ly, lm, ld);
  if (lateZi === 'next' && lh === 23 && timeKnown) dayNo += 1;
  const dayP = pillar(dayNo + 49);
  let hourP = null;
  if (timeKnown) {
    const hb = Math.floor(mod(lh + 1, 24) / 2);
    hourP = pillar(sexagenary(mod((dayP.stem % 5) * 2 + hb, 10), hb));
    const minsIntoSlot = mod(lh + 1, 2) * 60 + lmin;
    if (minsIntoSlot < 10 || minsIntoSlot >= 110) warnings.push('hour_boundary');
  } else {
    warnings.push('time_unknown');
  }

  const pillars = { year: yearP, month: monthP, day: dayP, hour: hourP };
  const elements = Object.fromEntries(ELEMENTS.map(e => [e, 0]));
  for (const p of Object.values(pillars)) if (p) { elements[ELEMENTS[STEM_ELEMENT[p.stem]]]++; elements[ELEMENTS[BRANCH_ELEMENT[p.branch]]]++; }
  const sorted = Object.entries(elements).sort((a, b) => b[1] - a[1]);
  return {
    pillars, elements,
    strongest: sorted[0][0],
    missing: sorted.filter(([, n]) => n === 0).map(([e]) => e),
    dayMaster: { element: dayP.element, yang: dayP.yang, label: `${dayP.yang ? 'Yang' : 'Yin'} ${dayP.element}` },
    zodiac: yearP.animal,
    sajuYear, timeKnown, warnings,
    debug: { utc: new Date(utcMs).toISOString(), solarLongitude: +lon.toFixed(4), localClock: `${ly}-${String(lm).padStart(2, '0')}-${String(ld).padStart(2, '0')} ${String(lh).padStart(2, '0')}:${String(lmin).padStart(2, '0')}`, offsetUsedMin: localOff },
  };
}

// ---------- 궁합 ----------
// 오행 관계: 0 같음 · 1 내가 낳음 · 2 내가 누름 · 3 나를 누름 · 4 나를 낳음
const relation = (a, b) => mod(b - a, 5);
const SIX_HARMONY = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
const TRIADS = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]];
const has = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** 두 사람 사주 → 궁합 점수(40~98)와 근거. 같은 입력이면 늘 같은 답. */
export function computeMatch(a, b) {
  const reasons = [];
  let score = 62;
  const ea = ELEMENTS.indexOf(a.dayMaster.element), eb = ELEMENTS.indexOf(b.dayMaster.element);
  const rel = relation(ea, eb);
  const REL = { 0: [6, 'mirror'], 1: [12, 'giver'], 4: [12, 'receiver'], 2: [-2, 'shaper'], 3: [-2, 'shaped'] };
  score += REL[rel][0]; reasons.push({ key: `daymaster_${REL[rel][1]}`, points: REL[rel][0] });
  if (mod(a.pillars.day.stem - b.pillars.day.stem, 10) === 5) { score += 10; reasons.push({ key: 'stem_union', points: 10 }); }
  const pairs = [['day', 8, 'day'], ['year', 5, 'year'], ['month', 4, 'month']];
  for (const [k, w, name] of pairs) {
    const x = a.pillars[k].branch, y = b.pillars[k].branch;
    if (has(SIX_HARMONY, x, y)) { score += w; reasons.push({ key: `${name}_harmony`, points: w }); }
    else if (x !== y && TRIADS.some(t => t.includes(x) && t.includes(y))) { score += w - 2; reasons.push({ key: `${name}_triad`, points: w - 2 }); }
    else if (mod(x - y, 12) === 6) { score -= w - 2; reasons.push({ key: `${name}_clash`, points: -(w - 2) }); }
  }
  const fills = a.missing.filter(e => b.elements[e] >= 2).length + b.missing.filter(e => a.elements[e] >= 2).length;
  if (fills) { const pts = Math.min(8, fills * 4); score += pts; reasons.push({ key: 'fills_missing', points: pts }); }
  return { score: Math.max(40, Math.min(98, score)), reasons, relation: REL[rel][1] };
}
