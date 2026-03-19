import Phaser from 'phaser'
import { WIDTH, HEIGHT } from '../constants.js'

const FONT = '"Press Start 2P", monospace'
const MAX_SCORES = 5
const NAME_LENGTH = 3

export default class GameOverScene extends Phaser.Scene {
  constructor () { super('GameOverScene') }

  init (data) {
    this.finalScore = data.score  || 0
    this.finalWave  = data.wave   || 1
    this.reason     = data.reason || 'over'
  }

  create () {
    // Background overlay
    this.add.rectangle(0, 0, WIDTH, HEIGHT, 0x000011, 0.92).setOrigin(0, 0)

    // Parallax still in background
    this.bgBack  = this.add.tileSprite(0, 0, WIDTH, HEIGHT, 'bg-back').setOrigin(0, 0).setAlpha(0.3)
    this.bgStars = this.add.tileSprite(0, 0, WIDTH, HEIGHT, 'bg-stars').setOrigin(0, 0).setAlpha(0.2)

    const isOver = this.reason === 'over'

    // ── Title ─────────────────────────────────────────────────────────────
    const titleColor = isOver ? '#ff4444' : '#ffff00'
    const titleText  = isOver ? 'GAME OVER' : 'STAGE CLEAR!'
    this.add.text(WIDTH / 2, 48, titleText, {
      fontFamily: FONT, fontSize: '14px', color: titleColor,
      stroke: '#330000', strokeThickness: 4
    }).setOrigin(0.5)

    // ── Score ─────────────────────────────────────────────────────────────
    this.add.text(WIDTH / 2, 90, 'FINAL SCORE', {
      fontFamily: FONT, fontSize: '7px', color: '#aaaaaa'
    }).setOrigin(0.5)
    this.add.text(WIDTH / 2, 106, String(this.finalScore).padStart(6, '0'), {
      fontFamily: FONT, fontSize: '16px', color: '#00ffcc',
      stroke: '#004433', strokeThickness: 3
    }).setOrigin(0.5)

    this.add.text(WIDTH / 2, 130, `REACHED WAVE ${this.finalWave}`, {
      fontFamily: FONT, fontSize: '7px', color: '#888888'
    }).setOrigin(0.5)

    // ── Name entry if top 5 ───────────────────────────────────────────────
    const scores      = this._loadScores()
    const qualifies   = scores.length < MAX_SCORES || this.finalScore > scores[scores.length - 1]?.score

    if (qualifies && this.finalScore > 0) {
      this._showNameEntry(scores)
    } else {
      this._showLeaderboard(scores)
      this._showRestartPrompt()
    }
  }

  _showNameEntry (scores) {
    this.add.text(WIDTH / 2, 158, 'TOP SCORE!', {
      fontFamily: FONT, fontSize: '9px', color: '#ffdd00',
      stroke: '#664400', strokeThickness: 3
    }).setOrigin(0.5)

    this.add.text(WIDTH / 2, 178, 'ENTER NAME:', {
      fontFamily: FONT, fontSize: '7px', color: '#ffffff'
    }).setOrigin(0.5)

    // 3-letter name slots
    this.nameChars  = ['A', 'A', 'A']
    this.nameCursor = 0

    this.nameTexts = this.nameChars.map((ch, i) => {
      return this.add.text(
        WIDTH / 2 - 16 + i * 16, 198, ch, {
          fontFamily: FONT, fontSize: '14px',
          color: i === 0 ? '#ffff00' : '#888888'
        }
      ).setOrigin(0.5)
    })

    this.add.text(WIDTH / 2, 218, '↑↓ CHANGE  → NEXT  ENTER OK', {
      fontFamily: FONT, fontSize: '5px', color: '#666666'
    }).setOrigin(0.5)

    // Cursor blink on active letter
    this.cursorBar = this.add.rectangle(
      WIDTH / 2 - 16, 212, 10, 2, 0xffff00
    )
    this.tweens.add({
      targets: this.cursorBar,
      alpha: 0, duration: 350, yoyo: true, repeat: -1
    })

    this._setupNameInput(scores)
  }

