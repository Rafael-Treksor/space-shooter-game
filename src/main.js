import Phaser from 'phaser'
import BootScene     from './scenes/BootScene.js'
import MenuScene     from './scenes/MenuScene.js'
import GameScene     from './scenes/GameScene.js'
import HUDScene      from './scenes/HUDScene.js'
import PauseScene    from './scenes/PauseScene.js'
import GameOverScene from './scenes/GameOverScene.js'

import { WIDTH, HEIGHT } from './constants.js'

const config = {
  type: Phaser.AUTO,
  width:  WIDTH,
  height: HEIGHT,
  pixelArt: true,
  backgroundColor: '#000011',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: [BootScene, MenuScene, GameScene, HUDScene, PauseScene, GameOverScene]
}

export default new Phaser.Game(config)
