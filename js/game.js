// Core Run State, 4-Node Progression, Battle Engine, AI Theme Deck & AI Weakness Drill Mode

import { CHARACTERS, getCharacterById } from './characters.js';
import { pickRandomEnemy, getAdaptiveShieldName } from './enemies.js';
import { drawRelicChoices, getRelicById } from './relics.js';
import { pickNextQuestion, shuffleArray } from './questions.js';
import { audio } from './audio.js';

const AI_DRILL_ENEMY = {
  id: 'ai_weakness_phantom',
  tier: 'elite',
  tierLabel: 'AI特訓戦',
  name: '弱点の幻影',
  ruName: 'Тень оши́бок',
  hp: 75,
  atk: 10,
  timeLimit: 75,
  gimmickId: 'ai_drill',
  gimmickLabel: '弱点類題5問',
  gimmickDesc: 'AIが生成した弱点克服の類題5問を突破せよ！',
  svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="drillG" cx="50%" cy="45%" r="50%">
        <stop offset="0%" stop-color="#f4cf77"/>
        <stop offset="55%" stop-color="#9e6be8"/>
        <stop offset="100%" stop-color="#1e1233"/>
      </radialGradient>
    </defs>
    <polygon points="50,8 84,32 74,84 26,84 16,32" fill="url(#drillG)" stroke="#f4cf77" stroke-width="2"/>
    <circle cx="38" cy="46" r="4" fill="#fff"/>
    <circle cx="62" cy="46" r="4" fill="#fff"/>
    <path d="M36 62 Q50 54 64 62" fill="none" stroke="#fff3d1" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,
};

export class GameEngine {
  constructor(callbacks = {}) {
    this.cb = callbacks; // { onRender, onFloatFx, onArenaAnim, onRelicFlash }
    this.state = this._createInitialState();
    this._timerHandle = null;
    this._lockInput = false;
  }

  _createInitialState() {
    return {
      screen: 'title', // title | battle | reward | campfire | result
      selectedCharId: CHARACTERS[0].id,
      character: null,
      nodeIndex: 0, // 0: Normal, 1: Elite, 2: Campfire, 3: Boss
      hp: 75,
      maxHp: 75,
      score: 0,
      relicIds: [],
      wrongLog: [],
      allMissedIds: new Set(),
      totalCorrect: 0,
      totalAnswered: 0,
      maxCombo: 0,
      // Custom AI Theme Deck (10 questions) or AI Weakness Drill (5 questions)
      customDeck: null,
      isAiDrillRun: false,
      battle: null,
      rewardChoices: [],
      rewardTitle: '',
      campfire: null,
      victory: false,
      defeatReason: '',
    };
  }

  hasRelic(id) {
    return this.state.relicIds.includes(id);
  }

  selectCharacter(charId) {
    this.state.selectedCharId = charId;
    audio.playClick();
    this._emitRender();
  }

  startRun(customDeck = null) {
    this.stopTimer();
    const char = getCharacterById(this.state.selectedCharId);
    this.state = this._createInitialState();
    this.state.selectedCharId = char.id;
    this.state.character = char;
    this.state.hp = char.maxHp;
    this.state.maxHp = char.maxHp;
    this.state.relicIds = [char.starterRelicId];
    this.state.nodeIndex = 0;
    this.state.customDeck = customDeck;
    this.state.isAiDrillRun = false;

    audio.playRelic();
    this.startBattleNode(0);
  }

  // Launch 5-question AI Weakness Drill Mini-Battle directly from Result screen
  startAiDrillBattle(questions) {
    this.stopTimer();
    this._lockInput = false;
    const char = this.state.character || getCharacterById(this.state.selectedCharId);
    const keepRelics = this.state.relicIds.length > 0 ? [...this.state.relicIds] : [char.starterRelicId];

    this.state = this._createInitialState();
    this.state.selectedCharId = char.id;
    this.state.character = char;
    this.state.hp = char.maxHp;
    this.state.maxHp = char.maxHp;
    this.state.relicIds = keepRelics;
    this.state.nodeIndex = 3;
    this.state.isAiDrillRun = true;
    this.state.customDeck = {
      theme: '弱点克服・AI特訓パック',
      questions,
      sequential: true,
      lockToDeck: true,
    };

    const enemy = { ...AI_DRILL_ENEMY, hp: Math.max(60, questions.length * 16) };
    const extraTime = this.hasRelic('def_pocket_watch') ? 12 : 0;
    const timeLimit = enemy.timeLimit + extraTime;

    this.state.battle = this._createBattleState(enemy, timeLimit);
    this.state.battle.feedback = {
      type: 'neutral',
      text: `✨ AI弱点特訓バトル開始！（全${questions.length}問の類題で弱点を撃破せよ）`,
      speak: '',
    };
    this.state.screen = 'battle';
    this._nextBattleQuestion();
    this._startTimer();
    audio.playRelic();
    this._emitRender();
  }

