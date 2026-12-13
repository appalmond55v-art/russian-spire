// 4 Playable Russian Literary / Scientific Heroes

export const CHARACTERS = [
  {
    id: 'dostoevsky',
    name: 'ドストエフスキー',
    ruName: 'Ф. М. Достое́вский',
    icon: '🪓',
    domain: '格変化・前置詞・軟音符号 -ь',
    categoryPool: ['cases'],
    maxHp: 72,
    baseAtk: 14,
    abilityName: '罪と罰',
    abilityDesc: '誤答または3コンボごとに「苦悩」+1。次の正解時、全苦悩を消費し1スタックにつきダメージ+55%。',
    starterRelicId: 'starter_underground',
    flavor: 'ペテルブルクの屋根裏で6格の深淵を覗く文豪。苦悩すら刃に変える一撃必殺型。',
  },
  {
    id: 'tolstoy',
    name: 'トルストイ',
    ruName: 'Л. Н. Толсто́й',
    icon: '🚂',
    domain: '語彙力・対義語・マイ単語帳',
    categoryPool: ['vocab'],
    maxHp: 80,
    baseAtk: 13,
    abilityName: '大河の蓄積',
    abilityDesc: '正解ごとに「原稿」+1。4枚到達で原稿を解放し+28の特大追加ダメージ。インポート単語を優先出題。',
    starterRelicId: 'starter_war_peace',
    flavor: '膨大な語彙を積み上げる大河の巨匠。持久戦と復習単語の定着に優れる。',
  },
  {
    id: 'chekhov',
    name: 'チェーホフ',
    ruName: 'А. П. Че́хов',
    icon: '🩺',
    domain: '動詞活用・体・移動の動詞',
    categoryPool: ['verbs'],
    maxHp: 74,
    baseAtk: 13,
    abilityName: '臨床のメス',
    abilityDesc: '3コンボ達成ごとに残り時間+3秒＆その一撃のダメージが2倍（精密連撃）。',
    starterRelicId: 'starter_sakhalin',
    flavor: '医師にして劇作家。動詞の変化と「体」を見極め、時間を操る精密な手腕。',
  },
  {
    id: 'mendeleev',
    name: 'メンデレーエフ',
    ruName: 'Д. И. Менделе́ев',
    icon: '🧪',
    domain: '全ジャンル混合（格・動・語）',
    categoryPool: ['cases', 'verbs', 'vocab'],
    maxHp: 76,
    baseAtk: 13,
    abilityName: '周期律の錬成',
    abilityDesc: '出題が「格→動→語」と周期巡回。2連続以上の正解中、全ダメージ1.5倍＆スコア1.5倍。',
    starterRelicId: 'starter_periodic_flask',
    flavor: '元素を統べる化学者。3つの属性を巡回させ、総合力で塔を制覇する実戦モード。',
  },
];

export function getCharacterById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}
