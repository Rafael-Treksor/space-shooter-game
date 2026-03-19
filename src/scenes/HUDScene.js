import Phaser from 'phaser'
import { WIDTH, HEIGHT, LIVES, POWERUP_DURATION_MS } from '../constants.js'

const FONT = '"Press Start 2P", monospace'

const POWERUP_COLORS = {
  spread:     '#00ffcc',
  shield:     '#4499ff',
  speed:      '#ffdd00',
  multiplier: '#ff44aa'
}
const POWERUP_LABELS = {
  spread:     'SPREAD',
  shield:     'SHIELD',
  speed:      'SPEED+',
  multiplier: 'SCORE×2'
}

export default class HUDScene extends Phaser.Scene {
  constructor () { super({ key: 'HUDScene', active: false }) }

  create () {
    // ── Score ─────────────────────────────────────────────────────────
    this.add.text(8, 8, 'SCORE', { fontFamily: FONT, fontSize: '6px', color: '#aaaaaa' })
    this.scoreText = this.add.text(8, 18, '000000', {
      fontFamily: FONT, fontSize: '9px', color: '#00ffcc'
    })

    // ── Wave label ────────────────────────────────────────────────────
    this.waveText = this.add.text(WIDTH / 2, 8, 'WAVE 1', {
      fontFamily: FONT, fontSize: '7px', color: '#ffdd00'
    }).setOrigin(0.5, 0)

    // ── Lives ─────────────────────────────────────────────────────────
    this.add.text(WIDTH - 8, 8, 'LIVES', { fontFamily: FONT, fontSize: '6px', color: '#aaaaaa' })
      .setOrigin(1, 0)
    this.lifeIcons = []
    for (let i = 0; i < LIVES; i++) {
      const icon = this.add.sprite(WIDTH - 14 - i * 16, 26, 'spaceship-unit', 0)
        .setScale(0.16).setTint(0x00ffcc)
      this.lifeIcons.push(icon)
    }

    // ── Boss HP bar ───────────────────────────────────────────────────
    const bossBarY  = HEIGHT - 46
    const bossBarW  = WIDTH - 16
    const bossBarH  = 8

    this._bossBarBg     = this.add.graphics()
    this._bossBarFill   = this.add.graphics()
    this._bossLabel     = this.add.text(WIDTH / 2, bossBarY - 12, 'BOSS', {
      fontFamily: FONT, fontSize: '6px', color: '#ff4444'
    }).setOrigin(0.5, 0)

    this._bossBarY = bossBarY
    this._bossBarW = bossBarW
    this._bossBarH = bossBarH

    // Draw static outline
    this._bossBarBg.lineStyle(1, 0x661111).strokeRect(8, bossBarY, bossBarW, bossBarH)

    // Hidden until boss is active
    this._setBossBarVisible(false)

    // ── Power-up display (bottom-left) ────────────────────────────────
    this.puLabel = this.add.text(8, HEIGHT - 26, '', {
      fontFamily: FONT, fontSize: '6px', color: '#ffffff'
    })
    this.puBar = this.add.graphics()

    // ── P-key hint ────────────────────────────────────────────────────
    this.add.text(WIDTH - 8, HEIGHT - 10, 'P=PAUSE', {
      fontFamily: FONT, fontSize: '5px', color: '#444444'
    }).setOrigin(1, 1)

    // ── Registry listeners ────────────────────────────────────────────
    this.registry.events.on('changedata-score', (_p, val) => {
      this.scoreText.setText(String(val).padStart(6, '0'))
    })
    this.registry.events.on('changedata-lives', (_p, val) => {
      this.lifeIcons.forEach((icon, i) => icon.setVisible(i < val))
    })
    this.registry.events.on('changedata-wave', (_p, val) => {
      this.waveText.setText(`WAVE ${val}`)
      this.tweens.add({
        targets: this.waveText, alpha: 0, duration: 180, yoyo: true, repeat: 4,
        onComplete: () => this.waveText.setAlpha(1)
      })
      this._showWaveBanner(`WAVE ${val}`)
    })
    this.registry.events.on('changedata-activePowerup', (_p, val) => {
      this._updatePowerupDisplay(val)
    })
    this.registry.events.on('changedata-bossActive', (_p, val) => {
      this._setBossBarVisible(!!val)
      if (val) this._drawBossBar(this.registry.get('bossHp'), this.registry.get('bossMaxHp'))
    })
    this.registry.events.on('changedata-bossHp', (_p, val) => {
      if (this.registry.get('bossActive')) {
        this._drawBossBar(val, this.registry.get('bossMaxHp'))
      }
    })

    // ── Initial state ─────────────────────────────────────────────────
    this._showWaveBanner('WAVE 1')
    this._updatePowerupDisplay(null)
    if (this.registry.get('bossActive')) {
      this._setBossBarVisible(true)
      this._drawBossBar(this.registry.get('bossHp'), this.registry.get('bossMaxHp'))
    }
  }