  returnToTitle() {
    this.stopTimer();
    this._lockInput = false;
    const prevSelected = this.state.selectedCharId || CHARACTERS[0].id;
    this.state = this._createInitialState();
    this.state.selectedCharId = prevSelected;
    this._emitRender();
  }

  _createBattleState(enemy, timeLimit) {
    return {
      enemy,
      enemyHp: enemy.hp,
      enemyMaxHp: enemy.hp,
      timeLeft: timeLimit,
      timeMax: timeLimit,
      combo: 0,
      turnCount: 0,
      correctCount: 0,
      firstHitDone: false,
      usedQuestionIds: new Set(),
      lastQuestion: null,
      currentQuestion: null,
      questionShownAt: Date.now(),
      cycleIndex: 0,
      agony: 0,
      manuscript: 0,
      sakhalinUsed: false,
      bellCharges: this.hasRelic('def_bell_chime') ? 2 : 0,
      rageStacks: 0,
      shield: enemy.gimmickId === 'judgment_shield' ? enemy.shieldMax : 0,
      shieldName: enemy.gimmickId === 'judgment_shield' ? getAdaptiveShieldName(this.state.character.id) : '',
      shieldRespawnTurns: 0,
      pressureActive: false,
      feedback: {
        type: 'neutral',
        text: `${enemy.name} が立ちはだかった！正解カードを選んで攻撃せよ。`,
        speak: '',
      },
      answeredChoiceIdx: null,
    };
  }

  startBattleNode(nodeIndex) {
    this.stopTimer();
    this._lockInput = false;
    this.state.nodeIndex = nodeIndex;
    const tier = nodeIndex === 0 ? 'normal' : nodeIndex === 1 ? 'elite' : 'boss';
    const enemy = pickRandomEnemy(tier);

    const extraTime = this.hasRelic('def_pocket_watch') ? 12 : 0;
    const timeLimit = enemy.timeLimit + extraTime;

    this.state.battle = this._createBattleState(enemy, timeLimit);
    this.state.screen = 'battle';
    this._nextBattleQuestion();
    this._startTimer();
    this._emitRender();
  }

  _startTimer() {
    this.stopTimer();
    this._timerHandle = setInterval(() => {
      const b = this.state.battle;
      if (!b || this.state.screen !== 'battle') return;

      b.timeLeft = Math.max(0, +(b.timeLeft - 0.5).toFixed(1));

      if (b.enemy.gimmickId === 'endgame_pressure' && !b.pressureActive && b.timeLeft <= 30) {
        b.pressureActive = true;
        audio.playCrit();
        this._emitFx('⚡ 終盤の威圧！攻防2倍', 'crit');
      }

      if (b.timeLeft <= 0) {
        this._triggerDefeat('時間切れ（タイムアップ）');
        return;
      }
      this._emitRender();
    }, 500);
  }

  stopTimer() {
    if (this._timerHandle) {
      clearInterval(this._timerHandle);
      this._timerHandle = null;
    }
  }

  _nextBattleQuestion() {
    const b = this.state.battle;
    if (!b) return;
    const q = pickNextQuestion({
      character: this.state.character,
      enemy: b.enemy,
      usedIds: b.usedQuestionIds,
      turnCount: b.turnCount,
      lastQuestion: b.lastQuestion,
      cycleIndex: b.cycleIndex,
      customDeck: this.state.customDeck,
    });
    b.usedQuestionIds.add(q.id);
    b.currentQuestion = q;
    b.questionShownAt = Date.now();
    b.answeredChoiceIdx = null;
  }

