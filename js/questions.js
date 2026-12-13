// Unified 90-Question Pool + Russkiy Lab Sync + Custom Theme Deck + Adaptive Picker

import { CASE_QUESTIONS } from './questions-cases.js';
import { VERB_QUESTIONS } from './questions-verbs.js';
import { VOCAB_QUESTIONS } from './questions-vocab.js';

export const ALL_QUESTIONS = [...CASE_QUESTIONS, ...VERB_QUESTIONS, ...VOCAB_QUESTIONS];

const VOCAB_STORAGE_KEY = 'russian_spire_my_vocab_v1';
const THEME_DECK_KEY = 'russian_spire_theme_deck_v1';

const DEFAULT_MY_VOCAB = [
  { ru: 'со́весть', ja: '良心', note: 'ドストエフスキー頻出の女性名詞', needsReview: true },
  { ru: 'судьба́', ja: '運命', note: 'ロシア文学の定番語彙', needsReview: true },
  { ru: 'тума́н', ja: '霧', note: 'ネヴァ川の夜に立ち込める霧', needsReview: false },
];

export function loadMyVocab() {
  try {
    const raw = localStorage.getItem(VOCAB_STORAGE_KEY);
    if (!raw) return [...DEFAULT_MY_VOCAB];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore storage error
  }
  return [...DEFAULT_MY_VOCAB];
}

