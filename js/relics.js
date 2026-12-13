// 4 Character Starter Relics + 24 Collectible Relics (8 Attack/Combo, 8 Time/Defense, 8 Synergy)

export const STARTER_RELICS = [
  {
    id: 'starter_underground',
    name: '地下室の手記',
    icon: '📓',
    category: 'starter',
    categoryLabel: '初期レリック',
    rarity: 'starter',
    desc: '生格・造格の問題に正解すると、装甲/シールドを貫通して追加+10ダメージ。',
  },
  {
    id: 'starter_war_peace',
    name: '戦争と平和の草稿',
    icon: '📜',
    category: 'starter',
    categoryLabel: '初期レリック',
    rarity: 'starter',
    desc: '4コンボ達成ごとにプレイヤーのHPを5回復する。',
  },
  {
    id: 'starter_sakhalin',
    name: 'サハリン島の聴診器',
    icon: '🩺',
    category: 'starter',
    categoryLabel: '初期レリック',
    rarity: 'starter',
    desc: '各戦闘につき1回だけ誤答のダメージと時間ペナルティを完全に無効化する。',
  },
  {
    id: 'starter_periodic_flask',
    name: '周期表のフラスコ',
    icon: '⚗️',
    category: 'starter',
    categoryLabel: '初期レリック',
    rarity: 'starter',
    desc: '3連続正解するごとに残り時間が+2秒延長される。',
  },
];

