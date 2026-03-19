import Phaser from 'phaser'
import { WIDTH, HEIGHT } from '../constants.js'

const FONT = '"Press Start 2P", monospace'

export default class PauseScene extends Phaser.Scene {
  constructor () { super({ key: 'PauseScene', active: false }) }

  create () {
    // Dark overlay
    this.add.rectangle(0, 0, WIDTH, HEIGHT, 0x000000, 0.72).setOrigin(0, 0)

    // Title
    this.add.text(WIDTH / 2, HEIGHT / 2 - 64, 'PAUSED', {
      fontFamily: FONT, fontSize: '18px', color: '#ffff00',
      stroke: '#665500', strokeThickness: 4
    }).setOrigin(0.5)

    // Menu items
    const items = [
      { label: 'RESUME',    key: 'resume' },
      { label: 'MAIN MENU', key: 'menu'   }
    ]

    this._selected = 0
    this._menuItems = items.map((item, i) => {
      const t = this.add.text(WIDTH / 2, HEIGHT / 2 - 10 + i * 28, item.label, {
        fontFamily: FONT, fontSize: '10px',
        color: i === 0 ? '#00ffcc' : '#888888'
      }).setOrigin(0.5)
      t.setInteractive({ useHandCursor: true })
      t.on('pointerover',  () => this._selectItem(i))
      t.on('pointerdown',  () => this._activateItem(i))
      return t
    })

    // Selector arrow
    this._arrow = this.add.text(0, 0, '▶', {
      fontFamily: FONT, fontSize: '10px', color: '#ffff00'
    })
    this._updateArrow()

    // Controls hint
    this.add.text(WIDTH / 2, HEIGHT / 2 + 72, '↑↓ SELECT   ENTER / P OK', {
      fontFamily: FONT, fontSize: '5px', color: '#555555'
    }).setOrigin(0.5)

    // Keyboard
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP)
      .on('down', () => { this._selectItem((this._selected - 1 + 2) % 2) })
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN)
      .on('down', () => { this._selectItem((this._selected + 1) % 2) })
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
      .on('down', () => this._activateItem(this._selected))
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P)
      .on('down', () => this._resume())
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
      .on('down', () => this._resume())
  }

  _selectItem (index) {
    this._selected = index
    this._menuItems.forEach((t, i) => t.setColor(i === index ? '#00ffcc' : '#888888'))
    this._updateArrow()
  }

  _updateArrow () {
    const t = this._menuItems[this._selected]
    this._arrow.setPosition(t.x - t.width / 2 - 14, t.y)
  }

  _activateItem (index) {
    if (index === 0) this._resume()
    else             this._goToMenu()
  }

  _resume () {
    this.scene.stop('PauseScene')
    this.scene.resume('GameScene')
    this.scene.resume('HUDScene')
  }

  _goToMenu () {
    this.scene.stop('PauseScene')
    this.scene.stop('HUDScene')
    this.scene.stop('GameScene')
    this.scene.start('MenuScene')
  }
}
