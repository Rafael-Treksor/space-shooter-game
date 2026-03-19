import Phaser from 'phaser'
import { A } from '../constants.js'

export default class BootScene extends Phaser.Scene {
  constructor () { super('BootScene') }

  preload () {
    const bar = this.add.graphics()
    const box = this.add.graphics()
    box.fillStyle(0x222222).fillRect(36, 220, 200, 20)
    this.load.on('progress', v => {
      bar.clear().fillStyle(0x00ffcc).fillRect(38, 222, 196 * v, 16)
    })
    this.add.text(136, 200, 'LOADING…', {
      fontFamily: '"Press Start 2P", monospace', fontSize: '8px', color: '#ffffff'
    }).setOrigin(0.5)

    // ── Backgrounds ──────────────────────────────────────────────────────
    this.load.image('bg-back',           A('Environments/space_background_pack/Blue Version/layered/blue-back.png'))
    this.load.image('bg-stars',          A('Environments/space_background_pack/Blue Version/layered/blue-stars.png'))
    this.load.image('bg-parallax-stars', A('Environments/space_background_pack/Old Version/layers/parallax-space-stars.png'))
    this.load.image('bg-far-planets',    A('Environments/space_background_pack/Old Version/layers/parallax-space-far-planets.png'))
    this.load.image('bg-ss-back',        A('Packs/SpaceShooter/Space Shooter files/background/layered/bg-back.png'))
    this.load.image('bg-ss-stars',       A('Packs/SpaceShooter/Space Shooter files/background/layered/bg-stars.png'))
    this.load.image('bg-ss-planet',      A('Packs/SpaceShooter/Space Shooter files/background/layered/bg-planet.png'))
    this.load.image('bg-stage',          A('Environments/top-down-space-environment/PNG/layers/stage-back.png'))
    // M3 additional backgrounds
    this.load.image('bg-asteroid-fighter', A('Packs/asteroid-fighter/PNG/background.png'))

    // ── Decorative ───────────────────────────────────────────────────────
    this.load.image('planet-big',     A('Environments/space_background_pack/Blue Version/layered/prop-planet-big.png'))
    this.load.image('planet-small',   A('Environments/space_background_pack/Blue Version/layered/prop-planet-small.png'))
    this.load.image('planet-ring',    A('Environments/space_background_pack/Old Version/layers/parallax-space-ring-planet.png'))
    this.load.image('planet-large',   A('Environments/space_background_pack/Old Version/layers/parallax-space-big-planet.png'))
    // M3 eclipses + extra planets
    this.load.image('eclipse-1',      A('Environments/top-down-space-environment/PNG/layers/cut-out-sprites/eclipse-1.png'))
    this.load.image('eclipse-2',      A('Environments/top-down-space-environment/PNG/layers/cut-out-sprites/eclipse-2.png'))
    this.load.image('planet-env',     A('Environments/top-down-space-environment/PNG/layers/cut-out-sprites/planet.png'))
    this.load.image('planet-af',      A('Packs/asteroid-fighter/PNG/planet.png'))

    // ── Player ships ─────────────────────────────────────────────────────
    // Original: 848×77 → 8 frames of 106×77
    this.load.spritesheet('spaceship-unit', A('Misc/spaceship-unit/Spritesheets/Spritesheet.png'),
      { frameWidth: 106, frameHeight: 77 })
    // Thrust: 48×24 → 2 frames of 24×24
    this.load.spritesheet('thrust', A('Misc/spaceship-unit/Spritesheets/separated sprites/thrust.png'),
      { frameWidth: 24, frameHeight: 24 })
    // M3 Alt ship – Red: 240×48 → 5 frames of 48×48
    this.load.spritesheet('ship-red',    A('Characters/top-down-shooter-ship/spritesheets/red/ship-01.png'),
      { frameWidth: 48, frameHeight: 48 })
    // M3 Alt ship – Yellow: 240×48 → 5 frames of 48×48
    this.load.spritesheet('ship-yellow', A('Characters/top-down-shooter-ship/spritesheets/yellow/ship-01.png'),
      { frameWidth: 48, frameHeight: 48 })

    // ── Enemies M1+M2 ────────────────────────────────────────────────────
    this.load.spritesheet('enemy-small',    A('Packs/SpaceShipShooter/spritesheets/enemy-small.png'),    { frameWidth: 16, frameHeight: 16 })
    this.load.spritesheet('enemy-medium',   A('Characters/top-down-shooter-enemies/spritesheets/enemy-01.png'), { frameWidth: 48, frameHeight: 48 })
    this.load.spritesheet('enemy-medium-2', A('Characters/top-down-shooter-enemies/spritesheets/enemy-02.png'), { frameWidth: 48, frameHeight: 48 })
    this.load.spritesheet('alien-flyer',    A('Characters/alien-flying-enemy/spritesheet.png'),          { frameWidth: 83, frameHeight: 64 })
    this.load.spritesheet('enemy-03',       A('Characters/top-down-shooter-enemies/spritesheets/enemy-03.png'), { frameWidth: 48, frameHeight: 48 })

    // ── Mini-boss (M3) ────────────────────────────────────────────────────
    // Mech unit: 960×80 → 10 frames of 96×80
    this.load.spritesheet('mech-unit', A('Characters/mech-unit/spritesheet/mech-unit.png'),
      { frameWidth: 96, frameHeight: 80 })
    // Bipedal unit: 560×64 → 7 frames of 80×64
    this.load.spritesheet('bipedal-unit', A('Characters/bipedal-Unit/spritesheet.png'),
      { frameWidth: 80, frameHeight: 64 })

    // ── Boss (M3) ─────────────────────────────────────────────────────────
    // Boss body: 960×144 → 5 frames of 192×144
    this.load.spritesheet('boss-body',   A('Misc/top-down-boss/PNG/spritesheets/boss.png'),
      { frameWidth: 192, frameHeight: 144 })
    // Boss thrust: 256×48 → 2 frames of 128×48
    this.load.spritesheet('boss-thrust', A('Misc/top-down-boss/PNG/spritesheets/boss-thrust.png'),
      { frameWidth: 128, frameHeight: 48 })
    // Boss rays: 704×224 → 11 frames of 64×224
    this.load.spritesheet('boss-rays',   A('Misc/top-down-boss/PNG/spritesheets/rays.png'),
      { frameWidth: 64, frameHeight: 224 })
    // Boss bolt: 16×8 → 2 frames of 8×8
    this.load.spritesheet('boss-bolt',   A('Misc/top-down-boss/PNG/spritesheets/bolt.png'),
      { frameWidth: 8, frameHeight: 8 })
    // Boss static parts (single images)
    this.load.image('boss-cannon-left',  A('Misc/top-down-boss/PNG/spritesheets/cannon-left.png'))
    this.load.image('boss-cannon-right', A('Misc/top-down-boss/PNG/spritesheets/cannon-right.png'))
    this.load.image('boss-helmet',       A('Misc/top-down-boss/PNG/spritesheets/helmet.png'))

    // ── Bullets M1+M2 ─────────────────────────────────────────────────────
    this.load.spritesheet('laser-bolts',     A('Packs/SpaceShipShooter/spritesheets/laser-bolts.png'),    { frameWidth: 16, frameHeight: 16 })
    this.load.spritesheet('bolt-fx',         A('Misc/Warped shooting fx/Bolt/spritesheet.png'),            { frameWidth: 48, frameHeight: 32 })
    this.load.spritesheet('crossed-fx',      A('Misc/Warped shooting fx/crossed/spritesheet.png'),         { frameWidth: 32, frameHeight: 32 })
    this.load.spritesheet('charged-fx',      A('Misc/Warped shooting fx/charged/spritesheet.png'),         { frameWidth: 63, frameHeight: 48 })
    this.load.spritesheet('waveform-fx',     A('Misc/Warped shooting fx/waveform/spritesheet.png'),        { frameWidth: 95, frameHeight: 32 })
    this.load.spritesheet('enemy-projectile',A('Misc/EnemyProjectile/spritesheet.png'),                    { frameWidth: 16, frameHeight: 16 })

    // ── Asteroids (M2) ────────────────────────────────────────────────────
    this.load.image('asteroid-large',   A('Environments/top-down-space-environment/PNG/layers/cut-out-sprites/asteroid-01.png'))
    this.load.image('asteroid-large-2', A('Environments/top-down-space-environment/PNG/layers/cut-out-sprites/asteroid-02.png'))
    this.load.image('asteroid-large-3', A('Environments/top-down-space-environment/PNG/layers/cut-out-sprites/asteroid-03.png'))
    this.load.image('asteroid-medium',  A('Packs/SpaceShooter/Space Shooter files/asteroids/asteroid.png'))
    this.load.image('asteroid-med-2',   A('Environments/space_background_pack/Blue Version/layered/asteroid-1.png'))
    this.load.image('asteroid-med-3',   A('Environments/space_background_pack/Blue Version/layered/asteroid-2.png'))
    this.load.image('asteroid-small',   A('Packs/SpaceShooter/Space Shooter files/asteroids/asteroid-small.png'))
    this.load.image('asteroid-tiny-1',  A('Packs/asteroid-fighter/PNG/asteroids/asteroid-1.png'))
    this.load.image('asteroid-tiny-2',  A('Packs/asteroid-fighter/PNG/asteroids/asteroid-2.png'))
    this.load.image('asteroid-tiny-3',  A('Packs/asteroid-fighter/PNG/asteroids/asteroid-3.png'))
    this.load.image('asteroid-tiny-4',  A('Packs/asteroid-fighter/PNG/asteroids/asteroid-4.png'))
    this.load.image('asteroid-tiny-5',  A('Packs/asteroid-fighter/PNG/asteroids/asteroid-5.png'))

    // ── Power-ups (M2) ────────────────────────────────────────────────────
    this.load.spritesheet('power-up', A('Packs/SpaceShipShooter/spritesheets/power-up.png'), { frameWidth: 16, frameHeight: 16 })

    // ── Explosions M1+M2 ──────────────────────────────────────────────────
    this.load.spritesheet('explosion-main',  A('Misc/Explosion/spritesheet/explosion-animation.png'),           { frameWidth: 112, frameHeight: 128 })
    this.load.spritesheet('explosion-small', A('Packs/SpaceShipShooter/spritesheets/explosion.png'),            { frameWidth: 16,  frameHeight: 16  })
    this.load.spritesheet('explosion-a',     A('Misc/Explosions pack/explosion-1-a/spritesheet.png'),           { frameWidth: 32,  frameHeight: 32  })
    this.load.spritesheet('explosion-b',     A('Misc/Explosions pack/explosion-1-b/spritesheet.png'),           { frameWidth: 64,  frameHeight: 64  })
    this.load.spritesheet('explosion-c',     A('Misc/Explosions pack/explosion-1-c/spritesheet.png'),           { frameWidth: 128, frameHeight: 80  })
    this.load.spritesheet('explosion-ss',    A('Packs/SpaceShooter/Space Shooter files/explosion/explosion.png'),{ frameWidth: 32,  frameHeight: 32  })
    this.load.spritesheet('explosion-d',     A('Misc/Explosions pack/explosion-1-d/spritsheet.png'),            { frameWidth: 128, frameHeight: 128 })

    // ── Explosions M3 ─────────────────────────────────────────────────────
    // Explosion-F: 384×48 → 8 frames of 48×48 (file: Sprites.png)
    this.load.spritesheet('explosion-f', A('Misc/Explosions pack/explosion-1-f/Sprites.png'), { frameWidth: 48, frameHeight: 48 })
    // Explosion-G: 336×48 → 7 frames of 48×48
    this.load.spritesheet('explosion-g', A('Misc/Explosions pack/explosion-1-g/spritesheet.png'), { frameWidth: 48, frameHeight: 48 })

    // ── Enemy death ───────────────────────────────────────────────────────
    this.load.spritesheet('enemy-death',     A('Misc/EnemyDeath/spritesheet.png'),                                { frameWidth: 48, frameHeight: 48 })
    this.load.spritesheet('enemy-explosion', A('Characters/top-down-shooter-enemies/spritesheets/enemy-explosion.png'), { frameWidth: 80, frameHeight: 80 })

    // ── Hit effects M1+M2+M3 ──────────────────────────────────────────────
    this.load.spritesheet('hit-small',  A('Packs/SpaceShooter/Space Shooter files/Hit/hit.png'),         { frameWidth: 16, frameHeight: 16 })
    this.load.spritesheet('hit-fx',     A('Misc/Warped shooting fx/hits/hits-1/spritesheet.png'),         { frameWidth: 32, frameHeight: 32 })
    this.load.spritesheet('hit-fx-2',   A('Misc/Warped shooting fx/hits/Hits-2/spritesheet.png'),         { frameWidth: 32, frameHeight: 32 })
    this.load.spritesheet('hit-fx-3',   A('Misc/Warped shooting fx/hits/Hits-3/spritesheet.png'),         { frameWidth: 32, frameHeight: 32 })
    this.load.spritesheet('hit-fx-4',   A('Misc/Warped shooting fx/hits/hits-4/spritesheet.png'),         { frameWidth: 32, frameHeight: 32 })
    this.load.spritesheet('hit-fx-5',   A('Misc/Warped shooting fx/hits/Hits-5/spritesheet.png'),         { frameWidth: 32, frameHeight: 32 })
    this.load.spritesheet('hit-fx-6',   A('Misc/Warped shooting fx/hits/Hits-6/spritesheet.png'),         { frameWidth: 32, frameHeight: 32 })
    this.load.spritesheet('spark-fx',   A('Misc/Warped shooting fx/spark/spritesheet.png'),               { frameWidth: 63, frameHeight: 32 })
  }

