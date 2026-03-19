export const WIDTH  = 272
export const HEIGHT = 480

export const PLAYER_SPEED      = 180
export const FIRE_RATE         = 220   // ms between player shots
export const BULLET_SPEED      = 420
export const ENEMY_BULLET_SPEED = 150

export const LIVES         = 3
export const INVINCIBLE_MS = 2200

export const SCORE_SMALL      = 100
export const SCORE_MEDIUM     = 300
export const SCORE_ALIEN      = 150
export const SCORE_ENEMY03    = 400

export const POWERUP_DROP_CHANCE = 0.22
export const POWERUP_DURATION_MS = 8000
export const SCORE_MULTIPLIER    = 2

// 'spread' | 'shield' | 'speed' | 'multiplier'
export const POWERUP_TYPES = ['spread', 'shield', 'speed', 'multiplier']

// ── Wave definitions ──────────────────────────────────────────────────────────
// M2 waves: 3 richer waves using alien + enemy03 types
// patterns: 'v-top' | 'row-top' | 'pair-sides' | 'row-sides'
export const WAVES = [
  {
    label: 'WAVE 1',
    formations: [
      { type: 'small',  count: 5, pattern: 'v-top',      delayMs: 0     },
      { type: 'alien',  count: 4, pattern: 'row-top',    delayMs: 4200  },
      { type: 'small',  count: 3, pattern: 'row-sides',  delayMs: 8500  },
    ]
  },
  {
    label: 'WAVE 2',
    formations: [
      { type: 'enemy03', count: 3, pattern: 'row-top',    delayMs: 0     },
      { type: 'medium',  count: 2, pattern: 'pair-sides', delayMs: 3200  },
      { type: 'alien',   count: 4, pattern: 'v-top',      delayMs: 7000  },
      { type: 'small',   count: 3, pattern: 'row-sides',  delayMs: 11000 },
    ]
  },
  {
    label: 'WAVE 3',
    formations: [
      { type: 'medium',  count: 3, pattern: 'row-top',    delayMs: 0     },
      { type: 'alien',   count: 4, pattern: 'row-sides',  delayMs: 3000  },
      { type: 'enemy03', count: 2, pattern: 'pair-sides', delayMs: 6500  },
      { type: 'small',   count: 4, pattern: 'v-top',      delayMs: 10000 },
      { type: 'medium',  count: 2, pattern: 'pair-sides', delayMs: 13500 },
    ]
  }
]

// ── Boss / mini-boss ──────────────────────────────────────────────────────────
export const BOSS_HP      = 60
export const CANNON_HP    = 12
export const MINI_BOSS_HP = 22

// ── Ship selection ────────────────────────────────────────────────────────────
// Each entry: { key, animKey, thrustKey, thrustAnimKey, scale, thrustOffY, name }
export const SHIP_CONFIGS = [
  { key: 'spaceship-unit', animKey: 'ship-fly',
    thrustKey: 'thrust',    thrustAnimKey: 'thrust-anim',
    scale: 0.44, thrustOffY: 28, bodyW: 54, bodyH: 38, bodyOffX: 26, bodyOffY: 20,
    name: 'GUNSHIP' },
  { key: 'ship-red',  animKey: 'ship-red-fly',
    thrustKey: 'thrust',    thrustAnimKey: 'thrust-anim',
    scale: 0.9,  thrustOffY: 26, bodyW: 38, bodyH: 38, bodyOffX: 5, bodyOffY: 5,
    name: 'RED FALCON' },
  { key: 'ship-yellow', animKey: 'ship-yellow-fly',
    thrustKey: 'thrust',    thrustAnimKey: 'thrust-anim',
    scale: 0.9,  thrustOffY: 26, bodyW: 38, bodyH: 38, bodyOffX: 5, bodyOffY: 5,
    name: 'GOLD WING' }
]

// Asset path helper – encodes spaces for browser URLs
export const A = (path) => '/Assets/' + path.replace(/ /g, '%20')
