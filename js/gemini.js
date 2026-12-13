// Gemini API Client (Direct REST fetch with Structured JSON Output — zero build step)

import { loadSettings } from './settings.js';

const ENDPOINT_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// In-memory cache for Grammar Doctor hints (saves free-tier quota)
const doctorHintCache = new Map();

async function callGeminiJson(promptText, responseSchema) {
  const { apiKey, model } = loadSettings();
  if (!apiKey) {
    const err = new Error('API_KEY_MISSING');
    err.code = 'API_KEY_MISSING';
    throw err;
  }

  const url = `${ENDPOINT_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    contents: [
      {
        role: 'user',
        parts: [{ text: promptText }],
      },
    ],
    generationConfig: {
      temperature: 0.65,
      responseMimeType: 'application/json',
      responseSchema,
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) detail = errJson.error.message;
    } catch {
      // ignore
    }
    throw new Error(`Gemini API エラー (${detail})`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini API から有効な応答を取得できませんでした。');
  }

  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

const QUESTION_LIST_SCHEMA = {
  type: 'OBJECT',
  properties: {
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          category: { type: 'STRING', enum: ['cases', 'verbs', 'vocab'] },
          prompt: { type: 'STRING' },
          sub: { type: 'STRING' },
          choices: { type: 'ARRAY', items: { type: 'STRING' } },
          answer: { type: 'STRING' },
          speak: { type: 'STRING' },
          explain: { type: 'STRING' },
        },
        required: ['category', 'prompt', 'sub', 'choices', 'answer', 'speak', 'explain'],
      },
    },
  },
  required: ['questions'],
};

function normalizeGeneratedQuestions(rawList, idPrefix, badgeLabel) {
  const out = [];
  if (!Array.isArray(rawList)) return out;

  rawList.forEach((item, idx) => {
    if (!item || !item.prompt || !item.answer || !Array.isArray(item.choices)) return;
    const uniqueChoices = Array.from(new Set(item.choices.map((c) => String(c).trim()).filter(Boolean)));
    const answer = String(item.answer).trim();
    if (!uniqueChoices.includes(answer)) uniqueChoices[0] = answer;
    if (uniqueChoices.length < 2) return;

    const choices = uniqueChoices.slice(0, 4);
    if (!choices.includes(answer)) choices[choices.length - 1] = answer;

    const distractor = choices.find((c) => c !== answer) || answer;
    out.push({
      id: `${idPrefix}_${Date.now()}_${idx}`,
      category: ['cases', 'verbs', 'vocab'].includes(item.category) ? item.category : 'vocab',
      subtag: 'ai_generated',
      isAiGenerated: true,
      aiBadge: badgeLabel,
      prompt: String(item.prompt).trim(),
      sub: String(item.sub || badgeLabel).trim(),
      choices,
      answer,
      mistDecoy: distractor,
      curseFake: `${answer}?`,
      speak: String(item.speak || answer).trim(),
      explain: String(item.explain || `正解は ${answer}。`).trim(),
    });
  });

  return out;
}

/**
 * 1. Result Screen: Generate 5 Weakness-Drilling Questions from missed items
 */
export async function generateWeaknessDrill(wrongLog, characterName) {
  const missedSummary =
    wrongLog && wrongLog.length > 0
      ? wrongLog
          .slice(0, 10)
          .map((q) => `- 問題: ${q.prompt} / 正解: ${q.answer} / 解説: ${q.explain}`)
          .join('\n')
      : `- キャラクター「${characterName}」の得意ジャンル（露検4級〜3級・CEFR A1-A2）の応用問題`;

  const prompt = `あなたは日本語話者向けの優秀なロシア語教師です。
以下の「学習者が間違えた問題リスト」から弱点の文法・語彙パターンを分析し、同じ弱点を克服するためのオリジナル類題をちょうど5問作成してください。

【弱点リスト】
${missedSummary}

【厳守ルール】
- レベルは露検4級〜3級（CEFR A1〜A2）。
- すべての多音節ロシア語には必ず正確な結合鋭アクセント記号（U+0301、例: кни́га, чита́ть, молоко́）を付けること。
- choices は必ず紛らわしい4つの選択肢にし、answer は choices の中の1つと完全一致させること。
- speak には正解を含む自然なロシア語文または単語を入れること。
- explain は日本語で簡潔な1行解説（45文字以内）にすること。
- category は 'cases' | 'verbs' | 'vocab' のいずれかにすること。`;

  const json = await callGeminiJson(prompt, QUESTION_LIST_SCHEMA);
  const questions = normalizeGeneratedQuestions(json.questions, 'ai_drill', '✨ AI弱点特訓');
  if (questions.length === 0) {
    throw new Error('類題の生成に失敗しました。もう一度お試しください。');
  }
  return questions.slice(0, 5);
}

/**
 * 2. Campfire Screen: AI Grammar Doctor Mnemonic / Memory Hint (2-3 lines, cached)
 */
export async function generateGrammarDoctorHint(question) {
  if (!question) throw new Error('問題が見つかりません。');
  if (doctorHintCache.has(question.id)) {
    return doctorHintCache.get(question.id);
  }

  const schema = {
    type: 'OBJECT',
    properties: {
      mnemonic: { type: 'STRING' },
      distinction: { type: 'STRING' },
      tip: { type: 'STRING' },
    },
    required: ['mnemonic', 'distinction', 'tip'],
  };

  const prompt = `あなたは「AI文法ドクター」として、ロシア語学習者が記憶に定着させるための短い覚え方ヒントを処方します。

【対象の問題】
問題文: ${question.prompt}
補足: ${question.sub || ''}
正解: ${question.answer}
解説: ${question.explain}

【出力ルール（各項目は簡潔に1文・合計2〜3行で収まるように）】
- mnemonic: 語呂合わせやイメージ連想の覚え方
- distinction: 混同しやすい語や語尾との見分け方
- tip: 次に見たら即答するためのひとことコツ`;

  const json = await callGeminiJson(prompt, schema);
  const result = {
    mnemonic: String(json.mnemonic || '').trim(),
    distinction: String(json.distinction || '').trim(),
    tip: String(json.tip || '').trim(),
  };
  doctorHintCache.set(question.id, result);
  return result;
}

/**
 * 3. Title Screen: Custom Theme 10-Question Deck Generator
 */
export async function generateThemeDeck(themeText) {
  const theme = String(themeText || '').trim();
  if (!theme) throw new Error('テーマを入力してください。');

  const prompt = `あなたは日本語話者向けのロシア語教材作家です。
テーマ「${theme}」に沿った4択ロシア語学習問題をちょうど10問作成してください。

【厳守ルール】
- レベルは露検4級〜3級（CEFR A1〜A2）中心で実用的に。
- すべての多音節ロシア語には必ず正確な結合鋭アクセント記号（U+0301、例: больни́ца, врач, пойти́）を付けること。
- choices は必ず4択（重複なし）、answer は choices 内の1つと完全一致させること。
- sub には日本語のヒントや文脈を短く入れること。
- speak には読み上げ用の自然なロシア語を入れること。
- explain は日本語で簡潔な1行解説（45文字以内）にすること。
- category は問題内容に応じて 'cases' | 'verbs' | 'vocab' を適切に設定すること。`;

  const json = await callGeminiJson(prompt, QUESTION_LIST_SCHEMA);
  const questions = normalizeGeneratedQuestions(json.questions, 'ai_theme', `✨ テーマ: ${theme}`);
  if (questions.length === 0) {
    throw new Error('テーマ別問題の生成に失敗しました。もう一度お試しください。');
  }
  return {
    theme,
    createdAt: new Date().toISOString(),
    questions: questions.slice(0, 10),
  };
}