  create () {
    // ── Player ───────────────────────────────────────────────────────────
    this.anims.create({ key: 'ship-fly',
      frames: this.anims.generateFrameNumbers('spaceship-unit', { start: 0, end: 7 }), frameRate: 10, repeat: -1 })
    this.anims.create({ key: 'thrust-anim',
      frames: this.anims.generateFrameNumbers('thrust', { start: 0, end: 1 }), frameRate: 8, repeat: -1 })
    // Alt ships (5 frames each)
    this.anims.create({ key: 'ship-red-fly',
      frames: this.anims.generateFrameNumbers('ship-red', { start: 0, end: 4 }), frameRate: 8, repeat: -1 })
    this.anims.create({ key: 'ship-yellow-fly',
      frames: this.anims.generateFrameNumbers('ship-yellow', { start: 0, end: 4 }), frameRate: 8, repeat: -1 })

    // ── Enemies ──────────────────────────────────────────────────────────
    this.anims.create({ key: 'enemy-small-fly',    frames: this.anims.generateFrameNumbers('enemy-small',    { start: 0, end: 1 }), frameRate: 6,  repeat: -1 })
    this.anims.create({ key: 'enemy-medium-fly',   frames: this.anims.generateFrameNumbers('enemy-medium',   { start: 0, end: 4 }), frameRate: 8,  repeat: -1 })
    this.anims.create({ key: 'enemy-medium-2-fly', frames: this.anims.generateFrameNumbers('enemy-medium-2', { start: 0, end: 3 }), frameRate: 8,  repeat: -1 })
    this.anims.create({ key: 'alien-fly',          frames: this.anims.generateFrameNumbers('alien-flyer',    { start: 0, end: 7 }), frameRate: 10, repeat: -1 })
    this.anims.create({ key: 'enemy03-fly',        frames: this.anims.generateFrameNumbers('enemy-03',       { start: 0, end: 3 }), frameRate: 8,  repeat: -1 })

    // ── Mini-boss ────────────────────────────────────────────────────────
    this.anims.create({ key: 'mech-fly',
      frames: this.anims.generateFrameNumbers('mech-unit',    { start: 0, end: 9 }), frameRate: 10, repeat: -1 })
    this.anims.create({ key: 'bipedal-fly',
      frames: this.anims.generateFrameNumbers('bipedal-unit', { start: 0, end: 6 }), frameRate: 8,  repeat: -1 })

    // ── Boss ─────────────────────────────────────────────────────────────
    this.anims.create({ key: 'boss-body-anim',
      frames: this.anims.generateFrameNumbers('boss-body',   { start: 0, end: 4 }), frameRate: 6,  repeat: -1 })
    this.anims.create({ key: 'boss-thrust-anim',
      frames: this.anims.generateFrameNumbers('boss-thrust', { start: 0, end: 1 }), frameRate: 8,  repeat: -1 })
    this.anims.create({ key: 'boss-rays-anim',
      frames: this.anims.generateFrameNumbers('boss-rays',   { start: 0, end: 10 }), frameRate: 10, repeat: -1 })
    this.anims.create({ key: 'boss-bolt-anim',
      frames: this.anims.generateFrameNumbers('boss-bolt',   { start: 0, end: 1 }),  frameRate: 8,  repeat: -1 })

    // ── Bullets ──────────────────────────────────────────────────────────
    this.anims.create({ key: 'laser-anim',     frames: this.anims.generateFrameNumbers('laser-bolts',    { start: 0, end: 3 }), frameRate: 12, repeat: -1 })
    this.anims.create({ key: 'bolt-fly',       frames: this.anims.generateFrameNumbers('bolt-fx',        { start: 0, end: 3 }), frameRate: 14, repeat: -1 })
    this.anims.create({ key: 'crossed-fly',    frames: this.anims.generateFrameNumbers('crossed-fx',     { start: 0, end: 5 }), frameRate: 14, repeat: -1 })
    this.anims.create({ key: 'charged-fly',    frames: this.anims.generateFrameNumbers('charged-fx',     { start: 0, end: 5 }), frameRate: 12, repeat: -1 })
    this.anims.create({ key: 'waveform-fly',   frames: this.anims.generateFrameNumbers('waveform-fx',    { start: 0, end: 3 }), frameRate: 12, repeat: -1 })
    this.anims.create({ key: 'enemy-proj-anim',frames: this.anims.generateFrameNumbers('enemy-projectile',{ start: 0, end: 1 }), frameRate: 8,  repeat: -1 })
    this.anims.create({ key: 'boss-bolt-fly',  frames: this.anims.generateFrameNumbers('boss-bolt',      { start: 0, end: 1 }), frameRate: 12, repeat: -1 })

    // ── Explosions ───────────────────────────────────────────────────────
    this.anims.create({ key: 'explode-small', frames: this.anims.generateFrameNumbers('explosion-small', { start: 0, end: 4  }), frameRate: 18, repeat: 0 })
    this.anims.create({ key: 'explode-a',     frames: this.anims.generateFrameNumbers('explosion-a',     { start: 0, end: 7  }), frameRate: 16, repeat: 0 })
    this.anims.create({ key: 'explode-b',     frames: this.anims.generateFrameNumbers('explosion-b',     { start: 0, end: 7  }), frameRate: 16, repeat: 0 })
    this.anims.create({ key: 'explode-c',     frames: this.anims.generateFrameNumbers('explosion-c',     { start: 0, end: 9  }), frameRate: 14, repeat: 0 })
    this.anims.create({ key: 'explode-ss',    frames: this.anims.generateFrameNumbers('explosion-ss',    { start: 0, end: 5  }), frameRate: 16, repeat: 0 })
    this.anims.create({ key: 'explode-main',  frames: this.anims.generateFrameNumbers('explosion-main',  { start: 0, end: 8  }), frameRate: 14, repeat: 0 })
    this.anims.create({ key: 'explode-d',     frames: this.anims.generateFrameNumbers('explosion-d',     { start: 0, end: 11 }), frameRate: 14, repeat: 0 })
    this.anims.create({ key: 'explode-f',     frames: this.anims.generateFrameNumbers('explosion-f',     { start: 0, end: 7  }), frameRate: 16, repeat: 0 })
    this.anims.create({ key: 'explode-g',     frames: this.anims.generateFrameNumbers('explosion-g',     { start: 0, end: 6  }), frameRate: 16, repeat: 0 })

    // ── Enemy death ──────────────────────────────────────────────────────
    this.anims.create({ key: 'enemy-death-anim',   frames: this.anims.generateFrameNumbers('enemy-death',     { start: 0, end: 7 }), frameRate: 16, repeat: 0 })
    this.anims.create({ key: 'enemy-explode-anim', frames: this.anims.generateFrameNumbers('enemy-explosion', { start: 0, end: 6 }), frameRate: 16, repeat: 0 })

    // ── Hit effects ──────────────────────────────────────────────────────
    this.anims.create({ key: 'hit-small-anim', frames: this.anims.generateFrameNumbers('hit-small', { start: 0, end: 4 }), frameRate: 24, repeat: 0 })
    this.anims.create({ key: 'hit-fx-anim',    frames: this.anims.generateFrameNumbers('hit-fx',    { start: 0, end: 4 }), frameRate: 24, repeat: 0 })
    this.anims.create({ key: 'hit-fx-2-anim',  frames: this.anims.generateFrameNumbers('hit-fx-2',  { start: 0, end: 6 }), frameRate: 24, repeat: 0 })
    this.anims.create({ key: 'hit-fx-3-anim',  frames: this.anims.generateFrameNumbers('hit-fx-3',  { start: 0, end: 4 }), frameRate: 24, repeat: 0 })
    this.anims.create({ key: 'hit-fx-4-anim',  frames: this.anims.generateFrameNumbers('hit-fx-4',  { start: 0, end: 6 }), frameRate: 24, repeat: 0 })
    this.anims.create({ key: 'hit-fx-5-anim',  frames: this.anims.generateFrameNumbers('hit-fx-5',  { start: 0, end: 6 }), frameRate: 24, repeat: 0 })
    this.anims.create({ key: 'hit-fx-6-anim',  frames: this.anims.generateFrameNumbers('hit-fx-6',  { start: 0, end: 6 }), frameRate: 24, repeat: 0 })
    this.anims.create({ key: 'spark-anim',     frames: this.anims.generateFrameNumbers('spark-fx',  { start: 0, end: 4 }), frameRate: 20, repeat: 0 })

    this.scene.start('MenuScene')
  }
}