  answerBattleChoice(choiceIdx) {
    const b = this.state.battle;
    if (!b || this._lockInput || this.state.screen !== 'battle') return;

    const q = b.currentQuestion;
    const picked = q.choiceObjs[choiceIdx];
    if (!picked) return;

    this._lockInput = true;
    b.answeredChoiceIdx = choiceIdx;
    b.turnCount += 1;
    this.state.totalAnswered += 1;
    const answerSeconds = (Date.now() - b.questionShownAt) / 1000;

    if (picked.isAnswer) {
      this._handleBattleCorrect(q, answerSeconds);
    } else {
      this._handleBattleWrong(q, picked.isCurse);
    }

    this._emitRender();

    // In AI Drill Run, completing all 5 questions also secures victory
    const drillCompleted =
      this.state.isAiDrillRun &&
      this.state.customDeck &&
      b.correctCount >= this.state.customDeck.questions.length;

    if (b.enemyHp <= 0 || drillCompleted) {
      b.enemyHp = 0;
      setTimeout(() => this._handleBattleVictory(), 520);
      return;
    }
    if (this.state.hp <= 0 || b.timeLeft <= 0) {
      setTimeout(() => this._triggerDefeat(this.state.hp <= 0 ? 'HPが尽きた…' : '時間切れ'), 480);
      return;
    }

    const delayMs = picked.isAnswer ? 680 : 1250;
    setTimeout(() => {
      if (this.state.screen !== 'battle' || !this.state.battle) return;
      b.lastQuestion = q;
      b.cycleIndex += 1;
      this._nextBattleQuestion();

      if (b.enemy.gimmickId === 'shuffle_hand' && b.turnCount % 3 === 0) {
        b.currentQuestion.choiceObjs = shuffleArray(b.currentQuestion.choiceObjs);
        this._emitArenaAnim('shuffle');
        this._emitFx('🦇 手札シャッフル！', 'bad');
      }

      this._lockInput = false;
      this._emitRender();
    }, delayMs);
  }

