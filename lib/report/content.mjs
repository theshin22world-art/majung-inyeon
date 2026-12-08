// 리포트 글감. 60갑자 카드 = 천간 10개 x 지지 12개 글을 엮어 만든다 (실제로 쓰이는 조합은 60개).
// 글 규칙: 장담하지 않는다 · 건강과 돈을 말하지 않는다 · 겁주지 않는다 · 줄표를 쓰지 않는다.
import { STEMS, BRANCHES, STEMS_KO, BRANCHES_KO, ANIMALS, ELEMENTS } from '../engine/saju.mjs';

export const STEM_CARD = [
  { name: 'Yang Wood', image: 'a tall pine', core: 'You grow in one direction and you do not bend easily. People lean on you because you stay where you said you would be.', love: 'In love you offer steadiness and a clear sense of where things are going.', watch: 'You can hold a position long after it stopped helping you. Let your partner move you sometimes.' },
  { name: 'Yin Wood', image: 'a climbing vine', core: 'You find a way around almost anything. Your strength is flexibility and a quiet kind of persistence.', love: 'In love you adapt, read the room, and keep the connection alive through small daily gestures.', watch: 'You may adjust so smoothly that nobody notices what it cost you. Say what you need out loud.' },
  { name: 'Yang Fire', image: 'the midday sun', core: 'You are warm, visible, and generous with your attention. A room feels different when you walk in.', love: 'In love you are open about how you feel and you make your partner feel chosen.', watch: 'Your light can be a lot at close range. Leave space for a quieter person to speak first.' },
  { name: 'Yin Fire', image: 'a candle in a dark room', core: 'You notice what others miss. Your warmth is focused, and it means the most to the few people close to you.', love: 'In love you are attentive and loyal, and you remember the small things.', watch: 'Your mood flickers with the air around you. Tell your partner when you need calm instead of waiting to be asked.' },
  { name: 'Yang Earth', image: 'a mountain', core: 'You are solid and slow to shake. You would rather be reliable than exciting, and people trust you for it.', love: 'In love you protect, provide stability, and stay through the difficult seasons.', watch: 'You can go silent and immovable in a disagreement. A few words early will save a long standoff.' },
  { name: 'Yin Earth', image: 'a garden field', core: 'You help things grow. You are practical and nurturing, and you pay attention to what people actually need.', love: 'In love you take care of the details that make a shared life feel easy.', watch: 'You give so steadily that you can forget to ask for anything back. Receiving is part of the bond too.' },
  { name: 'Yang Metal', image: 'a forged blade', core: 'You are direct, principled, and decisive. You would rather hear a hard truth than a comfortable story.', love: 'In love you are fiercely loyal and you say what you mean.', watch: 'Your honesty can land harder than you intend. Choose the moment, and add the warmth you already feel.' },
  { name: 'Yin Metal', image: 'a polished jewel', core: 'You have refined taste and high standards. You shine most when someone sees your worth without being told.', love: 'In love you are thoughtful and precise, and you want something real instead of something loud.', watch: 'You may hold a small hurt quietly until it hardens. Bring it up while it is still small.' },
  { name: 'Yang Water', image: 'the open sea', core: 'You think big and move freely. You are curious and resourceful, and you are hard to contain.', love: 'In love you bring adventure, ideas, and a wide view of what life together could be.', watch: 'You can drift toward the next horizon. Come back to shore on purpose, and often.' },
  { name: 'Yin Water', image: 'a gentle rain', core: 'You are intuitive, soft spoken, and deeper than you first appear. You understand people without many words.', love: 'In love you are tender and perceptive, and you sense what your partner feels before they say it.', watch: 'You absorb the moods around you. Keep a little time that belongs only to you.' },
];

