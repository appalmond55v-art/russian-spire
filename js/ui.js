// DOM Renderer, Modals (Settings & Russkiy Lab Sync, Relic Codex, My Vocab), AI Features & FX

import { CHARACTERS, getCharacterById } from './characters.js';
import { ALL_RELICS, getRelicById } from './relics.js';
import {
  getCategoryLabel,
  loadMyVocab,
  saveMyVocab,
  parseVocabText,
  importRusskiyLabJson,
  buildRusskiyLabExportJson,
  loadSavedThemeDeck,
  saveThemeDeck,
} from './questions.js';
import { loadSettings, saveSettings, hasApiKey } from './settings.js';
import {
  generateWeaknessDrill,
  generateGrammarDoctorHint,
  generateThemeDeck,
} from './gemini.js';
import { audio } from './audio.js';

export class UIController {
  constructor(game) {
    this.game = game;
    this.root = document.getElementById('screen-root');
    this.spireMap = document.getElementById('spire-map');
    this.fxLayer = document.getElementById('fx-layer');
    this.modalOverlay = document.getElementById('modal-overlay');
    this.modalTitle = document.getElementById('modal-title');
    this.modalBody = document.getElementById('modal-body');
    this.codexFilter = 'all';
    this.themeInputValue = '';
    this.themeLoading = false;
    this.themeError = '';
    this.drillLoading = false;
    this.drillError = '';
    this.copyStatus = '';

    this._bindGlobalControls();
  }