  _handleBattleCorrect(q, answerSeconds) {
    const b = this.state.battle;
    const char = this.state.character;

    b.combo += 1;
    b.correctCount += 1;
    this.state.totalCorrect += 1;
    if (b.combo > this.state.maxCombo) this.state.maxCombo = b.combo;

    if (q.speak) audio.speakRussian(q.speak);

    const synergyBoost = this.hasRelic('syn_trans_siberian') ? 1.35 : 1.0;

    let dmg = char.baseAtk + Math.floor((b.combo - 1) * 1.5);
    let pierceBonus = 0;
    let isCrit = false;
    let scoreGain = 100 + b.combo * 15;
    const notes = [];

    if (this.hasRelic('atk_cossack_saber')) {
      dmg += 3;
      this._flashRelic('atk_cossack_saber');
    }
    if (this.hasRelic('atk_red_ink') && b.combo >= 3) {
      dmg *= 1.25;
      this._flashRelic('atk_red_ink');
    }
    if (this.hasRelic('atk_matryoshka_fury')) {
      dmg += b.combo * 2;
    }
    if (this.hasRelic('atk_balalaika_chord') && answerSeconds <= 3.0) {
      dmg *= 1.35;
      isCrit = true;
      notes.push('即答クリティカル');
      this._flashRelic('atk_balalaika_chord');
    }
    if (this.hasRelic('atk_tsar_cannon') && !b.firstHitDone) {
      dmg *= 2.0;
      isCrit = true;
      notes.push('大砲初撃2倍');
      this._flashRelic('atk_tsar_cannon');
    }
    if (this.hasRelic('atk_blood_ruby') && this.state.hp <= this.state.maxHp * 0.5) {
      dmg *= 1.45;
      this._flashRelic('atk_blood_ruby');
    }
    if (this.hasRelic('atk_double_eagle') && b.combo > 0 && b.combo % 5 === 0) {
      pierceBonus += 22;
      isCrit = true;
      notes.push('双頭の鷲+22');
      this._flashRelic('atk_double_eagle');
    }

    if (this.hasRelic('def_hourglass')) {
      b.timeLeft = Math.min(b.timeMax + 20, +(b.timeLeft + 1).toFixed(1));
    }
    if (this.hasRelic('syn_case_compass') && q.category === 'cases') {
      dmg += 6;
      b.timeLeft = +(b.timeLeft + 1).toFixed(1);
      this._flashRelic('syn_case_compass');
    }
    if (this.hasRelic('syn_aspect_pendulum') && q.category === 'verbs') {
      dmg += 6;
      scoreGain += 40;
      this._flashRelic('syn_aspect_pendulum');
    }
    if (this.hasRelic('syn_lexicon_seal') && q.category === 'vocab') {
      dmg += 6;
      this._healPlayer(2);
      this._flashRelic('syn_lexicon_seal');
    }
    if (this.hasRelic('syn_white_night') && b.timeLeft >= 40) {
      dmg *= 1.3;
      scoreGain *= 1.3;
    }
    if (this.hasRelic('syn_golden_faberge')) {
      scoreGain *= 1.4;
      if (b.enemy.tier === 'boss') dmg += 5;
    }

    if (char.id === 'dostoevsky') {
      if (b.agony > 0) {
        const mult = 1 + b.agony * 0.55 * synergyBoost;
        dmg *= mult;
        isCrit = true;
        notes.push(`罪と罰×${mult.toFixed(2)}`);
        b.agony = 0;
      }
      if (b.combo % 3 === 0) {
        b.agony += 1;
        notes.push('苦悩+1');
      }
      if (this.hasRelic('starter_underground') && (q.subtag === 'genitive' || q.subtag === 'instrumental')) {
        pierceBonus += 10;
        notes.push('地下室貫通+10');
        this._flashRelic('starter_underground');
      }
    } else if (char.id === 'tolstoy') {
      b.manuscript += 1;
      if (b.manuscript >= 4) {
        b.manuscript = 0;
        const burst = Math.round(28 * synergyBoost);
        pierceBonus += burst;
        isCrit = true;
        notes.push(`大河解放+${burst}`);
      }
      if (this.hasRelic('starter_war_peace') && b.combo % 4 === 0) {
        this._healPlayer(5);
        notes.push('草稿HP+5');
        this._flashRelic('starter_war_peace');
      }
    } else if (char.id === 'chekhov') {
      if (b.combo % 3 === 0) {
        const addSec = Math.round(3 * synergyBoost);
        b.timeLeft = +(b.timeLeft + addSec).toFixed(1);
        dmg *= 2.0 * (this.hasRelic('syn_trans_siberian') ? 1.15 : 1.0);
        isCrit = true;
        notes.push(`臨床のメス 2倍 & +${addSec}秒`);
      }
    } else if (char.id === 'mendeleev') {
      if (b.combo >= 2) {
        const mMult = 1.5 * (this.hasRelic('syn_trans_siberian') ? 1.15 : 1.0);
        dmg *= mMult;
        scoreGain *= 1.5;
        notes.push('周期律1.5倍');
      }
      if (this.hasRelic('starter_periodic_flask') && b.combo % 3 === 0) {
        b.timeLeft = +(b.timeLeft + 2).toFixed(1);
        notes.push('フラスコ+2秒');
        this._flashRelic('starter_periodic_flask');
      }
    }

    const ignoresArmor = this.hasRelic('atk_frost_dagger');

    if (b.enemy.gimmickId === 'boiling_rage') {
      b.rageStacks += 1;
      dmg *= 1 + b.rageStacks * 0.15;
    }
    if (b.pressureActive) {
      dmg *= 2;
      scoreGain *= 2;
    }
    if (b.enemy.gimmickId === 'heavy_armor' && b.combo < 3 && !ignoresArmor) {
      dmg *= 0.6;
      notes.push('氷壁軽減(3コンボで突破)');
    }

    let shieldBrokenBonus = 0;
    if (b.enemy.gimmickId === 'judgment_shield') {
      if (b.shield > 0) {
        if (!ignoresArmor) dmg *= 0.55;
        let shieldHit = 1;
        if (this.hasRelic('syn_neva_bridge') && b.correctCount % 3 === 0) {
          shieldHit += 1;
          pierceBonus += 8;
          this._flashRelic('syn_neva_bridge');
        }
        b.shield = Math.max(0, b.shield - shieldHit);
        if (b.shield === 0) {
          shieldBrokenBonus = 24;
          b.shieldRespawnTurns = 3;
          isCrit = true;
          audio.playShieldBreak();
          notes.push('審判シールド破壊+24!');
        }
      } else {
        b.shieldRespawnTurns -= 1;
        if (b.shieldRespawnTurns <= 0) {
          b.shield = b.enemy.shieldMax;
          notes.push('審判シールド再展開');
        }
      }
    } else if (this.hasRelic('syn_neva_bridge') && b.correctCount % 3 === 0) {
      pierceBonus += 8;
      this._flashRelic('syn_neva_bridge');
    }

    const totalDmg = Math.max(1, Math.round(dmg) + pierceBonus + shieldBrokenBonus);
    b.enemyHp = Math.max(0, b.enemyHp - totalDmg);
    b.firstHitDone = true;
    this.state.score += Math.round(scoreGain);

    if (isCrit) audio.playCrit();
    else audio.playCorrect(b.combo);

    this._emitArenaAnim('enemy-hit');
    this._emitFx(`-${totalDmg}${isCrit ? '!' : ''}`, isCrit ? 'crit' : 'dmg');

    const extraNote = notes.length ? ` [${notes.join(' / ')}]` : '';
    b.feedback = {
      type: 'correct',
      text: `正解！ ${q.explain}${extraNote}`,
      speak: q.speak || '',
    };
  }