  _setBossBarVisible (visible) {
    this._bossBarBg.setVisible(visible)
    this._bossBarFill.setVisible(visible)
    this._bossLabel.setVisible(visible)
  }

  _drawBossBar (hp, maxHp) {
    this._bossBarFill.clear()
    if (!maxHp || hp <= 0) return
    const frac  = Phaser.Math.Clamp(hp / maxHp, 0, 1)
    const fillW = Math.floor((this._bossBarW - 2) * frac)
    // Color shifts red → orange as HP drops
    const r = 0xff
    const g = Math.floor(frac * 0x44)
    const color = (r << 16) | (g << 8)
    this._bossBarFill.fillStyle(color, 1).fillRect(9, this._bossBarY + 1, fillW, this._bossBarH - 2)
  }

  _updatePowerupDisplay (type) {
    this.puBar.clear()
    if (!type) {
      this.puLabel.setText('')
      return
    }
    const color = POWERUP_COLORS[type] || '#ffffff'
    const label = POWERUP_LABELS[type] || type.toUpperCase()
    this.puLabel.setText(label).setColor(color)
    this.puBar.lineStyle(1, 0x555555).strokeRect(8, HEIGHT - 14, 70, 6)
  }

  update () {
    // Animate the power-up timer bar
    const type    = this.registry.get('activePowerup')
    const endTime = this.registry.get('powerupEndTime')
    if (type && type !== 'shield' && endTime > 0) {
      const now   = this.game.getTime()
      const frac  = Phaser.Math.Clamp((endTime - now) / POWERUP_DURATION_MS, 0, 1)
      const color = parseInt((POWERUP_COLORS[type] || '#ffffff').replace('#', ''), 16)
      this.puBar.clear()
      this.puBar.lineStyle(1, 0x555555).strokeRect(8, HEIGHT - 14, 70, 6)
      this.puBar.fillStyle(color, 0.8).fillRect(9, HEIGHT - 13, 68 * frac, 4)
    }
  }

  _showWaveBanner (text) {
    if (this._banner)   { this._banner.destroy();   this._banner   = null }
    if (this._bannerBg) { this._bannerBg.destroy(); this._bannerBg = null }

    this._bannerBg = this.add.rectangle(WIDTH / 2, 80, 190, 28, 0x000000, 0.65)
    this._banner   = this.add.text(WIDTH / 2, 80, text, {
      fontFamily: FONT, fontSize: '13px', color: '#ffdd00',
      stroke: '#886600', strokeThickness: 3
    }).setOrigin(0.5)

    this.tweens.add({
      targets: [this._banner, this._bannerBg],
      alpha: 0, delay: 1600, duration: 500,
      onComplete: () => {
        this._banner   && this._banner.destroy()
        this._bannerBg && this._bannerBg.destroy()
        this._banner   = null
        this._bannerBg = null
      }
    })
  }
}
