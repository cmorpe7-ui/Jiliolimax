/**
 * ROYALPLUS PH — Configuration Catalog for 9 Slot & Progressive Machines
 * Engines: 'reel3x3_mult' | 'reel3x3_respin' | 'cascade_ways' | 'progressive_holdspin'
 */
window.SLOT_CONFIGS = {
  'fortune-gems': {
    id: 'fortune-gems',
    title: 'Fortune Gems',
    provider: 'JILI',
    rtp: '97.0%',
    engine: 'reel3x3_mult',
    tagline: '3×3 5-Paylines • 4th Multiplier Reel up to x15 • Extra Bet Mode',
    accent: '#10b981',
    accent2: '#f5b942',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(16,185,129,0.28), transparent 55%), #071110',
    multipliers: [1, 2, 3, 5, 10, 15],
    extraBetMultipliers: [2, 3, 5, 10, 15],
    symbols: [
      { id: 'W',  label: 'GARUDA', icon: 'fa-crown',   color: '#fde047', bg: 'linear-gradient(145deg,#b45309,#451a03)', wild: true, weight: 6,  pay3: 5.0 },
      { id: 'S1', label: 'RUBY',   icon: 'fa-gem',     color: '#fb7185', bg: 'linear-gradient(145deg,#881337,#3b0718)', weight: 10, pay3: 4.0 },
      { id: 'S2', label: 'SAPPH',  icon: 'fa-diamond', color: '#38bdf8', bg: 'linear-gradient(145deg,#0c4a6e,#082f49)', weight: 12, pay3: 3.0 },
      { id: 'S3', label: 'EMER',   icon: 'fa-leaf',    color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 15, pay3: 2.0 },
      { id: 'S4', label: 'A',      icon: 'fa-a',       color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 18, pay3: 1.2 },
      { id: 'S5', label: 'K',      icon: 'fa-k',       color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 20, pay3: 0.8 },
      { id: 'S6', label: 'Q',      icon: 'fa-q',       color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 22, pay3: 0.5 }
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
      { id: 'W',  label: 'TIGER',  icon: 'fa-paw',       color: '#fde047', bg: 'linear-gradient(145deg,#d97706,#78350f)', wild: true, weight: 7,  pay3: 8.0 },
      { id: 'S1', label: 'INGOT',  icon: 'fa-coins',     color: '#facc15', bg: 'linear-gradient(145deg,#a16207,#422006)', weight: 10, pay3: 5.0 },
      { id: 'S2', label: 'JADE',   icon: 'fa-ring',      color: '#34d399', bg: 'linear-gradient(145deg,#047857,#064e3b)', weight: 12, pay3: 3.0 },
      { id: 'S3', label: 'BAG',    icon: 'fa-sack-dollar', color: '#fb7185', bg: 'linear-gradient(145deg,#be123c,#4c0519)', weight: 15, pay3: 2.0 },
      { id: 'S4', label: 'PACKET', icon: 'fa-envelope',  color: '#f43f5e', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 18, pay3: 1.2 },
      { id: 'S5', label: 'FIRE',   icon: 'fa-fire',      color: '#fb923c', bg: 'linear-gradient(145deg,#9a3412,#431407)', weight: 20, pay3: 0.8 },
      { id: 'S6', label: 'CITRUS', icon: 'fa-lemon',     color: '#fcd34d', bg: 'linear-gradient(145deg,#854d0e,#422006)', weight: 22, pay3: 0.6 }
    ]
  },

  'golden-empire': {
    id: 'golden-empire',
    title: 'Golden Empire',
    provider: 'JILI',
    rtp: '96.8%',
    engine: 'cascade_ways',
    tagline: '5×4 1,024 Ways • Golden Frame → Wilds • Aztec Free Spins',
    accent: '#f5b942',
    accent2: '#10b981',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(245,185,66,0.28), transparent 55%), #110e07',
    multRail: [1, 2, 3, 5, 10],
    symbols: [
      { id: 'S1', label: 'MASK',   icon: 'fa-landmark', color: '#fde047', bg: 'linear-gradient(145deg,#b45309,#451a03)', weight: 8,  pay: { 3: 0.6, 4: 1.8, 5: 4.0 } },
      { id: 'S2', label: 'EAGLE',  icon: 'fa-feather',  color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 10, pay: { 3: 0.5, 4: 1.4, 5: 3.0 } },
      { id: 'S3', label: 'JAGUAR', icon: 'fa-shield-cat', color: '#fb7185', bg: 'linear-gradient(145deg,#881337,#3b0718)', weight: 12, pay: { 3: 0.4, 4: 1.1, 5: 2.2 } },
      { id: 'S4', label: 'SUN',    icon: 'fa-sun',      color: '#fbbf24', bg: 'linear-gradient(145deg,#92400e,#451a03)', weight: 14, pay: { 3: 0.3, 4: 0.8, 5: 1.6 } },
      { id: 'S5', label: 'A',      icon: 'fa-a',        color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 17, pay: { 3: 0.2, 4: 0.5, 5: 1.0 } },
      { id: 'S6', label: 'K',      icon: 'fa-k',        color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 18, pay: { 3: 0.2, 4: 0.45, 5: 0.9 } },
      { id: 'S7', label: 'Q',      icon: 'fa-q',        color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 20, pay: { 3: 0.15, 4: 0.4, 5: 0.8 } }
    ]
  },

  'boxing-king': {
    id: 'boxing-king',
    title: 'Boxing King',
    provider: 'JILI',
    rtp: '96.7%',
    engine: 'cascade_ways',
    tagline: '5×4 Knockout Cascades • Combo Multiplier up to x8 • Championship Free Spins',
    accent: '#e11d48',
    accent2: '#f5b942',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(225,29,72,0.28), transparent 55%), #12080d',
    multRail: [1, 2, 3, 5, 8],
    symbols: [
      { id: 'S1', label: 'CHAMP',  icon: 'fa-trophy',    color: '#fde047', bg: 'linear-gradient(145deg,#b45309,#451a03)', weight: 8,  pay: { 3: 0.6, 4: 1.8, 5: 4.0 } },
      { id: 'S2', label: 'GLOVE',  icon: 'fa-hand-fist', color: '#fb7185', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 10, pay: { 3: 0.5, 4: 1.4, 5: 3.0 } },
      { id: 'S3', label: 'RING',   icon: 'fa-bell',      color: '#38bdf8', bg: 'linear-gradient(145deg,#075985,#0c4a6e)', weight: 12, pay: { 3: 0.4, 4: 1.1, 5: 2.2 } },
      { id: 'S4', label: 'SHORTS', icon: 'fa-bolt',      color: '#fbbf24', bg: 'linear-gradient(145deg,#92400e,#451a03)', weight: 14, pay: { 3: 0.3, 4: 0.8, 5: 1.6 } },
      { id: 'S5', label: 'A',      icon: 'fa-a',         color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 17, pay: { 3: 0.2, 4: 0.5, 5: 1.0 } },
      { id: 'S6', label: 'K',      icon: 'fa-k',         color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 18, pay: { 3: 0.2, 4: 0.45, 5: 0.9 } },
      { id: 'S7', label: 'Q',      icon: 'fa-q',         color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 20, pay: { 3: 0.15, 4: 0.4, 5: 0.8 } }
    ]
  },

  'wild-bandito': {
    id: 'wild-bandito',
    title: 'Wild Bandito',
    provider: 'PG SOFT',
    rtp: '96.7%',
    engine: 'cascade_ways',
    tagline: '5×4 1,024 Ways • Gold Frame → Wilds • +1x Multiplier Every Cascade!',
    accent: '#a855f7',
    accent2: '#f5b942',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(168,85,247,0.28), transparent 55%), #0f0a18',
    multRail: [1, 2, 3, 4, 5, 10],
    symbols: [
      { id: 'S1', label: 'SKULL',   icon: 'fa-skull',      color: '#fde047', bg: 'linear-gradient(145deg,#6b21a8,#3b0764)', weight: 8,  pay: { 3: 0.6, 4: 1.8, 5: 4.0 } },
      { id: 'S2', label: 'GUITAR',  icon: 'fa-guitar',     color: '#fb7185', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 10, pay: { 3: 0.5, 4: 1.4, 5: 3.0 } },
      { id: 'S3', label: 'HAT',     icon: 'fa-hat-cowboy', color: '#f59e0b', bg: 'linear-gradient(145deg,#92400e,#451a03)', weight: 12, pay: { 3: 0.4, 4: 1.1, 5: 2.2 } },
      { id: 'S4', label: 'MARACA',  icon: 'fa-music',      color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 14, pay: { 3: 0.3, 4: 0.8, 5: 1.6 } },
      { id: 'S5', label: 'A',       icon: 'fa-a',          color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 17, pay: { 3: 0.2, 4: 0.5, 5: 1.0 } },
      { id: 'S6', label: 'K',       icon: 'fa-k',          color: '#e2e8f0', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 18, pay: { 3: 0.2, 4: 0.45, 5: 0.9 } },
      { id: 'S7', label: 'Q',       icon: 'fa-q',          color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 20, pay: { 3: 0.15, 4: 0.4, 5: 0.8 } }
    ]
  },

  'bao-zhu-zhao-fu': {
    id: 'bao-zhu-zhao-fu',
    title: 'Bao Zhu Zhao Fu',
    provider: 'ARISTOCRAT',
    rtp: '96.4%',
    engine: 'progressive_holdspin',
    tagline: '5×3 Progressive • Firecracker Pots • Hold & Spin Cash-on-Reels Jackpots!',
    accent: '#e11d48',
    accent2: '#f5b942',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(225,29,72,0.32), transparent 55%), #14080b',
    orbLabel: 'FIRECRACKER',
    orbIcon: 'fa-fire-flame-curved',
    jackpots: { grand: 14820450.25, major: 482150.00, minor: 42500.00, mini: 8500.00 },
    symbols: [
      { id: 'W',  label: 'DRAGON', icon: 'fa-dragon',  color: '#fde047', bg: 'linear-gradient(145deg,#b91c1c,#450a0a)', wild: true, weight: 7,  pay: { 3: 1.0, 4: 3.0, 5: 8.0 } },
      { id: 'S1', label: 'KOI',    icon: 'fa-fish',    color: '#fb923c', bg: 'linear-gradient(145deg,#9a3412,#431407)', weight: 11, pay: { 3: 0.7, 4: 2.0, 5: 5.0 } },
      { id: 'S2', label: 'DRUM',   icon: 'fa-drum',    color: '#fb7185', bg: 'linear-gradient(145deg,#881337,#4c0519)', weight: 13, pay: { 3: 0.5, 4: 1.4, 5: 3.5 } },
      { id: 'S3', label: 'FAN',    icon: 'fa-fan',     color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 15, pay: { 3: 0.4, 4: 1.0, 5: 2.5 } },
      { id: 'S4', label: 'A',      icon: 'fa-a',       color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 18, pay: { 3: 0.25, 4: 0.6, 5: 1.4 } },
      { id: 'S5', label: 'K',      icon: 'fa-k',       color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 20, pay: { 3: 0.2, 4: 0.5, 5: 1.0 } }
    ]
  },

  'jjbx-gold': {
    id: 'jjbx-gold',
    title: 'JJBX Gold',
    provider: 'LIGHT & WONDER',
    rtp: '96.1%',
    engine: 'progressive_holdspin',
    tagline: '5×3 243 Ways • Gold Pot Hold & Spin • 4-Tier Linked PHP Jackpots',
    accent: '#f5b942',
    accent2: '#eab308',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(245,185,66,0.3), transparent 55%), #130f07',
    orbLabel: 'GOLD POT',
    orbIcon: 'fa-coins',
    jackpots: { grand: 9412880.50, major: 315000.00, minor: 28000.00, mini: 6000.00 },
    symbols: [
      { id: 'W',  label: 'FU WILD', icon: 'fa-crown',   color: '#fde047', bg: 'linear-gradient(145deg,#ca8a04,#713f12)', wild: true, weight: 7,  pay: { 3: 1.0, 4: 3.0, 5: 8.0 } },
      { id: 'S1', label: 'PHOENIX', icon: 'fa-dove',    color: '#fbbf24', bg: 'linear-gradient(145deg,#b45309,#451a03)', weight: 11, pay: { 3: 0.7, 4: 2.0, 5: 5.0 } },
      { id: 'S2', label: 'SHIP',    icon: 'fa-sailboat',color: '#38bdf8', bg: 'linear-gradient(145deg,#075985,#0c4a6e)', weight: 13, pay: { 3: 0.5, 4: 1.4, 5: 3.5 } },
      { id: 'S3', label: 'TURTLE',  icon: 'fa-gem',     color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 15, pay: { 3: 0.4, 4: 1.0, 5: 2.5 } },
      { id: 'S4', label: 'A',       icon: 'fa-a',       color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 18, pay: { 3: 0.25, 4: 0.6, 5: 1.4 } },
      { id: 'S5', label: 'K',       icon: 'fa-k',       color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 20, pay: { 3: 0.2, 4: 0.5, 5: 1.0 } }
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
    jackpots: { grand: 5230190.10, major: 195000.00, minor: 18500.00, mini: 4500.00 },
    symbols: [
      { id: 'W',  label: 'STAR WILD', icon: 'fa-star',    color: '#fde047', bg: 'linear-gradient(145deg,#2563eb,#1e1b4b)', wild: true, weight: 7,  pay: { 3: 1.0, 4: 3.0, 5: 8.0 } },
      { id: 'S1', label: 'BLAST',     icon: 'fa-burst',   color: '#fb7185', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 11, pay: { 3: 0.7, 4: 2.0, 5: 5.0 } },
      { id: 'S2', label: 'COMET',     icon: 'fa-meteor',  color: '#38bdf8', bg: 'linear-gradient(145deg,#0284c7,#0c4a6e)', weight: 13, pay: { 3: 0.5, 4: 1.4, 5: 3.5 } },
      { id: 'S3', label: 'SPARK',     icon: 'fa-wand-sparkles', color: '#c084fc', bg: 'linear-gradient(145deg,#6b21a8,#3b0764)', weight: 15, pay: { 3: 0.4, 4: 1.0, 5: 2.5 } },
      { id: 'S4', label: 'A',         icon: 'fa-a',       color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 18, pay: { 3: 0.25, 4: 0.6, 5: 1.4 } },
      { id: 'S5', label: 'K',         icon: 'fa-k',       color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 20, pay: { 3: 0.2, 4: 0.5, 5: 1.0 } }
    ]
  },

  'lion-link': {
    id: 'lion-link',
    title: 'Lion Link',
    provider: 'ARISTOCRAT',
    rtp: '96.3%',
    engine: 'progressive_holdspin',
    tagline: '5×3 Linked Progressive • Golden Lion Orbs • Hold & Spin Link Jackpots',
    accent: '#f59e0b',
    accent2: '#ef4444',
    bgGrad: 'radial-gradient(circle at 50% 0%, rgba(239,68,68,0.28), transparent 55%), #140b09',
    orbLabel: 'LION ORB',
    orbIcon: 'fa-crown',
    jackpots: { grand: 11205410.80, major: 380000.00, minor: 34000.00, mini: 7500.00 },
    symbols: [
      { id: 'W',  label: 'LION WILD', icon: 'fa-crown',     color: '#fde047', bg: 'linear-gradient(145deg,#b45309,#451a03)', wild: true, weight: 7,  pay: { 3: 1.0, 4: 3.0, 5: 8.0 } },
      { id: 'S1', label: 'CHALICE',   icon: 'fa-wine-glass',color: '#fbbf24', bg: 'linear-gradient(145deg,#92400e,#451a03)', weight: 11, pay: { 3: 0.7, 4: 2.0, 5: 5.0 } },
      { id: 'S2', label: 'LANTERN',   icon: 'fa-fire',      color: '#fb7185', bg: 'linear-gradient(145deg,#9f1239,#4c0519)', weight: 13, pay: { 3: 0.5, 4: 1.4, 5: 3.5 } },
      { id: 'S3', label: 'LOTUS',     icon: 'fa-spa',       color: '#34d399', bg: 'linear-gradient(145deg,#065f46,#022c22)', weight: 15, pay: { 3: 0.4, 4: 1.0, 5: 2.5 } },
      { id: 'S4', label: 'A',         icon: 'fa-a',         color: '#f8fafc', bg: 'linear-gradient(145deg,#334155,#0f172a)', weight: 18, pay: { 3: 0.25, 4: 0.6, 5: 1.4 } },
      { id: 'S5', label: 'K',         icon: 'fa-k',         color: '#cbd5e1', bg: 'linear-gradient(145deg,#1e293b,#0f172a)', weight: 20, pay: { 3: 0.2, 4: 0.5, 5: 1.0 } }
    ]
  }
};
