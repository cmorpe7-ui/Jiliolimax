/**
 * ROYALPLUS PH — Calibrated (~96–97% RTP) Configuration Catalog for 9 Slot & Progressive Machines
 * Engines: 'reel3x3_mult' | 'reel3x3_respin' | 'cascade_ways' | 'progressive_holdspin'
 */
window.SLOT_CONFIGS = {
  'fortune-gems': {
    id: 'fortune-gems',
    title: 'Fortune Gems',
    provider: 'JILI',
    rtp: '97.0%',
    engine: 'reel3x3_mult',
    tagline: '3×3 5-Paylines • Weighted 4th Multiplier Reel up to x15 • Extra Bet Mode',
    accent: '#10b981',
    accent2: '#f5b942',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(16,185,129,0.28), transparent 55%), #071110',
    multipliers: [
      { v: 1, w: 52 }, { v: 2, w: 24 }, { v: 3, w: 13 }, { v: 5, w: 7 }, { v: 10, w: 3 }, { v: 15, w: 1 }
    ],
    extraBetMultipliers: [
      { v: 2, w: 55 }, { v: 3, w: 24.2 }, { v: 5, w: 13 }, { v: 10, w: 6 }, { v: 15, w: 1.8 }
    ],
    symbols: [
      { id: 'W',  label: 'GARUDA', icon: 'fa-crown',   color: '#fde047', bg: 'linear-gradient(145deg,#b45309,#451a03)', wild: true, weight: 4,  pay3: 7.7 },
      { id: 'S1', label: 'RUBY',   icon: 'fa-gem',     color: '#fb7185', bg: 'linear-gradient(145deg,#881337,#3b0718)', weight: 8,  pay3: 5.6 },
      { id: 'S2', label: 'SAPPH',  icon: 'fa-diamond', color: '#38bdf8', bg: 'linear-gradient(145deg,#0c4a6e,#082f49)', weight: 11, pay3: 3.7 },
      { id: 'S3', label: 'EMER',   icon: 'fa-leaf',    color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 14, pay3: 2.55 },
      { id: 'S4', label: 'A',      icon: 'fa-a',       color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 18, pay3: 1.7 },
      { id: 'S5', label: 'K',      icon: 'fa-k',       color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 21, pay3: 1.12 },
      { id: 'S6', label: 'Q',      icon: 'fa-q',       color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 24, pay3: 0.74 }
    ]
  },

  'fortune-tiger': {
    id: 'fortune-tiger',
    title: 'Fortune Tiger',
    provider: 'PG SOFT',
    rtp: '96.8%',
    engine: 'reel3x3_respin',
    tagline: '3×3 5-Paylines • Random Fortune Tiger Respin • x10 Full-Board Multiplier',
    accent: '#f59e0b',
    accent2: '#e11d48',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(245,158,11,0.3), transparent 55%), #140a08',
    symbols: [
      { id: 'W',  label: 'TIGER',  icon: 'fa-paw',         color: '#fde047', bg: 'linear-gradient(145deg,#d97706,#78350f)', wild: true, weight: 5,  pay3: 11.4 },
      { id: 'S1', label: 'INGOT',  icon: 'fa-coins',       color: '#facc15', bg: 'linear-gradient(145deg,#a16207,#422006)', weight: 9,  pay3: 7.7 },
      { id: 'S2', label: 'JADE',   icon: 'fa-ring',        color: '#34d399', bg: 'linear-gradient(145deg,#047857,#064e3b)', weight: 12, pay3: 4.8 },
      { id: 'S3', label: 'BAG',    icon: 'fa-sack-dollar', color: '#fb7185', bg: 'linear-gradient(145deg,#be123c,#4c0519)', weight: 15, pay3: 3.25 },
      { id: 'S4', label: 'PACKET', icon: 'fa-envelope',    color: '#f43f5e', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 18, pay3: 2.2 },
      { id: 'S5', label: 'FIRE',   icon: 'fa-fire',        color: '#fb923c', bg: 'linear-gradient(145deg,#9a3412,#431407)', weight: 20, pay3: 1.55 },
      { id: 'S6', label: 'CITRUS', icon: 'fa-lemon',       color: '#fcd34d', bg: 'linear-gradient(145deg,#854d0e,#422006)', weight: 23, pay3: 1.0 }
    ]
  },

  'golden-empire': {
    id: 'golden-empire',
    title: 'Golden Empire',
    provider: 'JILI',
    rtp: '96.8%',
    engine: 'cascade_ways',
    tagline: '5×4 1,024 Ways • Golden Frame → Wilds • Aztec Cascade Multipliers',
    accent: '#f5b942',
    accent2: '#10b981',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(245,185,66,0.28), transparent 55%), #110e07',
    multRail: [1, 2, 3, 5, 10],
    symbols: [
      { id: 'S1',  label: 'MASK',   icon: 'fa-landmark',   color: '#fde047', bg: 'linear-gradient(145deg,#b45309,#451a03)', weight: 6,  pay: { 3: 0.75, 4: 2.10, 5: 5.00 } },
      { id: 'S2',  label: 'EAGLE',  icon: 'fa-feather',    color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 7,  pay: { 3: 0.60, 4: 1.60, 5: 3.80 } },
      { id: 'S3',  label: 'JAGUAR', icon: 'fa-shield-cat', color: '#fb7185', bg: 'linear-gradient(145deg,#881337,#3b0718)', weight: 8,  pay: { 3: 0.47, 4: 1.25, 5: 2.95 } },
      { id: 'S4',  label: 'SUN',    icon: 'fa-sun',        color: '#fbbf24', bg: 'linear-gradient(145deg,#92400e,#451a03)', weight: 9,  pay: { 3: 0.37, 4: 1.00, 5: 2.35 } },
      { id: 'S5',  label: 'IDOL',   icon: 'fa-gem',        color: '#38bdf8', bg: 'linear-gradient(145deg,#075985,#0c4a6e)', weight: 11, pay: { 3: 0.28, 4: 0.75, 5: 1.68 } },
      { id: 'S6',  label: 'TOTEM',  icon: 'fa-scroll',     color: '#c084fc', bg: 'linear-gradient(145deg,#6b21a8,#3b0764)', weight: 12, pay: { 3: 0.23, 4: 0.60, 5: 1.35 } },
      { id: 'S7',  label: 'A',      icon: 'fa-a',          color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 13, pay: { 3: 0.18, 4: 0.47, 5: 1.00 } },
      { id: 'S8',  label: 'K',      icon: 'fa-k',          color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 14, pay: { 3: 0.15, 4: 0.37, 5: 0.84 } },
      { id: 'S9',  label: 'Q',      icon: 'fa-q',          color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 15, pay: { 3: 0.125,4: 0.30, 5: 0.67 } },
      { id: 'S10', label: 'J',      icon: 'fa-j',          color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 15, pay: { 3: 0.11, 4: 0.25, 5: 0.59 } },
      { id: 'S11', label: '10',     icon: 'fa-hashtag',    color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 15, pay: { 3: 0.10, 4: 0.23, 5: 0.54 } }
    ]
  },

  'boxing-king': {
    id: 'boxing-king',
    title: 'Boxing King',
    provider: 'JILI',
    rtp: '96.7%',
    engine: 'cascade_ways',
    tagline: '5×4 Knockout Cascades • Combo Multiplier up to x8 • Championship Wilds',
    accent: '#e11d48',
    accent2: '#f5b942',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(225,29,72,0.28), transparent 55%), #12080d',
    multRail: [1, 2, 3, 5, 8],
    symbols: [
      { id: 'S1',  label: 'CHAMP',  icon: 'fa-trophy',    color: '#fde047', bg: 'linear-gradient(145deg,#b45309,#451a03)', weight: 6,  pay: { 3: 0.75, 4: 2.10, 5: 5.00 } },
      { id: 'S2',  label: 'GLOVE',  icon: 'fa-hand-fist', color: '#fb7185', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 7,  pay: { 3: 0.60, 4: 1.60, 5: 3.80 } },
      { id: 'S3',  label: 'RING',   icon: 'fa-bell',      color: '#38bdf8', bg: 'linear-gradient(145deg,#075985,#0c4a6e)', weight: 8,  pay: { 3: 0.47, 4: 1.25, 5: 2.95 } },
      { id: 'S4',  label: 'BELT',   icon: 'fa-medal',     color: '#fbbf24', bg: 'linear-gradient(145deg,#92400e,#451a03)', weight: 9,  pay: { 3: 0.37, 4: 1.00, 5: 2.35 } },
      { id: 'S5',  label: 'KO',     icon: 'fa-bolt',      color: '#f97316', bg: 'linear-gradient(145deg,#9a3412,#431407)', weight: 11, pay: { 3: 0.28, 4: 0.75, 5: 1.68 } },
      { id: 'S6',  label: 'GUARD',  icon: 'fa-shield',    color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 12, pay: { 3: 0.23, 4: 0.60, 5: 1.35 } },
      { id: 'S7',  label: 'A',      icon: 'fa-a',         color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 13, pay: { 3: 0.18, 4: 0.47, 5: 1.00 } },
      { id: 'S8',  label: 'K',      icon: 'fa-k',         color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 14, pay: { 3: 0.15, 4: 0.37, 5: 0.84 } },
      { id: 'S9',  label: 'Q',      icon: 'fa-q',         color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 15, pay: { 3: 0.125,4: 0.30, 5: 0.67 } },
      { id: 'S10', label: 'J',      icon: 'fa-j',         color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 15, pay: { 3: 0.11, 4: 0.25, 5: 0.59 } },
      { id: 'S11', label: '10',     icon: 'fa-hashtag',   color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 15, pay: { 3: 0.10, 4: 0.23, 5: 0.54 } }
    ]
  },

  'wild-bandito': {
    id: 'wild-bandito',
    title: 'Wild Bandito',
    provider: 'PG SOFT',
    rtp: '96.7%',
    engine: 'cascade_ways',
    tagline: '5×4 1,024 Ways • Gold Frame → Wilds • Rising Multiplier Every Cascade',
    accent: '#a855f7',
    accent2: '#f5b942',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(168,85,247,0.28), transparent 55%), #0f0a18',
    multRail: [1, 2, 3, 4, 5, 10],
    symbols: [
      { id: 'S1',  label: 'SKULL',  icon: 'fa-skull',      color: '#fde047', bg: 'linear-gradient(145deg,#6b21a8,#3b0764)', weight: 6,  pay: { 3: 0.75, 4: 2.10, 5: 5.00 } },
      { id: 'S2',  label: 'GUITAR', icon: 'fa-guitar',     color: '#fb7185', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 7,  pay: { 3: 0.60, 4: 1.60, 5: 3.80 } },
      { id: 'S3',  label: 'HAT',    icon: 'fa-hat-cowboy', color: '#f59e0b', bg: 'linear-gradient(145deg,#92400e,#451a03)', weight: 8,  pay: { 3: 0.47, 4: 1.25, 5: 2.95 } },
      { id: 'S4',  label: 'MARACA', icon: 'fa-music',      color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 9,  pay: { 3: 0.37, 4: 1.00, 5: 2.35 } },
      { id: 'S5',  label: 'CHILI',  icon: 'fa-pepper-hot', color: '#ef4444', bg: 'linear-gradient(145deg,#991b1b,#450a0a)', weight: 11, pay: { 3: 0.28, 4: 0.75, 5: 1.68 } },
      { id: 'S6',  label: 'ROSE',   icon: 'fa-fan',        color: '#f472b6', bg: 'linear-gradient(145deg,#9d174d,#500724)', weight: 12, pay: { 3: 0.23, 4: 0.60, 5: 1.35 } },
      { id: 'S7',  label: 'A',      icon: 'fa-a',          color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 13, pay: { 3: 0.18, 4: 0.47, 5: 1.00 } },
      { id: 'S8',  label: 'K',      icon: 'fa-k',          color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 14, pay: { 3: 0.15, 4: 0.37, 5: 0.84 } },
      { id: 'S9',  label: 'Q',      icon: 'fa-q',          color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 15, pay: { 3: 0.125,4: 0.30, 5: 0.67 } },
      { id: 'S10', label: 'J',      icon: 'fa-j',          color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 15, pay: { 3: 0.11, 4: 0.25, 5: 0.59 } },
      { id: 'S11', label: '10',     icon: 'fa-hashtag',    color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 15, pay: { 3: 0.10, 4: 0.23, 5: 0.54 } }
    ]
  },

  'bao-zhu-zhao-fu': {
    id: 'bao-zhu-zhao-fu',
    title: 'Bao Zhu Zhao Fu',
    provider: 'ARISTOCRAT',
    rtp: '96.4%',
    engine: 'progressive_holdspin',
    tagline: '5×3 243 Ways • Hold & Spin Cash Orbs • Bet-Scaled 4-Tier Jackpots',
    accent: '#e11d48',
    accent2: '#f5b942',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(225,29,72,0.32), transparent 55%), #14080b',
    orbLabel: 'FIRECRACKER',
    orbIcon: 'fa-fire-flame-curved',
    jackpotMults: { grand: 800, major: 120, minor: 35, mini: 12 },
    symbols: [
      { id: 'W',  label: 'DRAGON', icon: 'fa-dragon',  color: '#fde047', bg: 'linear-gradient(145deg,#b91c1c,#450a0a)', wild: true, weight: 3,  pay: { 3: 1.75, 4: 5.00, 5: 13.0 } },
      { id: 'S1', label: 'KOI',    icon: 'fa-fish',    color: '#fb923c', bg: 'linear-gradient(145deg,#9a3412,#431407)', weight: 8,  pay: { 3: 1.08, 4: 3.05, 5: 8.00 } },
      { id: 'S2', label: 'DRUM',   icon: 'fa-drum',    color: '#fb7185', bg: 'linear-gradient(145deg,#881337,#4c0519)', weight: 10, pay: { 3: 0.87, 4: 2.18, 5: 5.20 } },
      { id: 'S3', label: 'FAN',    icon: 'fa-fan',     color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 12, pay: { 3: 0.65, 4: 1.60, 5: 3.90 } },
      { id: 'S4', label: 'INGOT',  icon: 'fa-coins',   color: '#fbbf24', bg: 'linear-gradient(145deg,#92400e,#451a03)', weight: 14, pay: { 3: 0.44, 4: 1.08, 5: 2.60 } },
      { id: 'S5', label: 'A',      icon: 'fa-a',       color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 15, pay: { 3: 0.35, 4: 0.87, 5: 1.95 } },
      { id: 'S6', label: 'K',      icon: 'fa-k',       color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 16, pay: { 3: 0.29, 4: 0.70, 5: 1.52 } },
      { id: 'S7', label: 'Q',      icon: 'fa-q',       color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 17, pay: { 3: 0.23, 4: 0.52, 5: 1.23 } },
      { id: 'S8', label: 'J',      icon: 'fa-j',       color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 17, pay: { 3: 0.23, 4: 0.52, 5: 1.23 } }
    ]
  },

  'jjbx-gold': {
    id: 'jjbx-gold',
    title: 'JJBX Gold',
    provider: 'LIGHT & WONDER',
    rtp: '96.1%',
    engine: 'progressive_holdspin',
    tagline: '5×3 243 Ways • Gold Pot Hold & Spin • 4-Tier Progressive Jackpots',
    accent: '#f5b942',
    accent2: '#eab308',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(245,185,66,0.3), transparent 55%), #130f07',
    orbLabel: 'GOLD POT',
    orbIcon: 'fa-coins',
    jackpotMults: { grand: 800, major: 120, minor: 35, mini: 12 },
    symbols: [
      { id: 'W',  label: 'FU WILD', icon: 'fa-crown',    color: '#fde047', bg: 'linear-gradient(145deg,#ca8a04,#713f12)', wild: true, weight: 3,  pay: { 3: 1.75, 4: 5.00, 5: 13.0 } },
      { id: 'S1', label: 'PHOENIX', icon: 'fa-dove',     color: '#fbbf24', bg: 'linear-gradient(145deg,#b45309,#451a03)', weight: 8,  pay: { 3: 1.08, 4: 3.05, 5: 8.00 } },
      { id: 'S2', label: 'SHIP',    icon: 'fa-sailboat', color: '#38bdf8', bg: 'linear-gradient(145deg,#075985,#0c4a6e)', weight: 10, pay: { 3: 0.87, 4: 2.18, 5: 5.20 } },
      { id: 'S3', label: 'TURTLE',  icon: 'fa-gem',      color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 12, pay: { 3: 0.65, 4: 1.60, 5: 3.90 } },
      { id: 'S4', label: 'COIN',    icon: 'fa-circle-dollar-to-slot', color: '#facc15', bg: 'linear-gradient(145deg,#854d0e,#422006)', weight: 14, pay: { 3: 0.44, 4: 1.08, 5: 2.60 } },
      { id: 'S5', label: 'A',       icon: 'fa-a',        color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 15, pay: { 3: 0.35, 4: 0.87, 5: 1.95 } },
      { id: 'S6', label: 'K',       icon: 'fa-k',        color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 16, pay: { 3: 0.29, 4: 0.70, 5: 1.52 } },
      { id: 'S7', label: 'Q',       icon: 'fa-q',        color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 17, pay: { 3: 0.23, 4: 0.52, 5: 1.23 } },
      { id: 'S8', label: 'J',       icon: 'fa-j',        color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 17, pay: { 3: 0.23, 4: 0.52, 5: 1.23 } }
    ]
  },

  'rising-rockets': {
    id: 'rising-rockets',
    title: 'Rising Rockets',
    provider: 'ROYAL SLOTS',
    rtp: '96.5%',
    engine: 'progressive_holdspin',
    tagline: '5×3 Progressive • Rocket Cash Orbs • Hold & Spin Multiplier Burst',
    accent: '#38bdf8',
    accent2: '#f5b942',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(56,189,248,0.26), transparent 55%), #090d1a',
    orbLabel: 'ROCKET',
    orbIcon: 'fa-rocket',
    jackpotMults: { grand: 800, major: 120, minor: 35, mini: 12 },
    symbols: [
      { id: 'W',  label: 'STAR WILD', icon: 'fa-star',          color: '#fde047', bg: 'linear-gradient(145deg,#2563eb,#1e1b4b)', wild: true, weight: 3,  pay: { 3: 1.75, 4: 5.00, 5: 13.0 } },
      { id: 'S1', label: 'BLAST',     icon: 'fa-burst',         color: '#fb7185', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 8,  pay: { 3: 1.08, 4: 3.05, 5: 8.00 } },
      { id: 'S2', label: 'COMET',     icon: 'fa-meteor',        color: '#38bdf8', bg: 'linear-gradient(145deg,#0284c7,#0c4a6e)', weight: 10, pay: { 3: 0.87, 4: 2.18, 5: 5.20 } },
      { id: 'S3', label: 'SPARK',     icon: 'fa-wand-sparkles', color: '#c084fc', bg: 'linear-gradient(145deg,#6b21a8,#3b0764)', weight: 12, pay: { 3: 0.65, 4: 1.60, 5: 3.90 } },
      { id: 'S4', label: 'ORBIT',     icon: 'fa-atom',          color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 14, pay: { 3: 0.44, 4: 1.08, 5: 2.60 } },
      { id: 'S5', label: 'A',         icon: 'fa-a',             color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 15, pay: { 3: 0.35, 4: 0.87, 5: 1.95 } },
      { id: 'S6', label: 'K',         icon: 'fa-k',             color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 16, pay: { 3: 0.29, 4: 0.70, 5: 1.52 } },
      { id: 'S7', label: 'Q',         icon: 'fa-q',             color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 17, pay: { 3: 0.23, 4: 0.52, 5: 1.23 } },
      { id: 'S8', label: 'J',         icon: 'fa-j',             color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 17, pay: { 3: 0.23, 4: 0.52, 5: 1.23 } }
    ]
  },

  'lion-link': {
    id: 'lion-link',
    title: 'Lion Link',
    provider: 'ARISTOCRAT',
    rtp: '96.3%',
    engine: 'progressive_holdspin',
    tagline: '5×3 Linked Progressive • Golden Lion Orbs • Hold & Spin Jackpots',
    accent: '#f59e0b',
    accent2: '#ef4444',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(239,68,68,0.28), transparent 55%), #140b09',
    orbLabel: 'LION ORB',
    orbIcon: 'fa-crown',
    jackpotMults: { grand: 800, major: 120, minor: 35, mini: 12 },
    symbols: [
      { id: 'W',  label: 'LION WILD', icon: 'fa-crown',      color: '#fde047', bg: 'linear-gradient(145deg,#b45309,#451a03)', wild: true, weight: 3,  pay: { 3: 1.75, 4: 5.00, 5: 13.0 } },
      { id: 'S1', label: 'CHALICE',   icon: 'fa-wine-glass', color: '#fbbf24', bg: 'linear-gradient(145deg,#92400e,#451a03)', weight: 8,  pay: { 3: 1.08, 4: 3.05, 5: 8.00 } },
      { id: 'S2', label: 'LANTERN',   icon: 'fa-fire',       color: '#fb7185', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 10, pay: { 3: 0.87, 4: 2.18, 5: 5.20 } },
      { id: 'S3', label: 'LOTUS',     icon: 'fa-spa',        color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 12, pay: { 3: 0.65, 4: 1.60, 5: 3.90 } },
      { id: 'S4', label: 'SCROLL',    icon: 'fa-scroll',     color: '#f59e0b', bg: 'linear-gradient(145deg,#78350f,#451a03)', weight: 14, pay: { 3: 0.44, 4: 1.08, 5: 2.60 } },
      { id: 'S5', label: 'A',         icon: 'fa-a',          color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 15, pay: { 3: 0.35, 4: 0.87, 5: 1.95 } },
      { id: 'S6', label: 'K',         icon: 'fa-k',          color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 16, pay: { 3: 0.29, 4: 0.70, 5: 1.52 } },
      { id: 'S7', label: 'Q',         icon: 'fa-q',          color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 17, pay: { 3: 0.23, 4: 0.52, 5: 1.23 } },
      { id: 'S8', label: 'J',         icon: 'fa-j',          color: '#94a3b8', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 17, pay: { 3: 0.23, 4: 0.52, 5: 1.23 } }
    ]
  }
};