  _handleBattleWrong(q, isCurse) {
    const b = this.state.battle;
    const char = this.state.character;

    if (!this.state.allMissedIds.has(q.id)) {
      this.state.allMissedIds.add(q.id);
      this.state.wrongLog.push(q);
    }

    if (char.id === 'dostoevsky') {
      b.agony += 1;
    }

    if (this.hasRelic('starter_sakhalin') && !b.sakhalinUsed) {
      b.sakhalinUsed = true;
      audio.playShieldBreak();
      this._flashRelic('starter_sakhalin');
      this._emitFx('🩺 聴診器で誤答無効!', 'heal');
      b.feedback = {
        type: 'wrong',
        text: `誤答無効化！ 正解: ${q.answer} — ${q.explain}`,
        speak: q.speak || '',
      };
      return;
    }

    if (b.bellCharges > 0) {
      b.bellCharges -= 1;
      this._flashRelic('def_bell_chime');
    } else {
      b.combo = 0;
    }

    let enemyDmg = b.enemy.atk;
    if (isCurse) enemyDmg += 6;
    if (b.enemy.gimmickId === 'boiling_rage') {
      enemyDmg = Math.round(enemyDmg * (1 + b.rageStacks * 0.15));
    }
    if (b.pressureActive) enemyDmg *= 2;
    if (this.hasRelic('def_fur_ushanka')) {
      enemyDmg = Math.max(2, enemyDmg - 4);
      this._flashRelic('def_fur_ushanka');
    }

    let timePenalty = b.enemy.gimmickId === 'strict_audit' ? 6 : 4;
    if (isCurse) timePenalty += 2;
    if (this.hasRelic('def_silver_icon')) {
      timePenalty = Math.ceil(timePenalty / 2);
      this._flashRelic('def_silver_icon');
    }

    this.state.hp = Math.max(0, this.state.hp - enemyDmg);
    b.timeLeft = Math.max(0, +(b.timeLeft - timePenalty).toFixed(1));

    audio.playWrong();
    this._emitArenaAnim('player-hit');
    this._emitFx(`HP-${enemyDmg} / -${timePenalty}秒`, 'bad');

    const curseNote = isCurse ? '【呪いカード発動！】' : '';
    b.feedback = {
      type: 'wrong',
      text: `${curseNote}不正解… 正解は「${q.answer}」。${q.explain}`,
      speak: q.speak || '',
    };
  }