export const BRANCH_CARD = [
  { trait: 'quick and resourceful', gift: 'You spot an opening early and you make the most of very little.' },
  { trait: 'patient and dependable', gift: 'You finish what you start, even when no one is watching.' },
  { trait: 'bold and protective', gift: 'You step forward first and you defend the people you love.' },
  { trait: 'gentle and diplomatic', gift: 'You keep the peace and make a home feel soft.' },
  { trait: 'ambitious and magnetic', gift: 'You carry big plans and people tend to follow you into them.' },
  { trait: 'wise and private', gift: 'You think before you speak and you see beneath the surface.' },
  { trait: 'free and energetic', gift: 'You bring movement and momentum wherever you go.' },
  { trait: 'kind and artistic', gift: 'You soften hard edges and notice beauty in ordinary days.' },
  { trait: 'clever and playful', gift: 'You solve problems sideways and keep things light.' },
  { trait: 'precise and honest', gift: 'You care about getting it right and you say so.' },
  { trait: 'loyal and fair', gift: 'You stand by your people and you keep your word.' },
  { trait: 'generous and sincere', gift: 'You enjoy life openly and you share what you have.' },
];

/** 60갑자 카드 한 장 (날 기둥 번호 0~59) */
export function dayCard(index) {
  const s = index % 10, b = index % 12, S = STEM_CARD[s], B = BRANCH_CARD[b];
  return {
    index, han: STEMS[s] + BRANCHES[b], ko: `${STEMS_KO[s]}-${BRANCHES_KO[b].toLowerCase()}`,
    title: `${S.name} ${ANIMALS[b]}`, image: S.image, element: ELEMENTS[Math.floor(s / 2)],
    headline: `Like ${S.image}, with a ${B.trait} heart.`,
    core: `${S.core} ${B.gift}`, love: S.love, watch: S.watch,
  };
}
export const ALL_CARDS = Array.from({ length: 60 }, (_, i) => dayCard(i));

export const RELATION_TEXT = {
  mirror: { title: 'Two of a kind', line: 'You share the same core element, so you understand each other without much explaining.', deep: 'Being so alike is comforting, and it also means you share the same blind spots. Take turns leading so you do not compete for the same role.' },
  giver: { title: 'One feeds the other', line: 'Your elements sit next to each other in the cycle of growth: one of you naturally nourishes the other.', deep: 'This is one of the gentlest pairings in Korean Saju. Keep it balanced by making sure the one who gives is also looked after.' },
  receiver: { title: 'One feeds the other', line: 'Your elements sit next to each other in the cycle of growth: one of you naturally nourishes the other.', deep: 'This is one of the gentlest pairings in Korean Saju. Keep it balanced by making sure the one who gives is also looked after.' },
  shaper: { title: 'Spark and structure', line: 'Your elements push on each other. That creates attraction, and it asks for patience.', deep: 'In Saju this is the pairing of challenge: one element shapes the other, the way a river shapes its banks. Couples like this often grow the most, as long as shaping does not turn into controlling.' },
  shaped: { title: 'Spark and structure', line: 'Your elements push on each other. That creates attraction, and it asks for patience.', deep: 'In Saju this is the pairing of challenge: one element shapes the other, the way a river shapes its banks. Couples like this often grow the most, as long as shaping does not turn into controlling.' },
};

export const REASON_TEXT = {
  stem_union: 'Your day stems form one of the five classic unions. Traditionally this is read as a natural pull toward each other.',
  day_harmony: 'Your day branches are a harmony pair. Everyday life together tends to feel easy.',
  day_triad: 'Your day branches belong to the same triad. You tend to want the same kind of life.',
  day_clash: 'Your day branches sit opposite each other. Your daily rhythms differ, so agree on routines early.',
  year_harmony: 'Your zodiac animals are a harmony pair. Friends and family tend to see you as a natural match.',
  year_triad: 'Your zodiac animals belong to the same triad. You tend to share values and humor.',
  year_clash: 'Your zodiac animals sit opposite each other. You come from different worlds, which keeps things interesting.',
  month_harmony: 'Your month branches are a harmony pair. Your working styles and family habits blend well.',
  month_triad: 'Your month branches belong to the same triad. You tend to support each other\'s ambitions.',
  month_clash: 'Your month branches sit opposite each other. Expect different ideas about work and family pace.',
  fills_missing: 'One of you is rich in an element the other is missing. Each of you tends to supply what the other lacks.',
};