  _setupNameInput (scores) {
    const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

    const moveChar = (delta) => {
      const cur = LETTERS.indexOf(this.nameChars[this.nameCursor])
      const next = (cur + delta + 26) % 26
      this.nameChars[this.nameCursor] = LETTERS[next]
      this.nameTexts[this.nameCursor].setText(LETTERS[next])
    }

    const advance = () => {
      this.nameTexts[this.nameCursor].setColor('#888888')
      this.nameCursor++
      if (this.nameCursor >= NAME_LENGTH) {
        // Done
        this._saveScore(this.nameChars.join(''), scores)
        this.input.keyboard.removeAllListeners()
        const updated = this._loadScores()
        this._clearBottom()
        this._showLeaderboard(updated)
        this._showRestartPrompt()
      } else {
        this.nameTexts[this.nameCursor].setColor('#ffff00')
        this.cursorBar.x = WIDTH / 2 - 16 + this.nameCursor * 16
      }
    }

    this.input.keyboard.on('keydown', (evt) => {
      if (this.nameCursor >= NAME_LENGTH) return
      if (evt.keyCode === Phaser.Input.Keyboard.KeyCodes.UP   || evt.key === 'ArrowUp')   moveChar(1)
      if (evt.keyCode === Phaser.Input.Keyboard.KeyCodes.DOWN || evt.key === 'ArrowDown')  moveChar(-1)
      if (evt.keyCode === Phaser.Input.Keyboard.KeyCodes.RIGHT ||
          evt.keyCode === Phaser.Input.Keyboard.KeyCodes.ENTER ||
          evt.keyCode === Phaser.Input.Keyboard.KeyCodes.SPACE) advance()
    })
  }

  _showLeaderboard (scores) {
    const startY = 158
    this.add.text(WIDTH / 2, startY, '─ BEST SCORES ─', {
      fontFamily: FONT, fontSize: '6px', color: '#ff4488'
    }).setOrigin(0.5)

    if (scores.length === 0) {
      this.add.text(WIDTH / 2, startY + 16, 'NO SCORES YET', {
        fontFamily: FONT, fontSize: '6px', color: '#555555'
      }).setOrigin(0.5)
      return
    }

    scores.slice(0, MAX_SCORES).forEach((entry, i) => {
      const rank  = `${i + 1}.`
      const name  = entry.name.padEnd(3)
      const sc    = String(entry.score).padStart(6, '0')
      const color = i === 0 ? '#ffdd00' : i < 3 ? '#00ffcc' : '#777777'
      this.add.text(WIDTH / 2, startY + 18 + i * 14,
        `${rank} ${name}  ${sc}`, {
          fontFamily: FONT, fontSize: '7px', color
        }).setOrigin(0.5)
    })
  }

  _showRestartPrompt () {
    const y = HEIGHT - 42
    const t = this.add.text(WIDTH / 2, y, 'R - RESTART', {
      fontFamily: FONT, fontSize: '7px', color: '#ffff00'
    }).setOrigin(0.5)
    this.add.text(WIDTH / 2, y + 16, 'M - MENU', {
      fontFamily: FONT, fontSize: '7px', color: '#aaaaff'
    }).setOrigin(0.5)

    this.tweens.add({ targets: t, alpha: 0, duration: 500, yoyo: true, repeat: -1 })

    this.input.keyboard.once('keydown-R', () => {
      this.scene.start('GameScene')
      this.scene.launch('HUDScene')
    })
    this.input.keyboard.once('keydown-M', () => this.scene.start('MenuScene'))
  }

  _clearBottom () {
    // Nothing to explicitly clear – objects were added to scene and persist
  }

  // ── Score persistence ────────────────────────────────────────────────────

  _loadScores () {
    try { return JSON.parse(localStorage.getItem('spaceShooterScores') || '[]') }
    catch { return [] }
  }

  _saveScore (name, existing) {
    const updated = [...existing, { name, score: this.finalScore }]
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_SCORES)
    localStorage.setItem('spaceShooterScores', JSON.stringify(updated))
  }

  update () {
    this.bgBack.tilePositionY  -= 0.2
    this.bgStars.tilePositionY -= 0.5
  }
}
