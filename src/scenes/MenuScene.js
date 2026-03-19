import Phaser from 'phaser'
import { WIDTH, HEIGHT, SHIP_CONFIGS } from '../constants.js'

const FONT = '"Press Start 2P", monospace'

export default class MenuScene extends Phaser.Scene {
  constructor () { super('MenuScene') }

  create () {
    this._shipIdx = parseInt(localStorage.getItem('selectedShip') || '0')

    // ── Parallax background ───────────────────────────────────────────────
    this.bgBack  = this.add.tileSprite(0, 0, WIDTH, HEIGHT, 'bg-back').setOrigin(0, 0)
    this.bgFar   = this.add.tileSprite(0, 0, WIDTH, HEIGHT, 'bg-far-planets').setOrigin(0, 0).setAlpha(0.55)
    this.bgStars = this.add.tileSprite(0, 0, WIDTH, HEIGHT, 'bg-stars').setOrigin(0, 0).setAlpha(0.75)

    // Decorative planets
    this.add.image(200, 80,  'planet-large').setAlpha(0.45).setScale(1.1)
    this.add.image(40,  350, 'planet-ring').setAlpha(0.35)
    this.add.image(240, 380, 'planet-big').setAlpha(0.5).setScale(1.4)

    this.bgPStars = this.add.tileSprite(0, 0, WIDTH, HEIGHT, 'bg-parallax-stars').setOrigin(0, 0).setAlpha(0.45)

    // ── Title ─────────────────────────────────────────────────────────────
    this.add.text(WIDTH / 2, 70, 'SPACE', {
      fontFamily: FONT, fontSize: '22px', color: '#00ffcc',
      stroke: '#005544', strokeThickness: 4
    }).setOrigin(0.5)
    this.add.text(WIDTH / 2, 98, 'SHOOTER', {
      fontFamily: FONT, fontSize: '22px', color: '#ff4488',
      stroke: '#660022', strokeThickness: 4
    }).setOrigin(0.5)
    this.add.text(WIDTH / 2, 128, 'RETRO EDITION', {
      fontFamily: FONT, fontSize: '7px', color: '#aaaaff'
    }).setOrigin(0.5)

    // ── Ship selector ─────────────────────────────────────────────────────
    this.add.text(WIDTH / 2, 152, 'SELECT SHIP', {
      fontFamily: FONT, fontSize: '6px', color: '#ffdd00'
    }).setOrigin(0.5)

    // Arrow buttons
    this.arrowL = this.add.text(WIDTH / 2 - 48, 200, '<', {
      fontFamily: FONT, fontSize: '14px', color: '#aaaaaa'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    this.arrowR = this.add.text(WIDTH / 2 + 48, 200, '>', {
      fontFamily: FONT, fontSize: '14px', color: '#aaaaaa'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })

    this.arrowL.on('pointerdown', () => this._cycleShip(-1))
    this.arrowR.on('pointerdown', () => this._cycleShip( 1))

    // Ship preview sprite
    this._previewContainer = this.add.container(WIDTH / 2, 200)

    this._thrustSprite = this.add.sprite(0, 0, 'thrust')
    this._shipSprite   = this.add.sprite(0, 0, 'spaceship-unit')
    this._previewContainer.add([this._thrustSprite, this._shipSprite])

    // Bob tween on the container
    this.tweens.add({
      targets: this._previewContainer,
      y: 208,
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    })

    // Ship name
    this._nameText = this.add.text(WIDTH / 2, 238, '', {
      fontFamily: FONT, fontSize: '7px', color: '#00ffcc'
    }).setOrigin(0.5)

    // Render initial selection
    this._renderShip()

    // ── Start prompt ──────────────────────────────────────────────────────
    this.startText = this.add.text(WIDTH / 2, 262, 'PRESS SPACE', {
      fontFamily: FONT, fontSize: '8px', color: '#ffff00'
    }).setOrigin(0.5)
    this.add.text(WIDTH / 2, 278, 'TO START', {
      fontFamily: FONT, fontSize: '8px', color: '#ffff00'
    }).setOrigin(0.5)

    this.tweens.add({
      targets: this.startText,
      alpha: 0, duration: 550, yoyo: true, repeat: -1
    })

    // ── Controls hint ─────────────────────────────────────────────────────
    this.add.text(WIDTH / 2, 304, '\u2190 \u2192 = CHANGE SHIP', {
      fontFamily: FONT, fontSize: '5px', color: '#666666'
    }).setOrigin(0.5)
    this.add.text(WIDTH / 2, 316, 'WASD/ARROWS = MOVE', {
      fontFamily: FONT, fontSize: '5px', color: '#666666'
    }).setOrigin(0.5)
    this.add.text(WIDTH / 2, 328, 'SPACE = SHOOT   P = PAUSE', {
      fontFamily: FONT, fontSize: '5px', color: '#666666'
    }).setOrigin(0.5)

    // ── High scores ───────────────────────────────────────────────────────
    const scores = this._loadScores()
    if (scores.length > 0) {
      this.add.text(WIDTH / 2, 352, 'HIGH SCORES', {
        fontFamily: FONT, fontSize: '6px', color: '#ff4488'
      }).setOrigin(0.5)
      scores.slice(0, 3).forEach((entry, i) => {
        this.add.text(WIDTH / 2, 365 + i * 14,
          `${entry.name}  ${String(entry.score).padStart(6, '0')}`, {
            fontFamily: FONT, fontSize: '6px',
            color: i === 0 ? '#ffdd00' : '#aaaaaa'
          }).setOrigin(0.5)
      })
    }

    // ── Input ─────────────────────────────────────────────────────────────
    this._keys = this.input.keyboard.addKeys({
      left:  Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      a:     Phaser.Input.Keyboard.KeyCodes.A,
      d:     Phaser.Input.Keyboard.KeyCodes.D
    })
    this.input.keyboard.on('keydown-LEFT',  () => this._cycleShip(-1))
    this.input.keyboard.on('keydown-RIGHT', () => this._cycleShip( 1))
    this.input.keyboard.on('keydown-A',     () => this._cycleShip(-1))
    this.input.keyboard.on('keydown-D',     () => this._cycleShip( 1))
    this.input.keyboard.once('keydown-SPACE', () => this._startGame())
    this.input.keyboard.once('keydown-ENTER', () => this._startGame())
  }

  _cycleShip (dir) {
    this._shipIdx = (this._shipIdx + dir + SHIP_CONFIGS.length) % SHIP_CONFIGS.length
    this._renderShip()
    // Brief arrow flash
    const arrow = dir < 0 ? this.arrowL : this.arrowR
    arrow.setColor('#ffffff')
    this.time.delayedCall(120, () => arrow.setColor('#aaaaaa'))
  }

  _renderShip () {
    const cfg = SHIP_CONFIGS[this._shipIdx]

    // Remove old children and recreate
    this._previewContainer.removeAll(true)

    // Thrust (only if ship has one)
    if (cfg.thrustKey) {
      const thrust = this.add.sprite(0, cfg.thrustOffY, cfg.thrustKey)
      thrust.setScale(cfg.scale * 1.1)
      if (cfg.thrustAnimKey) thrust.play(cfg.thrustAnimKey)
      this._previewContainer.add(thrust)
    }

    const ship = this.add.sprite(0, 0, cfg.key)
    ship.setScale(cfg.scale * 1.1)
    ship.play(cfg.animKey)
    this._previewContainer.add(ship)

    this._nameText.setText(cfg.name)
  }

  update () {
    this.bgBack.tilePositionY  -= 0.3
    this.bgFar.tilePositionY   -= 0.6
    this.bgStars.tilePositionY -= 1.2
    this.bgPStars.tilePositionY -= 2.0
  }

  _loadScores () {
    try { return JSON.parse(localStorage.getItem('spaceShooterScores') || '[]') }
    catch { return [] }
  }

  _startGame () {
    localStorage.setItem('selectedShip', String(this._shipIdx))
    this.scene.start('GameScene')
    this.scene.launch('HUDScene')
  }
}