  _healPlayer(amount) {
    const before = this.state.hp;
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + amount);
    const gained = this.state.hp - before;
    if (gained > 0) {
      audio.playHeal();
      this._emitFx(`HP +${gained}`, 'heal');
    }
  }

  _handleBattleVictory() {
    this.stopTimer();
    this._lockInput = false;
    const b = this.state.battle;
    if (!b) return;

    this.state.score += Math.round(b.timeLeft * 8);

    if (this.hasRelic('def_samovar_tea')) {
      this._healPlayer(12);
    }

    audio.playVictory();

    if (this.state.isAiDrillRun) {
      this.state.victory = true;
      this.state.screen = 'result';
      this._emitRender();
      return;
    }

    if (this.state.nodeIndex === 0) {
      this.state.rewardChoices = drawRelicChoices(this.state.relicIds, false, 3);
      this.state.rewardTitle = '第1戦 勝利 — レリックを1つ選択';
      this.state.screen = 'reward';
      this._emitRender();
    } else if (this.state.nodeIndex === 1) {
      this.state.rewardChoices = drawRelicChoices(this.state.relicIds, true, 3);
      this.state.rewardTitle = '精鋭戦 勝利 — レアレリックを1つ選択';
      this.state.screen = 'reward';
      this._emitRender();
    } else {
      this.state.victory = true;
      this.state.screen = 'result';
      this._emitRender();
    }
  }

  chooseRewardRelic(relicId) {
    const relic = getRelicById(relicId);
    if (!relic) return;

    this.state.relicIds.push(relic.id);
    if (relic.id === 'def_warm_shawl') {
      this.state.maxHp += 12;
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + 12);
    }
    audio.playRelic();

    if (this.state.nodeIndex === 0) {
      this.startBattleNode(1);
    } else if (this.state.nodeIndex === 1) {
      this.startCampfireNode();
    }
  }

  // ================== NODE 2: SAMOVAR CAMPFIRE ==================
  startCampfireNode() {
    this.stopTimer();
    this._lockInput = false;
    this.state.nodeIndex = 2;
    const queue = this.state.wrongLog.map((q) => ({
      ...q,
      choiceObjs: shuffleArray(q.choices).map((text) => ({
        text,
        isAnswer: text === q.answer,
        isCurse: false,
      })),
    }));

    this.state.campfire = {
      queue,
      idx: 0,
      healedTotal: 0,
      solvedCount: 0,
      answeredChoiceIdx: null,
      feedback:
        queue.length > 0
          ? '第1〜2戦で間違えた問題を解き直し、HPを回復しよう（時間無制限）'
          : 'なんと第1〜2戦を無傷の全問正解！サモワールの温もりでHPが回復します。',
      feedbackType: 'neutral',
      flawlessClaimed: false,
      // AI Grammar Doctor hint state per question
      doctorHint: null,
      doctorLoading: false,
      doctorError: '',
    };

    this.state.screen = 'campfire';
    this._emitRender();
  }

  setCampfireDoctorState({ hint = null, loading = false, error = '' }) {
    if (!this.state.campfire) return;
    this.state.campfire.doctorHint = hint;
    this.state.campfire.doctorLoading = loading;
    this.state.campfire.doctorError = error;
    this._emitRender();
  }

  claimFlawlessRest() {
    const cf = this.state.campfire;
    if (!cf || cf.flawlessClaimed) return;
    cf.flawlessClaimed = true;
    const heal = this.hasRelic('def_birch_tonic') ? 40 : 25;
    this._healPlayer(heal);
    this.state.score += 300;
    cf.healedTotal += heal;
    cf.feedback = `全問正解ボーナス！HP+${heal} & スコア+300。ボス戦へ挑め！`;
    cf.feedbackType = 'correct';
    this._emitRender();
  }

  answerCampfireChoice(choiceIdx) {
    const cf = this.state.campfire;
    if (!cf || this._lockInput) return;
    const q = cf.queue[cf.idx];
    if (!q) return;
    const picked = q.choiceObjs[choiceIdx];
    if (!picked) return;

    this._lockInput = true;
    cf.answeredChoiceIdx = choiceIdx;

    if (picked.isAnswer) {
      const healAmt = this.hasRelic('def_birch_tonic') ? 20 : 10;
      this._healPlayer(healAmt);
      cf.healedTotal += healAmt;
      cf.solvedCount += 1;
      if (q.speak) audio.speakRussian(q.speak);
      cf.feedback = `復習成功！HP+${healAmt}回復。${q.explain}`;
      cf.feedbackType = 'correct';
    } else {
      audio.playWrong();
      cf.feedback = `惜しい！正解は「${q.answer}」。${q.explain}`;
      cf.feedbackType = 'wrong';
    }

    this._emitRender();

    setTimeout(() => {
      if (this.state.screen !== 'campfire' || !this.state.campfire) return;
      cf.idx += 1;
      cf.answeredChoiceIdx = null;
      cf.doctorHint = null;
      cf.doctorLoading = false;
      cf.doctorError = '';
      this._lockInput = false;
      this._emitRender();
    }, 1050);
  }

  proceedToBoss() {
    this.startBattleNode(3);
  }

  _triggerDefeat(reason) {
    this.stopTimer();
    this._lockInput = false;
    this.state.victory = false;
    this.state.defeatReason = reason;
    this.state.screen = 'result';
    audio.playDefeat();
    this._emitRender();
  }

  _emitRender() {
    if (this.cb.onRender) this.cb.onRender(this.state);
  }

  _emitFx(text, kind) {
    if (this.cb.onFloatFx) this.cb.onFloatFx(text, kind);
  }

  _emitArenaAnim(kind) {
    if (this.cb.onArenaAnim) this.cb.onArenaAnim(kind);
  }

  _flashRelic(relicId) {
    if (this.cb.onRelicFlash) this.cb.onRelicFlash(relicId);
  }
}