  _bindGlobalControls() {
    document.getElementById('btn-home').addEventListener('click', () => {
      if (this.game.state.screen !== 'title') {
        this.game.returnToTitle();
      }
    });

    const btnSfx = document.getElementById('btn-sfx-toggle');
    btnSfx.addEventListener('click', () => {
      const on = audio.toggleSfx();
      btnSfx.textContent = on ? '🔊' : '🔇';
      btnSfx.classList.toggle('muted', !on);
    });

    const btnSpeech = document.getElementById('btn-speech-toggle');
    btnSpeech.addEventListener('click', () => {
      const on = audio.toggleSpeech();
      btnSpeech.classList.toggle('muted', !on);
    });

    document.getElementById('btn-codex').addEventListener('click', () => {
      audio.playClick();
      this.openRelicCodex();
    });

    document.getElementById('btn-vocab-modal').addEventListener('click', () => {
      audio.playClick();
      this.openVocabModal();
    });

    const btnSettings = document.getElementById('btn-settings-modal');
    if (btnSettings) {
      btnSettings.addEventListener('click', () => {
        audio.playClick();
        this.openSettingsModal();
      });
    }

    document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
    this.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.modalOverlay) this.closeModal();
    });
  }

  render(state) {
    this._updateMapBar(state);

    switch (state.screen) {
      case 'title':
        this._renderTitle(state);
        break;
      case 'battle':
        this._renderBattle(state);
        break;
      case 'reward':
        this._renderReward(state);
        break;
      case 'campfire':
        this._renderCampfire(state);
        break;
      case 'result':
        this._renderResult(state);
        break;
    }
  }

  _updateMapBar(state) {
    if (state.screen === 'title' || state.isAiDrillRun) {
      this.spireMap.classList.add('hidden');
      return;
    }
    this.spireMap.classList.remove('hidden');
    const nodes = this.spireMap.querySelectorAll('.map-node');
    nodes.forEach((el) => {
      const idx = Number(el.dataset.node);
      el.classList.remove('active', 'cleared');
      if (state.screen === 'result' && state.victory) {
        el.classList.add('cleared');
      } else if (idx < state.nodeIndex) {
        el.classList.add('cleared');
      } else if (idx === state.nodeIndex) {
        el.classList.add('active');
      }
    });
  }

  // ================== TITLE SCREEN ==================
  _renderTitle(state) {
    const selected = getCharacterById(state.selectedCharId);
    const starter = getRelicById(selected.starterRelicId);
    const apiReady = hasApiKey();
    const savedDeck = loadSavedThemeDeck();
    const myVocab = loadMyVocab();
    const reviewCount = myVocab.filter((v) => v.needsReview).length;

    const presets = ['医療・病院のロシア語', '移動の動詞', 'ドストエフスキー語彙', '駅とカフェの会話'];

    this.root.innerHTML = `
      <section class="title-screen">
        <div class="title-hero">
          <div class="title-kicker">PETERSBURG ROGUELIKE CARD BATTLE</div>
          <h1 class="title-main">Слово Спираль</h1>
          <p class="title-sub">Russian Spire — 4ノード制ロシア語ローグライク</p>
        </div>

        <div class="section-heading">文豪・科学者を選択（全4キャラ）</div>

        <div class="char-grid">
          ${CHARACTERS.map((c) => {
            const rel = getRelicById(c.starterRelicId);
            const isSel = c.id === state.selectedCharId;
            return `
              <div class="char-card ${isSel ? 'selected' : ''}" data-char="${c.id}">
                <div class="char-head">
                  <div class="char-avatar">${c.icon}</div>
                  <div>
                    <div class="char-name">${c.name}</div>
                    <div class="char-domain">${c.domain}</div>
                  </div>
                </div>
                <div class="char-ability-box">
                  <span class="char-ability-name">★ ${c.abilityName}</span>
                  ${c.abilityDesc}
                </div>
                <div class="char-relic-tag">
                  ${rel.icon} <strong>${rel.name}</strong>：${rel.desc}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="selected-detail">
          <strong>${selected.icon} ${selected.name}（${selected.ruName}）</strong><br/>
          ${selected.flavor}<br/>
          <span style="color:var(--gold-bright);">HP ${selected.maxHp} ／ 初期レリック『${starter.name}』</span>
          ${
            selected.id === 'tolstoy' || selected.id === 'mendeleev'
              ? `<br/><span style="color:var(--emerald);font-size:0.72rem;">📖 連携単語帳: ${myVocab.length}語（うち要復習 ${reviewCount}語）が自動出題対象</span>`
              : ''
          }
        </div>

        <button id="btn-start-run" class="btn-primary">⚔️ 通常モードで塔へ挑む（全4ノード）</button>

        <!-- AI Feature #3: Custom Theme 10-Question Deck -->
        <div class="ai-panel">
          <div class="ai-panel-head">
            <span class="ai-panel-title">✨ テーマ別カスタム出題（AI 10問生成）</span>
            <span class="ai-status-pill ${apiReady ? 'ready' : 'off'}">${apiReady ? 'Gemini 準備OK' : 'APIキー未設定'}</span>
          </div>
          <div class="theme-input-row">
            <input
              id="theme-input"
              class="text-input"
              type="text"
              placeholder="例：医療・病院のロシア語、移動の動詞..."
              value="${this._escapeAttr(this.themeInputValue)}"
            />
          </div>
          <div class="preset-chips">
            ${presets.map((p) => `<button type="button" class="preset-chip" data-preset="${p}">${p}</button>`).join('')}
          </div>
          <button id="btn-gen-theme" class="btn-ai" ${this.themeLoading ? 'disabled' : ''}>
            ${this.themeLoading ? '⏳ Gemini で10問を生成中...' : '✨ このテーマで10問生成して塔へ挑む'}
          </button>
          ${
            savedDeck
              ? `<button id="btn-play-saved-theme" class="btn-secondary" style="width:100%;margin-top:6px;font-size:0.78rem;">
                  🎴 前回のテーマ「${this._escapeHtml(savedDeck.theme)}」(${savedDeck.questions.length}問)で再挑戦（API消費なし）
                </button>`
              : ''
          }
          ${this.themeError ? `<div class="status-msg err" style="margin-top:5px;">${this._escapeHtml(this.themeError)}</div>` : ''}
        </div>

        <div class="title-footer-row">
          <button id="btn-open-settings" class="btn-secondary" style="flex:1;">⚙️ 設定 / データ連携</button>
          <button id="btn-open-codex-title" class="btn-secondary" style="flex:1;">🏺 レリック図鑑</button>
        </div>
      </section>
    `;

    this.root.querySelectorAll('.char-card').forEach((card) => {
      card.addEventListener('click', () => {
        this.game.selectCharacter(card.dataset.char);
      });
    });

    document.getElementById('btn-start-run').addEventListener('click', () => {
      this.game.startRun(null);
    });

    const themeInput = document.getElementById('theme-input');
    themeInput.addEventListener('input', (e) => {
      this.themeInputValue = e.target.value;
    });

    this.root.querySelectorAll('.preset-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        this.themeInputValue = chip.dataset.preset;
        themeInput.value = this.themeInputValue;
        audio.playClick();
      });
    });

    document.getElementById('btn-gen-theme').addEventListener('click', async () => {
      const theme = themeInput.value.trim();
      if (!theme) {
        this.themeError = 'テーマを入力するか、プリセットを選択してください。';
        this.render(this.game.state);
        return;
      }
      if (!hasApiKey()) {
        this.themeError = 'Gemini APIキーが未設定です。「⚙️ 設定 / データ連携」から登録してください。';
        this.openSettingsModal();
        this.render(this.game.state);
        return;
      }
      this.themeLoading = true;
      this.themeError = '';
      this.render(this.game.state);
      try {
        const deck = await generateThemeDeck(theme);
        saveThemeDeck(deck);
        this.themeLoading = false;
        this.game.startRun(deck);
      } catch (err) {
        this.themeLoading = false;
        this.themeError = err.message || '生成に失敗しました。';
        this.render(this.game.state);
      }
    });

    const replayThemeBtn = document.getElementById('btn-play-saved-theme');
    if (replayThemeBtn && savedDeck) {
      replayThemeBtn.addEventListener('click', () => {
        this.game.startRun(savedDeck);
      });
    }

    document.getElementById('btn-open-settings').addEventListener('click', () => {
      audio.playClick();
      this.openSettingsModal();
    });

    document.getElementById('btn-open-codex-title').addEventListener('click', () => {
      audio.playClick();
      this.openRelicCodex();
    });
  }

  // ================== BATTLE SCREEN ==================
  _renderBattle(state) {
    const b = state.battle;
    const char = state.character;
    const q = b.currentQuestion;
    const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
    const enemyHpPct = Math.max(0, Math.min(100, (b.enemyHp / b.enemyMaxHp) * 100));
    const isUrgent = b.timeLeft <= 20;
    const hasLens = this.game.hasRelic('syn_cyrillic_lens');

    let traitText = '';
    if (char.id === 'dostoevsky') traitText = `🪓 苦悩: ${b.agony}`;
    else if (char.id === 'tolstoy') traitText = `🚂 原稿: ${b.manuscript}/4`;
    else if (char.id === 'chekhov') traitText = `🩺 メス: ${b.combo % 3}/3`;
    else if (char.id === 'mendeleev') traitText = `🧪 周期: ${getCategoryLabel(q.category)}`;

    const gimmickChips = [`<span class="gimmick-chip">⚡ ${b.enemy.gimmickLabel}</span>`];
    if (state.customDeck) {
      gimmickChips.push(`<span class="gimmick-chip shield">✨ ${this._escapeHtml(state.customDeck.theme)}</span>`);
    }
    if (b.enemy.gimmickId === 'judgment_shield') {
      gimmickChips.push(
        `<span class="gimmick-chip shield">🛡️ ${b.shieldName}: ${b.shield > 0 ? '●'.repeat(b.shield) : '破壊中!'}</span>`
      );
    }
    if (b.enemy.gimmickId === 'boiling_rage' && b.rageStacks > 0) {
      gimmickChips.push(`<span class="gimmick-chip danger">🔥 呪熱 +${b.rageStacks * 15}%</span>`);
    }
    if (b.pressureActive) {
      gimmickChips.push(`<span class="gimmick-chip danger">⚡ 終盤の威圧（攻防2倍）</span>`);
    }

    const qTag = q.isAiGenerated
      ? `<span class="q-element-tag">${this._escapeHtml(q.aiBadge || '✨ AI生成')}</span>`
      : q.isCustomVocab
      ? `<span class="q-element-tag">📖 ${q.needsReview ? '要復習・連携' : 'マイ単語帳'}</span>`
      : `<span class="q-element-tag">${b.enemy.ruName}</span>`;

    this.root.innerHTML = `
      <section class="battle-screen">
        <div class="battle-hud">
          <div class="hud-box">
            <div class="hud-label">
              <span>${char.icon} HP</span>
              <strong>${state.hp} / ${state.maxHp}</strong>
            </div>
            <div class="hp-bar-track">
              <div class="hp-bar-fill" style="width:${hpPct}%"></div>
            </div>
          </div>
          <div class="hud-box hud-timer">
            <div class="hud-label" style="justify-content:center;">残り時間</div>
            <div class="timer-val ${isUrgent ? 'urgent' : ''}">${Math.ceil(b.timeLeft)}s</div>
          </div>
          <div class="hud-box">
            <div class="hud-label" style="justify-content:center;">COMBO / SCORE</div>
            <div class="combo-val">${b.combo}連 <span style="font-size:0.72rem;color:var(--parchment-dim);">${state.score}</span></div>
          </div>
        </div>

        <div class="status-strip">
          <div class="relic-strip">
            ${state.relicIds
              .map((rid) => {
                const r = getRelicById(rid);
                return r
                  ? `<span class="relic-pill" data-relic="${r.id}" title="${r.name}: ${r.desc}">${r.icon}</span>`
                  : '';
              })
              .join('')}
          </div>
          <div class="trait-badge">${traitText}</div>
        </div>

        <div id="enemy-arena" class="enemy-arena ${b.enemy.tier === 'boss' ? 'boss-stage' : ''}">
          <div class="enemy-art-wrap">${b.enemy.svg}</div>
          <div class="enemy-info">
            <div class="enemy-title-row">
              <div class="enemy-name">${b.enemy.name}</div>
              <span class="enemy-tier-badge tier-${b.enemy.tier}">${b.enemy.tierLabel}</span>
            </div>
            <div class="enemy-hp-track">
              <div class="enemy-hp-fill" style="width:${enemyHpPct}%"></div>
              <div class="enemy-hp-text">${b.enemyHp} / ${b.enemyMaxHp}</div>
            </div>
            <div class="enemy-gimmick-row">${gimmickChips.join('')}</div>
            <div style="font-size:0.66rem;color:var(--text-muted);">${b.enemy.gimmickDesc}</div>
          </div>
        </div>

        <div class="question-scroll">
          <div class="q-meta-row">
            <span class="q-category-tag">${getCategoryLabel(q.category)}</span>
            ${qTag}
          </div>
          <p class="q-prompt">${q.prompt}</p>
          <div class="q-sub">${q.sub || ''}</div>
        </div>

        <div class="feedback-bar ${b.feedback.type}">
          <span>${b.feedback.text}</span>
          ${
            b.feedback.speak
              ? `<button class="icon-btn" id="btn-replay-ru" style="width:28px;height:28px;font-size:0.85rem;flex-shrink:0;" title="ロシア語を再生">🔊</button>`
              : ''
          }
        </div>

        <div id="card-hand" class="card-hand">
          ${q.choiceObjs
            .map((c, idx) => {
              let cls = 'choice-card';
              if (c.isCurse) cls += ' curse-card';
              if (b.answeredChoiceIdx !== null) {
                if (c.isAnswer) cls += ' is-correct';
                else if (idx === b.answeredChoiceIdx) cls += ' is-wrong';
              }
              const disabled = b.answeredChoiceIdx !== null ? 'disabled' : '';
              const lensHint =
                hasLens && c.isCurse
                  ? '<span class="curse-badge">🧐 単眼鏡：偽の呪いカード！</span>'
                  : c.isCurse
                  ? '<span class="curse-badge">☠ 呪いの気配…</span>'
                  : '';
              return `
                <button class="${cls}" data-choice="${idx}" ${disabled}>
                  <span>${c.text}</span>
                  ${lensHint}
                </button>
              `;
            })
            .join('')}
        </div>
      </section>
    `;

    this.root.querySelectorAll('.choice-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.answerBattleChoice(Number(btn.dataset.choice));
      });
    });

    const replayBtn = document.getElementById('btn-replay-ru');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => audio.speakRussian(b.feedback.speak));
    }

    this.root.querySelectorAll('.relic-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const r = getRelicById(pill.dataset.relic);
        if (r) this.showFloatFx(`${r.icon} ${r.name}`, 'dmg');
      });
    });
  }

  // ================== RELIC REWARD SCREEN ==================
  _renderReward(state) {
    this.root.innerHTML = `
      <section class="reward-screen">
        <div class="reward-banner">
          <h2>🏆 ${state.rewardTitle}</h2>
          <p>HP ${state.hp}/${state.maxHp} ／ 現在のスコア ${state.score}</p>
        </div>

        <div class="relic-choice-list">
          ${state.rewardChoices
            .map(
              (r) => `
            <button class="relic-choice-card ${r.rarity === 'rare' ? 'rare' : ''}" data-pick-relic="${r.id}">
              <div class="relic-icon-lg">${r.icon}</div>
              <div>
                <div class="relic-meta-title">
                  <span>${r.name}</span>
                  <span class="relic-cat-pill">${r.categoryLabel}${r.rarity === 'rare' ? '・RARE' : ''}</span>
                </div>
                <div class="relic-meta-desc">${r.desc}</div>
              </div>
            </button>
          `
            )
            .join('')}
        </div>
      </section>
    `;

    this.root.querySelectorAll('.relic-choice-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.chooseRewardRelic(btn.dataset.pickRelic);
      });
    });
  }

  // ================== CAMPFIRE (SAMOVAR REST + AI GRAMMAR DOCTOR) ==================
  _renderCampfire(state) {
    const cf = state.campfire;
    const currentQ = cf.queue[cf.idx];
    const done = !currentQ;

    let bodyHtml = '';
    if (cf.queue.length === 0) {
      bodyHtml = `
        <div class="feedback-bar ${cf.feedbackType}" style="margin-bottom:10px;">${cf.feedback}</div>
        ${
          !cf.flawlessClaimed
            ? `<button id="btn-flawless-rest" class="btn-primary">☕ 完璧な休息を受ける（HP回復＆ボーナス）</button>`
            : `<button id="btn-to-boss" class="btn-primary">👑 最終ボス戦へ進む（120秒）</button>`
        }
      `;
    } else if (done) {
      bodyHtml = `
        <div class="feedback-bar correct" style="margin-bottom:10px;">
          復習完了！（${cf.solvedCount} / ${cf.queue.length} 問正解・合計HP +${cf.healedTotal} 回復）
        </div>
        <button id="btn-to-boss" class="btn-primary">👑 最終ボス戦へ進む（120秒）</button>
      `;
    } else {
      const doctorSection = cf.doctorHint
        ? `
          <div class="doctor-card">
            <div><strong>🩺 覚え方：</strong>${this._escapeHtml(cf.doctorHint.mnemonic)}</div>
            <div><strong>🔍 見分け方：</strong>${this._escapeHtml(cf.doctorHint.distinction)}</div>
            <div><strong>⚡ 即答コツ：</strong>${this._escapeHtml(cf.doctorHint.tip)}</div>
          </div>
        `
        : `
          <button id="btn-ai-doctor" class="btn-ai" style="margin-top:0;margin-bottom:8px;" ${cf.doctorLoading ? 'disabled' : ''}>
            ${cf.doctorLoading ? '⏳ AI文法ドクターが処方箋を作成中...' : '✨ AI文法ドクターの覚え方ヒントを見る'}
          </button>
          ${cf.doctorError ? `<div class="status-msg err" style="margin-bottom:6px;">${this._escapeHtml(cf.doctorError)}</div>` : ''}
        `;

      bodyHtml = `
        <div class="question-scroll" style="margin-bottom:8px;">
          <div class="q-meta-row">
            <span class="q-category-tag">誤答復習 ${cf.idx + 1} / ${cf.queue.length}</span>
            <span class="q-element-tag">時間無制限</span>
          </div>
          <p class="q-prompt">${currentQ.prompt}</p>
          <div class="q-sub">${currentQ.sub || ''}</div>
        </div>

        ${doctorSection}

        <div class="feedback-bar ${cf.feedbackType}" style="margin-bottom:8px;">${cf.feedback}</div>

        <div class="card-hand">
          ${currentQ.choiceObjs
            .map((c, idx) => {
              let cls = 'choice-card';
              if (cf.answeredChoiceIdx !== null) {
                if (c.isAnswer) cls += ' is-correct';
                else if (idx === cf.answeredChoiceIdx) cls += ' is-wrong';
              }
              const disabled = cf.answeredChoiceIdx !== null ? 'disabled' : '';
              return `<button class="${cls}" data-cf-choice="${idx}" ${disabled}>${c.text}</button>`;
            })
            .join('')}
        </div>
      `;
    }

    this.root.innerHTML = `
      <section class="campfire-screen">
        <div class="campfire-hero">
          <div class="samovar-glow">🔥🫖</div>
          <h2>サモワールの焚き火（休憩所）</h2>
          <p>HP ${state.hp} / ${state.maxHp} — 間違えた問題だけを解き直してHP回復</p>
        </div>
        ${bodyHtml}
      </section>
    `;

    this.root.querySelectorAll('[data-cf-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.answerCampfireChoice(Number(btn.dataset.cfChoice));
      });
    });

    const doctorBtn = document.getElementById('btn-ai-doctor');
    if (doctorBtn && currentQ) {
      doctorBtn.addEventListener('click', async () => {
        if (!hasApiKey()) {
          this.game.setCampfireDoctorState({
            error: 'Gemini APIキーが未設定です。上部「⚙️」設定から登録すると利用できます。',
          });
          this.openSettingsModal();
          return;
        }
        this.game.setCampfireDoctorState({ loading: true, error: '' });
        try {
          const hint = await generateGrammarDoctorHint(currentQ);
          audio.playRelic();
          this.game.setCampfireDoctorState({ hint, loading: false, error: '' });
        } catch (err) {
          this.game.setCampfireDoctorState({
            loading: false,
            error: err.message || 'ヒント生成に失敗しました。',
          });
        }
      });
    }

    const flawlessBtn = document.getElementById('btn-flawless-rest');
    if (flawlessBtn) {
      flawlessBtn.addEventListener('click', () => this.game.claimFlawlessRest());
    }

    const bossBtn = document.getElementById('btn-to-boss');
    if (bossBtn) {
      bossBtn.addEventListener('click', () => this.game.proceedToBoss());
    }
  }

  // ================== RESULT SCREEN (+ AI WEAKNESS DRILL + RUSSKIY LAB EXPORT) ==================
  _renderResult(state) {
    const acc =
      state.totalAnswered > 0 ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;

    this.root.innerHTML = `
      <section class="result-screen">
        <div class="result-card">
          <div style="font-size:2.4rem;">${state.victory ? '👑' : '🥀'}</div>
          <h2 class="result-title ${state.victory ? 'victory' : 'defeat'}">
            ${
              state.isAiDrillRun
                ? state.victory
                  ? 'AI DRILL CLEARED!'
                  : 'DRILL FAILED...'
                : state.victory
                ? 'SPIRE CONQUERED!'
                : 'DEFEATED...'
            }
          </h2>
          <p style="margin:0;font-size:0.82rem;color:var(--parchment-dim);">
            ${
              state.victory
                ? state.isAiDrillRun
                  ? '弱点克服のAI特訓パック5問を撃破した！'
                  : `${state.character.name} はペテルブルクの塔を制覇した！`
                : `${state.defeatReason} — 再び塔へ挑もう。`
            }
          </p>

          <div class="result-stats">
            <div class="stat-tile">
              <div class="stat-label">最終スコア</div>
              <div class="stat-value">${state.score}</div>
            </div>
            <div class="stat-tile">
              <div class="stat-label">正答率</div>
              <div class="stat-value">${acc}% (${state.totalCorrect}/${state.totalAnswered})</div>
            </div>
            <div class="stat-tile">
              <div class="stat-label">最大コンボ</div>
              <div class="stat-value">${state.maxCombo} 連</div>
            </div>
            <div class="stat-tile">
              <div class="stat-label">獲得レリック</div>
              <div class="stat-value">${state.relicIds.length} 個</div>
            </div>
          </div>

          <!-- AI Feature #1: Weakness Drill Pack Generator -->
          <div class="ai-panel" style="text-align:left;">
            <div class="ai-panel-head">
              <span class="ai-panel-title">✨ 弱点克服・AI特訓パック（5問ミニ戦）</span>
              <span class="ai-status-pill ${hasApiKey() ? 'ready' : 'off'}">${hasApiKey() ? 'Gemini' : '要APIキー'}</span>
            </div>
            <div style="font-size:0.74rem;color:var(--parchment-dim);">
              ${
                state.wrongLog.length > 0
                  ? `今回間違えた ${state.wrongLog.length} 問の弱点を分析し、オリジナル類題5問でミニ特訓バトルを開始します。`
                  : 'ノーミス達成！さらに実力を伸ばす応用類題5問パックを生成して特訓できます。'
              }
            </div>
            <button id="btn-ai-drill" class="btn-ai" ${this.drillLoading ? 'disabled' : ''}>
              ${this.drillLoading ? '⏳ 弱点類題5問を生成中...' : '✨ 弱点克服・AI特訓パック生成＆開始'}
            </button>
            ${this.drillError ? `<div class="status-msg err" style="margin-top:4px;">${this._escapeHtml(this.drillError)}</div>` : ''}
          </div>

          ${
            state.wrongLog.length > 0
              ? `
            <div class="section-heading">今回の要復習リスト（${state.wrongLog.length}問）</div>
            <div class="review-list">
              ${state.wrongLog
                .map(
                  (q) => `
                <div class="review-item">
                  <strong>${q.prompt}</strong><br/>
                  <span style="color:var(--gold-bright);">正解：${q.answer}</span> — ${q.explain}
                </div>
              `
                )
                .join('')}
            </div>
            <div class="export-box">
              <button id="btn-export-lab" class="btn-secondary" style="width:100%;">
                📋 間違えた問題を『Русский Lab』用JSONでコピー
              </button>
              ${this.copyStatus ? `<div class="status-msg ok">${this._escapeHtml(this.copyStatus)}</div>` : ''}
            </div>
          `
              : `<p style="font-size:0.82rem;color:var(--emerald);margin-top:10px;">✨ 全問ノーミス達成！完璧なロシア語力です。</p>`
          }

          <button id="btn-retry" class="btn-primary" style="margin-top:14px;">🔁 同じキャラでもう一度挑む</button>
          <button id="btn-back-title" class="btn-secondary" style="width:100%;margin-top:8px;">⚜ タイトル（キャラ選択）へ戻る</button>
        </div>
      </section>
    `;

    document.getElementById('btn-ai-drill').addEventListener('click', async () => {
      if (!hasApiKey()) {
        this.drillError = 'Gemini APIキーが未設定です。設定モーダルから登録してください。';
        this.openSettingsModal();
        this.render(this.game.state);
        return;
      }
      this.drillLoading = true;
      this.drillError = '';
      this.render(this.game.state);
      try {
        const questions = await generateWeaknessDrill(state.wrongLog, state.character?.name || '');
        this.drillLoading = false;
        this.game.startAiDrillBattle(questions);
      } catch (err) {
        this.drillLoading = false;
        this.drillError = err.message || '特訓パックの生成に失敗しました。';
        this.render(this.game.state);
      }
    });

    const exportBtn = document.getElementById('btn-export-lab');
    if (exportBtn) {
      exportBtn.addEventListener('click', async () => {
        const json = buildRusskiyLabExportJson(state.wrongLog, state.character);
        try {
          await navigator.clipboard.writeText(json);
          audio.playRelic();
          this.copyStatus = `✅ ${state.wrongLog.length}問のJSONをコピーしました！『Русский Lab』へ貼り付けて取り込めます。`;
        } catch {
          // Fallback prompt
          window.prompt('以下のJSONをコピーして『Русский Lab』へ貼り付けてください：', json);
          this.copyStatus = 'JSONを表示しました。コピーしてご利用ください。';
        }
        this.render(this.game.state);
      });
    }

    document.getElementById('btn-retry').addEventListener('click', () => {
      this.copyStatus = '';
      this.drillError = '';
      this.game.startRun(null);
    });
    document.getElementById('btn-back-title').addEventListener('click', () => {
      this.copyStatus = '';
      this.drillError = '';
      this.game.returnToTitle();
    });
  }

  // ================== SETTINGS & RUSSKIY LAB SYNC MODAL ==================
  openSettingsModal() {
    this.modalTitle.textContent = '⚙️ 設定 / データ連携';
    const settings = loadSettings();
    const vocab = loadMyVocab();
    const reviewCount = vocab.filter((v) => v.needsReview).length;

    this.modalBody.innerHTML = `
      <div class="settings-group">
        <h3>✨ Gemini API 設定（Google AI Studio 無料枠対応）</h3>
        <p style="margin:0;font-size:0.74rem;color:var(--parchment-dim);line-height:1.45;">
          APIキーはブラウザの <code>localStorage</code> のみに保存されます。未設定でも通常のゲーム（全90問・4キャラ・24レリック）はすべて遊べます。
        </p>
        <div>
          <label class="field-label" for="input-api-key">Google AI Studio APIキー</label>
          <input id="input-api-key" class="text-input" type="password" placeholder="AIza..." value="${this._escapeAttr(settings.apiKey)}" />
        </div>
        <div>
          <label class="field-label" for="input-model-name">使用モデル名（デフォルト: gemini-3.5-flash-lite）</label>
          <input id="input-model-name" class="text-input" type="text" value="${this._escapeAttr(settings.model)}" />
        </div>
        <div style="display:flex;gap:8px;">
          <button id="btn-save-settings" class="btn-primary" style="margin-top:2px;padding:9px;font-size:0.86rem;">💾 API設定を保存</button>
        </div>
        <div id="settings-save-msg" class="status-msg ok"></div>
      </div>

      <div class="settings-group">
        <h3>🔄 『Русский Lab』JSONインポート</h3>
        <p style="margin:0;font-size:0.74rem;color:var(--parchment-dim);line-height:1.45;">
          『Русский Lab』からエクスポートしたJSONを貼り付けて取り込むと、登録単語（特に<strong>要復習フラグ</strong>）が <strong>🚂 トルストイ</strong> と <strong>🧪 メンデレーエフ</strong> の出題プールに自動組み込みされます。
        </p>
        <div style="font-size:0.74rem;color:var(--gold-bright);">
          現在の登録数：<strong>${vocab.length}語</strong>（うち要復習 <strong>${reviewCount}語</strong>）
        </div>
        <textarea id="lab-json-input" class="vocab-textarea" placeholder='例：{"words":[{"ru":"со́весть","ja":"良心","needsReview":true}]}'></textarea>
        <div style="display:flex;gap:8px;">
          <button id="btn-import-lab" class="btn-ai" style="margin-top:0;flex:1;">📥 JSONをインポート</button>
          <button id="btn-open-vocab-from-settings" class="btn-secondary" style="font-size:0.78rem;">📖 一覧編集</button>
        </div>
        <div id="lab-import-msg" class="status-msg"></div>
      </div>
    `;

    document.getElementById('btn-save-settings').addEventListener('click', () => {
      const apiKey = document.getElementById('input-api-key').value;
      const model = document.getElementById('input-model-name').value;
      const saved = saveSettings({ apiKey, model });
      audio.playRelic();
      document.getElementById('settings-save-msg').textContent = saved.apiKey
        ? `✅ 保存しました（モデル: ${saved.model}）`
        : '✅ APIキーをクリアしました（オフライン通常モード）';
      this.render(this.game.state);
    });

    document.getElementById('btn-import-lab').addEventListener('click', () => {
      const raw = document.getElementById('lab-json-input').value;
      const msgEl = document.getElementById('lab-import-msg');
      try {
        const res = importRusskiyLabJson(raw);
        audio.playRelic();
        msgEl.className = 'status-msg ok';
        msgEl.textContent = `✅ ${res.importedCount}語を取り込みました（要復習 ${res.reviewCount}語／合計 ${res.totalCount}語）。トルストイ・メンデレーエフで優先出題されます！`;
        this.render(this.game.state);
      } catch (err) {
        audio.playWrong();
        msgEl.className = 'status-msg err';
        msgEl.textContent = `⚠️ ${err.message}`;
      }
    });

    document.getElementById('btn-open-vocab-from-settings').addEventListener('click', () => {
      this.openVocabModal();
    });

    this.modalOverlay.classList.remove('hidden');
  }

  // ================== RELIC CODEX MODAL ==================
  openRelicCodex() {
    this.modalTitle.textContent = '🏺 レリック図鑑（全24種＋初期4種）';
    this._renderCodexBody();
    this.modalOverlay.classList.remove('hidden');
  }

  _renderCodexBody() {
    const owned = new Set(this.game.state.relicIds);
    const tabs = [
      { key: 'all', label: 'すべて(28)' },
      { key: 'attack', label: '攻撃(8)' },
      { key: 'defense', label: '時間防御(8)' },
      { key: 'synergy', label: 'シナジー(8)' },
      { key: 'starter', label: '初期(4)' },
    ];
    const items =
      this.codexFilter === 'all'
        ? ALL_RELICS
        : ALL_RELICS.filter((r) => r.category === this.codexFilter);

    this.modalBody.innerHTML = `
      <div class="codex-tabs">
        ${tabs
          .map(
            (t) =>
              `<button class="tab-btn ${this.codexFilter === t.key ? 'active' : ''}" data-ctab="${t.key}">${t.label}</button>`
          )
          .join('')}
      </div>
      ${items
        .map(
          (r) => `
        <div class="codex-item ${owned.has(r.id) ? 'owned' : ''}">
          <div style="font-size:1.5rem;line-height:1;">${r.icon}</div>
          <div>
            <div style="font-weight:700;font-size:0.88rem;color:var(--parchment);">
              ${r.name}
              <span class="relic-cat-pill">${r.categoryLabel}${r.rarity === 'rare' ? '・RARE' : ''}</span>
              ${owned.has(r.id) ? '<span style="color:var(--emerald);font-size:0.7rem;"> [所持中]</span>' : ''}
            </div>
            <div style="font-size:0.75rem;color:var(--parchment-dim);margin-top:2px;">${r.desc}</div>
          </div>
        </div>
      `
        )
        .join('')}
    `;

    this.modalBody.querySelectorAll('[data-ctab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.codexFilter = btn.dataset.ctab;
        this._renderCodexBody();
      });
    });
  }

  // ================== MY VOCAB MODAL ==================
  openVocabModal() {
    this.modalTitle.textContent = '📖 マイ単語帳（トルストイ＆メンデレーエフ連動）';
    const current = loadMyVocab();
    const asText = current
      .map((v) => `${v.ru}, ${v.ja}${v.note ? `, ${v.note}` : ''}${v.needsReview ? ', 要復習' : ''}`)
      .join('\n');

    this.modalBody.innerHTML = `
      <p style="margin:0;font-size:0.78rem;color:var(--parchment-dim);line-height:1.45;">
        1行につき <code>ロシア語, 日本語訳, 解説, 要復習</code> の形式で編集できます。JSON一括取り込みは「⚙️ 設定 / データ連携」から行えます。
      </p>
      <textarea id="vocab-input" class="vocab-textarea">${this._escapeHtml(asText)}</textarea>
      <div style="display:flex;gap:8px;">
        <button id="btn-save-vocab" class="btn-primary" style="margin-top:0;padding:10px;flex:1;">💾 保存する</button>
        <button id="btn-go-settings" class="btn-secondary" style="font-size:0.78rem;">⚙️ JSON連携</button>
      </div>
      <div id="vocab-status" class="status-msg ok"></div>
    `;

    document.getElementById('btn-save-vocab').addEventListener('click', () => {
      const txt = document.getElementById('vocab-input').value;
      const parsed = parseVocabText(txt);
      saveMyVocab(parsed);
      audio.playRelic();
      document.getElementById('vocab-status').textContent = `✅ ${parsed.length} 語を保存しました！`;
      this.render(this.game.state);
    });

    document.getElementById('btn-go-settings').addEventListener('click', () => {
      this.openSettingsModal();
    });

    this.modalOverlay.classList.remove('hidden');
  }

  closeModal() {
    this.modalOverlay.classList.add('hidden');
  }

  // ================== FX ==================
  showFloatFx(text, kind = 'dmg') {
    const el = document.createElement('div');
    el.className = `float-text ${kind}`;
    el.textContent = text;
    this.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 920);
  }

  triggerArenaAnim(kind) {
    if (kind === 'enemy-hit') {
      const arena = document.getElementById('enemy-arena');
      if (arena) {
        arena.classList.remove('hit-shake');
        void arena.offsetWidth;
        arena.classList.add('hit-shake');
      }
    } else if (kind === 'player-hit') {
      const arena = document.getElementById('enemy-arena');
      if (arena) {
        arena.classList.remove('player-hit');
        void arena.offsetWidth;
        arena.classList.add('player-hit');
      }
    } else if (kind === 'shuffle') {
      const hand = document.getElementById('card-hand');
      if (hand) {
        hand.classList.remove('shuffling');
        void hand.offsetWidth;
        hand.classList.add('shuffling');
      }
    }
  }

  flashRelic(relicId) {
    const pill = this.root.querySelector(`.relic-pill[data-relic="${relicId}"]`);
    if (pill) {
      pill.classList.remove('triggered');
      void pill.offsetWidth;
      pill.classList.add('triggered');
    }
  }

  _escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  _escapeAttr(str) {
    return this._escapeHtml(str).replace(/"/g, '&quot;');
  }
}