// 2027년은 丁未(정미)년: 불의 해. 각 사람의 일간 오행이 불과 어떤 관계인지로 한 줄을 고른다.
const YEAR_2027 = {
  Wood: '2027 is a Fire year, and Wood feeds Fire. Expect a year that asks you to give energy and show your work.',
  Fire: '2027 is a Fire year, the same element as your core. Expect a year that amplifies what you already are.',
  Earth: '2027 is a Fire year, and Fire feeds Earth. Expect a year where support tends to arrive when you ask for it.',
  Metal: '2027 is a Fire year, and Fire shapes Metal. Expect a year of pressure that refines you, so pace yourself.',
  Water: '2027 is a Fire year, and Water tempers Fire. Expect a year where you are the calm one, with a lot to manage.',
};
const ELEMENT_NOTE = { Wood: 'growth and direction', Fire: 'warmth and expression', Earth: 'stability and care', Metal: 'clarity and standards', Water: 'depth and flexibility' };

/** 무료 맛보기: 결제 전에 보여 주는 것 */
export function buildPreview(a, b, match) {
  const ca = dayCard(a.pillars.day.index), cb = dayCard(b.pillars.day.index), rel = RELATION_TEXT[match.relation];
  return { cards: [ca, cb], score: match.score, relationTitle: rel.title, oneLine: rel.line, lockedSections: ['Why your elements fit', 'Where you click', 'Where to be careful', 'Your 2027 together', 'Shareable score card'] };
}

/** 유료 리포트 전체 (글 구조). AI 작가는 이 뼈대의 문장을 다듬는 데만 쓴다. 사실은 여기서만 나온다. */
export function buildReport(a, b, match, names = ['You', 'Your partner']) {
  const pv = buildPreview(a, b, match), rel = RELATION_TEXT[match.relation];
  const good = match.reasons.filter(r => r.points > 0 && REASON_TEXT[r.key]).map(r => REASON_TEXT[r.key]);
  const care = match.reasons.filter(r => r.points < 0 && REASON_TEXT[r.key]).map(r => REASON_TEXT[r.key]);
  const balance = [a, b].map((p, i) => `${names[i]}: strongest in ${p.strongest} (${ELEMENT_NOTE[p.strongest]})${p.missing.length ? `, with little ${p.missing.join(' and ')}` : ', with all five elements present'}.`);
  const notes = [];
  for (const [i, p] of [a, b].entries()) {
    if (p.warnings.includes('time_unknown')) notes.push(`${names[i]}: birth time unknown, so the hour pillar is left out of this reading.`);
    if (p.warnings.includes('term_boundary')) notes.push(`${names[i]}: born within minutes of a solar term change. The month pillar could fall on either side.`);
  }
  return {
    cover: { names, score: match.score, title: rel.title },
    people: pv.cards.map((c, i) => ({ name: names[i], ...c, pillars: [a, b][i].pillars, zodiac: [a, b][i].zodiac })),
    elements: { title: 'Why your elements fit', body: [rel.line, rel.deep, ...balance] },
    strengths: { title: 'Where you click', body: good.length ? good : ['Your charts do not show a classic harmony pair, which is common. Your connection rests on choice and habit instead of on an automatic pull.'] },
    care: { title: 'Where to be careful', body: [...care, pv.cards[0].watch, pv.cards[1].watch] },
    year2027: { title: 'Your 2027 together', body: [a, b].map((p, i) => `${names[i]}: ${YEAR_2027[p.dayMaster.element]}`) },
    notes,
    disclaimer: 'Saju is a traditional Korean way of reading birth data. This report is for reflection and enjoyment. It is not advice about health, money, or legal matters, and it does not predict events.',
  };
}
