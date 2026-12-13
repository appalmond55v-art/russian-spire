// 9 Distinct Enemies (3 Normal, 3 Elite, 3 Boss) with custom SVG art & character-adaptive gimmicks

export const ENEMIES = {
  normal: [
    {
      id: 'neva_wraith',
      tier: 'normal',
      tierLabel: '通常戦',
      name: 'ネヴァ川の霧の亡霊',
      ruName: 'При́зрак Невы́',
      hp: 86,
      atk: 10,
      timeLimit: 90,
      gimmickId: 'mist_decoys',
      gimmickLabel: '霧の幻惑',
      gimmickDesc: '紛らわしい似た語尾・表記の選択肢を混入する',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="wraithG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#b8e6f5" stop-opacity="0.95"/>
            <stop offset="65%" stop-color="#4e7994" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#192230" stop-opacity="0.1"/>
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="88" rx="30" ry="7" fill="#6ec6e6" opacity="0.22"/>
        <path d="M50 12 C28 14 22 36 24 58 C25 72 18 82 28 86 C35 80 40 88 50 85 C60 88 65 80 72 86 C82 82 75 72 76 58 C78 36 72 14 50 12 Z" fill="url(#wraithG)" stroke="#a3e1f7" stroke-width="1.5"/>
        <path d="M32 34 Q50 22 68 34" fill="none" stroke="#16212e" stroke-width="4" opacity="0.5"/>
        <circle cx="40" cy="40" r="4.2" fill="#0d141d"/>
        <circle cx="60" cy="40" r="4.2" fill="#0d141d"/>
        <circle cx="40" cy="40" r="1.8" fill="#8ff2ff"/>
        <circle cx="60" cy="40" r="1.8" fill="#8ff2ff"/>
        <path d="M42 54 Q50 61 58 54" fill="none" stroke="#0d141d" stroke-width="2.5" stroke-linecap="round"/>
      </svg>`,
    },
    {
      id: 'winter_bear',
      tier: 'normal',
      tierLabel: '通常戦',
      name: '冬将軍の氷熊',
      ruName: 'Ледяно́й медве́дь',
      hp: 108,
      atk: 11,
      timeLimit: 90,
      gimmickId: 'heavy_armor',
      gimmickLabel: '重装甲(氷壁)',
      gimmickDesc: '単発攻撃を40%軽減。3コンボ以上で装甲貫通！',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bearG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e3f6ff"/>
            <stop offset="55%" stop-color="#7eb3cc"/>
            <stop offset="100%" stop-color="#2c4960"/>
          </linearGradient>
        </defs>
        <circle cx="27" cy="28" r="10" fill="#7eb3cc" stroke="#d8f4ff" stroke-width="1.5"/>
        <circle cx="73" cy="28" r="10" fill="#7eb3cc" stroke="#d8f4ff" stroke-width="1.5"/>
        <path d="M22 44 C22 24 78 24 78 44 L84 78 C84 88 16 88 16 78 Z" fill="url(#bearG)" stroke="#d8f4ff" stroke-width="1.8"/>
        <polygon points="18,52 34,42 30,66" fill="#bdeeff" opacity="0.55"/>
        <polygon points="82,52 66,42 70,66" fill="#bdeeff" opacity="0.55"/>
        <ellipse cx="50" cy="56" rx="16" ry="12" fill="#d7f2ff"/>
        <polygon points="44,50 56,50 50,58" fill="#182735"/>
        <circle cx="38" cy="42" r="3.2" fill="#101c28"/>
        <circle cx="62" cy="42" r="3.2" fill="#101c28"/>
        <circle cx="38.8" cy="41.2" r="1.2" fill="#ff5c72"/>
        <circle cx="62.8" cy="41.2" r="1.2" fill="#ff5c72"/>
        <path d="M40 62 L44 66 L50 62 L56 66 L60 62" fill="none" stroke="#182735" stroke-width="2"/>
      </svg>`,
    },
    {
      id: 'attic_bat',
      tier: 'normal',
      tierLabel: '通常戦',
      name: '屋根裏の蝙蝠',
      ruName: 'Черда́чная мышь',
      hp: 82,
      atk: 10,
      timeLimit: 90,
      gimmickId: 'shuffle_hand',
      gimmickLabel: '羽ばたき撹乱',
      gimmickDesc: '3問ごとに手札のカード位置をシャッフルする',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <path d="M50 48 L10 26 C12 46 20 58 34 62 L44 54 Z" fill="#3a233d" stroke="#c985d4" stroke-width="1.4"/>
        <path d="M50 48 L90 26 C88 46 80 58 66 62 L56 54 Z" fill="#3a233d" stroke="#c985d4" stroke-width="1.4"/>
        <polygon points="39,34 44,18 48,34" fill="#522d57"/>
        <polygon points="61,34 56,18 52,34" fill="#522d57"/>
        <ellipse cx="50" cy="52" rx="14" ry="18" fill="#27162b" stroke="#d4a64a" stroke-width="1.4"/>
        <circle cx="44" cy="46" r="3" fill="#ff445d"/>
        <circle cx="56" cy="46" r="3" fill="#ff445d"/>
        <path d="M44 56 L47 61 L50 56 L53 61 L56 56" fill="#fff5e4"/>
      </svg>`,
    },
  ],

  elite: [
    {
      id: 'table_of_ranks',
      tier: 'elite',
      tierLabel: '精鋭戦',
      name: '官等表の監視官',
      ruName: 'Чино́вник-надзира́тель',
      hp: 126,
      atk: 13,
      timeLimit: 90,
      gimmickId: 'strict_audit',
      gimmickLabel: '厳格審査',
      gimmickDesc: '誤答時の時間ペナルティが1.5倍（-6秒）になる',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <rect x="26" y="14" width="48" height="14" rx="3" fill="#25283d" stroke="#d4a64a" stroke-width="1.6"/>
        <rect x="34" y="28" width="32" height="28" rx="8" fill="#d9cbb0" stroke="#786348" stroke-width="1.5"/>
        <circle cx="43" cy="41" r="6" fill="none" stroke="#d4a64a" stroke-width="2"/>
        <circle cx="57" cy="41" r="6" fill="none" stroke="#d4a64a" stroke-width="2"/>
        <circle cx="43" cy="41" r="2" fill="#a81c2e"/>
        <circle cx="57" cy="41" r="2" fill="#a81c2e"/>
        <path d="M42 50 Q50 47 58 50" fill="none" stroke="#2d2018" stroke-width="2.2"/>
        <path d="M22 88 L30 58 L70 58 L78 88 Z" fill="#1e2438" stroke="#d4a64a" stroke-width="1.8"/>
        <line x1="50" y1="58" x2="50" y2="88" stroke="#d4a64a" stroke-width="2"/>
        <circle cx="44" cy="68" r="2.2" fill="#f4cf77"/>
        <circle cx="56" cy="68" r="2.2" fill="#f4cf77"/>
        <circle cx="44" cy="78" r="2.2" fill="#f4cf77"/>
        <circle cx="56" cy="78" r="2.2" fill="#f4cf77"/>
      </svg>`,
    },
    {
      id: 'mirror_doppelganger',
      tier: 'elite',
      tierLabel: '精鋭戦',
      name: '鏡のドッペルゲンガー',
      ruName: 'Двойни́к в зе́ркале',
      hp: 120,
      atk: 12,
      timeLimit: 90,
      gimmickId: 'mirror_pairs',
      gimmickLabel: '鏡像対比',
      gimmickDesc: '完了体/不完了体・対義語・紛らわしいペアを連続出題',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="50" cy="50" rx="34" ry="42" fill="#171425" stroke="#d4a64a" stroke-width="3"/>
        <ellipse cx="50" cy="50" rx="28" ry="36" fill="#282342" stroke="#9e6be8" stroke-width="1.2"/>
        <line x1="50" y1="14" x2="50" y2="86" stroke="#c8b3ff" stroke-width="1.5" stroke-dasharray="4 3"/>
        <circle cx="38" cy="40" r="8" fill="#efe3c8" opacity="0.85"/>
        <circle cx="62" cy="40" r="8" fill="#120c1a" stroke="#e03148" stroke-width="1.5"/>
        <path d="M27 72 C27 56 49 56 49 72" fill="#efe3c8" opacity="0.8"/>
        <path d="M51 72 C51 56 73 56 73 72" fill="#120c1a" stroke="#e03148" stroke-width="1.4"/>
      </svg>`,
    },
    {
      id: 'cursed_samovar',
      tier: 'elite',
      tierLabel: '精鋭戦',
      name: '呪われたサモワール',
      ruName: 'Про́клятый самова́р',
      hp: 134,
      atk: 11,
      timeLimit: 90,
      gimmickId: 'boiling_rage',
      gimmickLabel: '沸騰する呪熱',
      gimmickDesc: '正解するたび双方の攻撃力が+15%上昇するハイリスク戦',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="brassG" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#8a5a19"/>
            <stop offset="50%" stop-color="#f4cf77"/>
            <stop offset="100%" stop-color="#7c4414"/>
          </linearGradient>
        </defs>
        <path d="M40 16 Q50 4 60 16" fill="none" stroke="#ff6b4a" stroke-width="3" opacity="0.8"/>
        <rect x="42" y="18" width="16" height="8" rx="2" fill="url(#brassG)"/>
        <path d="M30 28 C22 44 26 68 38 76 L62 76 C74 68 78 44 70 28 Z" fill="url(#brassG)" stroke="#3d1e0a" stroke-width="1.8"/>
        <path d="M27 38 C14 38 14 58 28 58" fill="none" stroke="#d4a64a" stroke-width="3.5"/>
        <path d="M73 38 C86 38 86 58 72 58" fill="none" stroke="#d4a64a" stroke-width="3.5"/>
        <circle cx="42" cy="48" r="3.5" fill="#e03148"/>
        <circle cx="58" cy="48" r="3.5" fill="#e03148"/>
        <path d="M42 60 Q50 54 58 60" fill="none" stroke="#3d1212" stroke-width="2.5"/>
        <rect x="34" y="76" width="32" height="10" rx="2" fill="#5e3611" stroke="#d4a64a" stroke-width="1.5"/>
      </svg>`,
    },
  ],

  boss: [
    {
      id: 'grand_inquisitor',
      tier: 'boss',
      tierLabel: 'ボス戦',
      name: '大審問官',
      ruName: 'Вели́кий инквизи́тор',
      hp: 175,
      atk: 15,
      timeLimit: 120,
      gimmickId: 'judgment_shield',
      gimmickLabel: '審判シールド',
      gimmickDesc: 'キャラ属性に適応した審判シールドを展開。3連続正解で破壊し大ダメージ！',
      shieldMax: 3,
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <path d="M50 8 L22 28 L16 90 L84 90 L78 28 Z" fill="#2a1118" stroke="#d4a64a" stroke-width="2"/>
        <path d="M50 14 L30 34 L34 56 L50 64 L66 56 L70 34 Z" fill="#12090d" stroke="#e03148" stroke-width="1.4"/>
        <circle cx="42" cy="40" r="3" fill="#f4cf77"/>
        <circle cx="58" cy="40" r="3" fill="#f4cf77"/>
        <line x1="50" y1="62" x2="50" y2="86" stroke="#f4cf77" stroke-width="3"/>
        <line x1="40" y1="71" x2="60" y2="71" stroke="#f4cf77" stroke-width="3"/>
      </svg>`,
    },
    {
      id: 'baba_yaga',
      tier: 'boss',
      tierLabel: 'ボス戦',
      name: 'バーバ・ヤーガ',
      ruName: 'Ба́ба-Яга́',
      hp: 168,
      atk: 14,
      timeLimit: 120,
      gimmickId: 'curse_card',
      gimmickLabel: '呪いのダミー札',
      gimmickDesc: '2問ごとに手札へ「呪いカード（偽アクセント/誤綴り）」を1枚混入する',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="50,8 24,38 76,38" fill="#241333" stroke="#9e6be8" stroke-width="1.8"/>
        <ellipse cx="50" cy="38" rx="34" ry="6" fill="#321a47" stroke="#d4a64a" stroke-width="1.4"/>
        <circle cx="50" cy="54" r="15" fill="#9fb08b" stroke="#2d3b24" stroke-width="1.5"/>
        <circle cx="44" cy="50" r="2.8" fill="#ffdf4a"/>
        <circle cx="56" cy="50" r="2.8" fill="#ffdf4a"/>
        <path d="M49 52 L56 58 L48 59" fill="none" stroke="#2d3b24" stroke-width="2"/>
        <path d="M30 70 L70 70 L64 90 L36 90 Z" fill="#5c3a21" stroke="#d4a64a" stroke-width="1.8"/>
        <line x1="16" y1="86" x2="86" y2="66" stroke="#b8844c" stroke-width="3"/>
      </svg>`,
    },
    {
      id: 'bronze_horseman',
      tier: 'boss',
      tierLabel: 'ボス戦',
      name: '青銅の騎士',
      ruName: 'Ме́дный вса́дник',
      hp: 185,
      atk: 15,
      timeLimit: 120,
      gimmickId: 'endgame_pressure',
      gimmickLabel: '終盤の威圧',
      gimmickDesc: '残り30秒以下で「終盤の威圧」発動！双方のダメージ＆スコア2倍',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bronzeG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#8ec7b0"/>
            <stop offset="50%" stop-color="#4e8070"/>
            <stop offset="100%" stop-color="#223b35"/>
          </linearGradient>
        </defs>
        <polygon points="16,90 36,72 84,78 88,90" fill="#36323e" stroke="#857b91" stroke-width="1.5"/>
        <path d="M32 72 C32 50 48 42 64 44 L76 32 L82 40 L72 52 L74 74 L60 74 L58 60 L44 74 Z" fill="url(#bronzeG)" stroke="#b8edd7" stroke-width="1.5"/>
        <circle cx="52" cy="26" r="8" fill="url(#bronzeG)" stroke="#f4cf77" stroke-width="1.4"/>
        <path d="M44 46 L52 34 L68 28" fill="none" stroke="#f4cf77" stroke-width="3.2" stroke-linecap="round"/>
      </svg>`,
    },
  ],
};

export function pickRandomEnemy(tier) {
  const pool = ENEMIES[tier] || ENEMIES.normal;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return { ...chosen };
}

export function getAdaptiveShieldName(characterId) {
  switch (characterId) {
    case 'dostoevsky':
      return '格変化・審判シールド';
    case 'tolstoy':
      return '語彙・審判シールド';
    case 'chekhov':
      return '動詞・審判シールド';
    case 'mendeleev':
    default:
      return '周期律・審判シールド';
  }
}