export function saveMyVocab(items) {
  try {
    localStorage.setItem(VOCAB_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function loadSavedThemeDeck() {
  try {
    const raw = localStorage.getItem(THEME_DECK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return null;
}

export function saveThemeDeck(deck) {
  try {
    if (!deck) localStorage.removeItem(THEME_DECK_KEY);
    else localStorage.setItem(THEME_DECK_KEY, JSON.stringify(deck));
  } catch {
    // ignore
  }
}

// Parse lines of format: "сло́во, 意味, 解説(任意)" or "сло́во = 意味"
export function parseVocabText(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const items = [];
  for (const line of lines) {
    const parts = line.split(/[,，=|\t]/).map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const isReview = parts.some((p) => p === '★' || p.toLowerCase() === 'review' || p === '要復習');
      items.push({
        ru: parts[0],
        ja: parts[1],
        note: parts[2] && parts[2] !== '★' && parts[2] !== '要復習' ? parts[2] : `マイ単語帳：${parts[0]} ＝ ${parts[1]}`,
        needsReview: isReview,
      });
    }
  }
  return items;
}

// Flexible JSON Importer for 『Русский Lab』 exports
export function importRusskiyLabJson(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(String(jsonText || '').trim());
  } catch {
    throw new Error('JSONの形式が正しくありません。エクスポートした文字列をそのまま貼り付けてください。');
  }

  let rawArr = [];
  if (Array.isArray(parsed)) {
    rawArr = parsed;
  } else if (parsed && typeof parsed === 'object') {
    rawArr =
      parsed.words ||
      parsed.vocab ||
      parsed.vocabulary ||
      parsed.cards ||
      parsed.items ||
      parsed.myVocab ||
      parsed.wrongList ||
      [];
  }

  if (!Array.isArray(rawArr) || rawArr.length === 0) {
    throw new Error('単語データが見つかりませんでした（words / vocab / 配列形式に対応）。');
  }

  const imported = [];
  for (const entry of rawArr) {
    if (!entry || typeof entry !== 'object') continue;
    const ru = String(entry.ru || entry.russian || entry.word || entry.front || entry.term || '').trim();
    const ja = String(entry.ja || entry.japanese || entry.meaning || entry.back || entry.translation || entry.answer || '').trim();
    if (!ru || !ja) continue;

    const note = String(entry.note || entry.explain || entry.example || entry.memo || '').trim();
    const status = String(entry.status || '').toLowerCase();
    const needsReview = Boolean(
      entry.needsReview ||
        entry.review ||
        entry.isReview ||
        entry.weak ||
        entry.flagged ||
        entry.wrongCount > 0 ||
        status === 'review' ||
        status === 'weak' ||
        status === 'learning'
    );

    imported.push({
      ru,
      ja,
      note: note || `Русский Lab連携：${ru} ＝ ${ja}`,
      needsReview,
      source: 'russkiy-lab',
    });
  }

  if (imported.length === 0) {
    throw new Error('有効な「ロシア語(ru/word)」と「日本語訳(ja/meaning)」のペアが見つかりませんでした。');
  }

  // Merge with existing vocab (deduplicate by ru, preferring imported entry)
  const existing = loadMyVocab();
  const map = new Map();
  existing.forEach((v) => map.set(v.ru, v));
  imported.forEach((v) => map.set(v.ru, v));
  const merged = Array.from(map.values());
  saveMyVocab(merged);

  const reviewCount = imported.filter((v) => v.needsReview).length;
  return { importedCount: imported.length, reviewCount, totalCount: merged.length };
}

// Reverse Export: Format missed questions into JSON compatible with 『Русский Lab』
export function buildRusskiyLabExportJson(wrongLog, character) {
  const words = (wrongLog || []).map((q) => ({
    ru: q.speak || q.answer,
    ja: q.category === 'vocab' && !/[А-Яа-яЁё]/.test(q.answer) ? q.answer : q.sub || q.prompt,
    answer: q.answer,
    prompt: q.prompt,
    note: q.explain,
    category: q.category,
    needsReview: true,
    wrongCount: 1,
    source: 'Russian Spire',
  }));

  return JSON.stringify(
    {
      app: 'Russian Spire',
      format: 'russkiy-lab-compatible-v1',
      exportedAt: new Date().toISOString(),
      character: character ? character.name : '',
      words,
    },
    null,
    2
  );
}

export function buildMyVocabQuestions() {
  const list = loadMyVocab();
  if (list.length === 0) return [];
  const fallbackMeanings = ['記憶', '手紙', '旅路', '自由', '夜明け', '静寂', '約束', '時間'];
  return list.map((item, idx) => {
    const distractors = list
      .filter((o) => o.ja !== item.ja)
      .map((o) => o.ja);
    while (distractors.length < 3) {
      const f = fallbackMeanings[(idx + distractors.length) % fallbackMeanings.length];
      if (f !== item.ja && !distractors.includes(f)) distractors.push(f);
    }
    const choices = [item.ja, ...distractors.slice(0, 3)];
    return {
      id: `myv_${idx}_${item.ru}`,
      category: 'vocab',
      subtag: 'my_vocab',
      isCustomVocab: true,
      needsReview: Boolean(item.needsReview),
      prompt: `${item.needsReview ? '【要復習】' : '【マイ単語帳】'}「${item.ru}」の意味は？`,
      sub: item.source === 'russkiy-lab' ? 'Русский Lab 連携単語' : 'マイ単語帳・優先復習',
      choices,
      answer: item.ja,
      mistDecoy: distractors[0],
      curseFake: '（呪いの偽訳）',
      speak: item.ru,
      explain: item.note || `${item.ru} ＝ ${item.ja}`,
    };
  });
}

export function getCategoryLabel(cat) {
  if (cat === 'cases') return '格変化';
  if (cat === 'verbs') return '動詞活用';
  if (cat === 'vocab') return '語彙';
  return '総合';
}

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Build next question tailored to character, custom theme deck, Russkiy Lab vocab, and enemy gimmick
export function pickNextQuestion({
  character,
  enemy,
  usedIds,
  turnCount,
  lastQuestion,
  cycleIndex,
  customDeck = null,
}) {
  // 0. AI Custom Theme Deck or AI Weakness Drill Deck has top priority while unused items remain
  if (customDeck && Array.isArray(customDeck.questions) && customDeck.questions.length > 0) {
    const unusedTheme = customDeck.questions.filter((q) => !usedIds.has(q.id));
    if (unusedTheme.length > 0) {
      const picked = customDeck.sequential
        ? unusedTheme[0]
        : unusedTheme[Math.floor(Math.random() * unusedTheme.length)];
      return decorateQuestion(picked, enemy, turnCount);
    }
    // If drill mode loops, allow reuse from drill deck
    if (customDeck.lockToDeck) {
      const picked = customDeck.questions[turnCount % customDeck.questions.length];
      return decorateQuestion(picked, enemy, turnCount);
    }
  }

  // Determine target category
  let targetCat = character.categoryPool[0];
  if (character.id === 'mendeleev') {
    const cycle = ['cases', 'verbs', 'vocab'];
    targetCat = cycle[cycleIndex % 3];
  }

  let pool = ALL_QUESTIONS.filter((q) => q.category === targetCat);

  // Tolstoy & Mendeleev (on vocab turn) prioritize imported Russkiy Lab / My Vocab (especially needsReview!)
  const allowCustomVocab =
    character.id === 'tolstoy' || (character.id === 'mendeleev' && targetCat === 'vocab');
  if (allowCustomVocab) {
    const customQs = buildMyVocabQuestions();
    const unusedCustom = customQs.filter((q) => !usedIds.has(q.id));
    const reviewFirst = unusedCustom.filter((q) => q.needsReview);
    const activePool = reviewFirst.length > 0 ? reviewFirst : unusedCustom;

    if (activePool.length > 0 && (reviewFirst.length > 0 || turnCount % 3 === 0 || Math.random() < 0.4)) {
      const picked = activePool[Math.floor(Math.random() * activePool.length)];
      return decorateQuestion(picked, enemy, turnCount);
    }
  }

  // Mirror Doppelganger gimmick: if previous question has a pairId, serve its partner next
  if (enemy && enemy.gimmickId === 'mirror_pairs' && lastQuestion && lastQuestion.pairId) {
    const partner = pool.find(
      (q) => q.pairId === lastQuestion.pairId && q.id !== lastQuestion.id && !usedIds.has(q.id)
    );
    if (partner) {
      return decorateQuestion(partner, enemy, turnCount);
    }
  }

  if (enemy && enemy.gimmickId === 'mirror_pairs') {
    const pairedUnused = pool.filter((q) => q.pairId && !usedIds.has(q.id));
    if (pairedUnused.length > 0) {
      const picked = pairedUnused[Math.floor(Math.random() * pairedUnused.length)];
      return decorateQuestion(picked, enemy, turnCount);
    }
  }

  let unused = pool.filter((q) => !usedIds.has(q.id));
  if (unused.length === 0) {
    unused = pool;
  }
  const picked = unused[Math.floor(Math.random() * unused.length)];
  return decorateQuestion(picked, enemy, turnCount);
}

export function decorateQuestion(rawQ, enemy, turnCount) {
  let choices = [...rawQ.choices];

  // Neva Wraith gimmick: inject confusing lookalike decoy replacing one non-answer choice
  if (enemy && enemy.gimmickId === 'mist_decoys' && rawQ.mistDecoy && !choices.includes(rawQ.mistDecoy)) {
    const replaceIdx = choices.findIndex((c) => c !== rawQ.answer);
    if (replaceIdx !== -1) {
      choices[replaceIdx] = rawQ.mistDecoy;
    }
  }

  choices = shuffleArray(choices);

  const choiceObjs = choices.map((text) => ({
    text,
    isAnswer: text === rawQ.answer,
    isCurse: false,
  }));

  // Baba Yaga gimmick: every 2 turns inject a 5th "Curse Card"
  if (enemy && enemy.gimmickId === 'curse_card' && turnCount > 0 && turnCount % 2 === 1) {
    const fakeText = rawQ.curseFake || `${rawQ.answer}?`;
    choiceObjs.push({
      text: fakeText,
      isAnswer: false,
      isCurse: true,
    });
  }

  return {
    ...rawQ,
    choiceObjs,
  };
}