export const RELICS = [
  // ================= 攻撃・コンボ系 (8種) =================
  {
    id: 'atk_cossack_saber',
    name: 'コサックのサーベル',
    icon: '⚔️',
    category: 'attack',
    categoryLabel: '攻撃・コンボ',
    rarity: 'common',
    desc: 'すべての正解ダメージ+3。',
  },
  {
    id: 'atk_red_ink',
    name: '深紅の羽ペン',
    icon: '✒️',
    category: 'attack',
    categoryLabel: '攻撃・コンボ',
    rarity: 'common',
    desc: '3コンボ以上のとき、正解ダメージ+25%。',
  },
  {
    id: 'atk_double_eagle',
    name: '双頭の鷲の紋章',
    icon: '🦅',
    category: 'attack',
    categoryLabel: '攻撃・コンボ',
    rarity: 'rare',
    desc: '5コンボ達成時、敵に即座に+22の追撃ダメージ。',
  },
  {
    id: 'atk_frost_dagger',
    name: '厳冬の氷刃',
    icon: '🗡️',
    category: 'attack',
    categoryLabel: '攻撃・コンボ',
    rarity: 'common',
    desc: '敵の装甲（重装甲）とシールドによる軽減を常に無視する。',
  },
  {
    id: 'atk_matryoshka_fury',
    name: '連撃のマトリョーシカ',
    icon: '🪆',
    category: 'attack',
    categoryLabel: '攻撃・コンボ',
    rarity: 'rare',
    desc: 'コンボ数1ごとに追加で+2ダメージが加算される。',
  },
  {
    id: 'atk_balalaika_chord',
    name: 'バラライカの三連符',
    icon: '🎸',
    category: 'attack',
    categoryLabel: '攻撃・コンボ',
    rarity: 'common',
    desc: '3秒以内に即答するとクリティカル扱いになりダメージ+35%。',
  },
  {
    id: 'atk_tsar_cannon',
    name: 'ツァーリ大砲の火薬',
    icon: '💣',
    category: 'attack',
    categoryLabel: '攻撃・コンボ',
    rarity: 'rare',
    desc: '各戦闘の最初の正解ダメージが2倍になる。',
  },
  {
    id: 'atk_blood_ruby',
    name: 'ロマノフの紅玉',
    icon: '♦️',
    category: 'attack',
    categoryLabel: '攻撃・コンボ',
    rarity: 'rare',
    desc: 'プレイヤーHPが50%以下のとき、全ダメージ+45%。',
  },

  // ================= 時間・防御・アシスト系 (8種) =================
  {
    id: 'def_pocket_watch',
    name: 'ペテルブルクの懐中時計',
    icon: '⏱️',
    category: 'defense',
    categoryLabel: '時間・防御',
    rarity: 'common',
    desc: '各戦闘の制限時間が+12秒増える。',
  },
  {
    id: 'def_fur_ushanka',
    name: '毛皮のウシャンカ',
    icon: '🧢',
    category: 'defense',
    categoryLabel: '時間・防御',
    rarity: 'common',
    desc: '誤答時に受けるHPダメージを4軽減する。',
  },
  {
    id: 'def_samovar_tea',
    name: '琥珀色の紅茶',
    icon: '☕',
    category: 'defense',
    categoryLabel: '時間・防御',
    rarity: 'common',
    desc: '戦闘勝利時にHPを12回復する。',
  },
  {
    id: 'def_hourglass',
    name: 'シベリアの砂時計',
    icon: '⏳',
    category: 'defense',
    categoryLabel: '時間・防御',
    rarity: 'common',
    desc: '正解するたびに残り時間が+1秒回復する。',
  },
  {
    id: 'def_silver_icon',
    name: '銀のイコン',
    icon: '🛡️',
    category: 'defense',
    categoryLabel: '時間・防御',
    rarity: 'rare',
    desc: '誤答時の時間ペナルティを常に半減する。',
  },
  {
    id: 'def_warm_shawl',
    name: 'オレンブルクの肩掛け',
    icon: '🧣',
    category: 'defense',
    categoryLabel: '時間・防御',
    rarity: 'common',
    desc: '最大HP+12、獲得時にHPを12回復する。',
  },
  {
    id: 'def_bell_chime',
    name: '救世主聖堂の鐘',
    icon: '🔔',
    category: 'defense',
    categoryLabel: '時間・防御',
    rarity: 'rare',
    desc: '誤答しても1戦闘に2回までコンボが途切れない。',
  },
  {
    id: 'def_birch_tonic',
    name: '白樺の霊薬',
    icon: '🍵',
    category: 'defense',
    categoryLabel: '時間・防御',
    rarity: 'rare',
    desc: 'サモワール休憩所の1問正解ごとのHP回復量が2倍になる。',
  },

  // ================= 特殊シナジー系 (8種) =================
  {
    id: 'syn_cyrillic_lens',
    name: 'キリル文字の単眼鏡',
    icon: '🧐',
    category: 'synergy',
    categoryLabel: '特殊シナジー',
    rarity: 'common',
    desc: 'バーバ・ヤーガの呪いカードや誤答ダミーを見破り、ヒント印を表示。',
  },
  {
    id: 'syn_case_compass',
    name: '六格の羅針盤',
    icon: '🧭',
    category: 'synergy',
    categoryLabel: '特殊シナジー',
    rarity: 'common',
    desc: '格変化問題に正解すると追加+6ダメージ＆残り時間+1秒。',
  },
  {
    id: 'syn_aspect_pendulum',
    name: '完了体の振り子',
    icon: '🕰️',
    category: 'synergy',
    categoryLabel: '特殊シナジー',
    rarity: 'common',
    desc: '動詞問題に正解すると追加+6ダメージ＆スコア+40。',
  },
  {
    id: 'syn_lexicon_seal',
    name: '大辞典の封蝋',
    icon: '🔖',
    category: 'synergy',
    categoryLabel: '特殊シナジー',
    rarity: 'common',
    desc: '語彙問題に正解すると追加+6ダメージ＆HPを2回復。',
  },
  {
    id: 'syn_white_night',
    name: '白夜のランタン',
    icon: '🏮',
    category: 'synergy',
    categoryLabel: '特殊シナジー',
    rarity: 'rare',
    desc: '残り時間40秒以上のとき、全ダメージ+30%・獲得スコア+30%。',
  },
  {
    id: 'syn_golden_faberge',
    name: '黄金のファベルジェ卵',
    icon: '🥚',
    category: 'synergy',
    categoryLabel: '特殊シナジー',
    rarity: 'rare',
    desc: '獲得スコアが常に+40%増加し、ボス戦で追加+5ダメージ。',
  },
  {
    id: 'syn_neva_bridge',
    name: '跳ね橋の歯車',
    icon: '⚙️',
    category: 'synergy',
    categoryLabel: '特殊シナジー',
    rarity: 'rare',
    desc: '3問正解ごとに敵のシールドを1層追加で削り、さらに+8ダメージ。',
  },
  {
    id: 'syn_trans_siberian',
    name: 'シベリア鉄道の切符',
    icon: '🎫',
    category: 'synergy',
    categoryLabel: '特殊シナジー',
    rarity: 'rare',
    desc: 'キャラクター固有能力の追加ダメージ・効果がさらに+35%強化される。',
  },
];

export const ALL_RELICS = [...STARTER_RELICS, ...RELICS];

export function getRelicById(id) {
  return ALL_RELICS.find((r) => r.id === id) || null;
}

export function drawRelicChoices(ownedIds, preferRare = false, count = 3) {
  const ownedSet = new Set(ownedIds);
  let pool = RELICS.filter((r) => !ownedSet.has(r.id));
  if (preferRare) {
    const rares = pool.filter((r) => r.rarity === 'rare');
    if (rares.length >= count) pool = rares;
  }
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
