import Phaser from 'phaser'
import {
  WIDTH, HEIGHT,
  PLAYER_SPEED, FIRE_RATE, BULLET_SPEED, ENEMY_BULLET_SPEED,
  LIVES, SCORE_SMALL, SCORE_MEDIUM, SCORE_ALIEN, SCORE_ENEMY03,
  POWERUP_DROP_CHANCE, POWERUP_DURATION_MS, POWERUP_TYPES, SCORE_MULTIPLIER,
  WAVES, SHIP_CONFIGS
} from '../constants.js'
import { soundManager } from '../audio/SoundManager.js'
import { MiniBossManager } from '../managers/MiniBossManager.js'
import { BossManager }     from '../managers/BossManager.js'

const ASTEROID_LARGE_KEYS  = ['asteroid-large','asteroid-large-2','asteroid-large-3']
const ASTEROID_MEDIUM_KEYS = ['asteroid-medium','asteroid-med-2','asteroid-med-3']
const ASTEROID_SMALL_KEYS  = ['asteroid-small','asteroid-tiny-1','asteroid-tiny-2',
                               'asteroid-tiny-3','asteroid-tiny-4','asteroid-tiny-5']

const HIT_SETS = [
  ['hit-fx','hit-fx-anim'],
  ['hit-fx-2','hit-fx-2-anim'],
  ['hit-fx-3','hit-fx-3-anim'],
  ['hit-fx-4','hit-fx-4-anim'],
  ['hit-fx-5','hit-fx-5-anim'],
  ['hit-fx-6','hit-fx-6-anim']
]

function rnd (a, b) { return Phaser.Math.Between(a, b) }
function pick (arr) { return Phaser.Math.RND.pick(arr) }

export default class GameScene extends Phaser.Scene {
  constructor () { super('GameScene') }

  create () {
    // Init sound (user gesture already happened by now)
    soundManager.init()

    // Registry
    this.registry.set('score',         0)
    this.registry.set('lives',         LIVES)
    this.registry.set('wave',          1)
    this.registry.set('activePowerup', null)
    this.registry.set('powerupEndTime',0)
    this.registry.set('bossActive',    false)
    this.registry.set('bossHp',        0)
    this.registry.set('bossMaxHp',     1)

    // Background
    this._createBackground()

    // Groups
    this.playerBullets = this.physics.add.group()
    this.enemies       = this.physics.add.group()
    this.enemyBullets  = this.physics.add.group()
    this.asteroids     = this.physics.add.group()
    this.powerups      = this.physics.add.group()

    // Player
    this._shipCfg = SHIP_CONFIGS[parseInt(localStorage.getItem('selectedShip') || '0')]
    this._createPlayer()

    // Collisions (enemy bullets / enemies / asteroids / powerups vs player)
    this._setupCollisions()

    // Input
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd    = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W, A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S, D: Phaser.Input.Keyboard.KeyCodes.D
    })
    this.fireKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P)
      .on('down', () => this._openPause())

    // Power-up state
    this.currentWeapon     = 'basic'
    this.shieldHP          = 0
    this.speedBoostActive  = false
    this.scoreMultiplier   = 1
    this.activePowerupType = null
    this.powerupEndTime    = 0
    this.shieldGraphics    = null

    // Wave / boss state
    this.currentWave      = 0
    this.waveEnemiesAlive = 0
    this.waveComplete     = false
    this.gameEnding       = false
    this.invincible       = false
    this.lastFireTime     = 0
    this.miniBossDone     = false
    this.bossDone         = false
    this.miniBoss         = null
    this.boss             = null

    this._spawnDecorations()
    this._startAsteroidSpawner()
    soundManager.startGameMusic()

    this._startWave(0)
  }

  // ── Background ──────────────────────────────────────────────────────────

  _createBackground () {
    this.bgBack   = this.add.tileSprite(0,0,WIDTH,HEIGHT,'bg-back').setOrigin(0,0)
    this.bgFar    = this.add.tileSprite(0,0,WIDTH,HEIGHT,'bg-far-planets').setOrigin(0,0).setAlpha(0.5)
    this.bgStars  = this.add.tileSprite(0,0,WIDTH,HEIGHT,'bg-stars').setOrigin(0,0).setAlpha(0.7)
    this.bgPStars = this.add.tileSprite(0,0,WIDTH,HEIGHT,'bg-parallax-stars').setOrigin(0,0).setAlpha(0.4)
    this.planetDeco = this.add.image(rnd(60,210), -60,  'planet-large').setAlpha(0.3).setScale(1.2)
    this.ringDeco   = this.add.image(rnd(30,230), -200, 'planet-ring').setAlpha(0.25)
  }

  _spawnDecorations () {
    this.time.addEvent({
      delay: 7500, loop: true,
      callback: () => {
        if (this.gameEnding) return
        const key = pick(['planet-big','planet-small','planet-large','eclipse-1','eclipse-2','planet-env','planet-af'])
        const p   = this.add.image(rnd(20,WIDTH-20),-20,key)
          .setAlpha(Phaser.Math.FloatBetween(0.1,0.3))
          .setScale(Phaser.Math.FloatBetween(0.4,1.6))
        this.tweens.add({ targets:p, y:HEIGHT+60, duration:rnd(11000,22000), onComplete:()=>p.destroy() })
      }
    })
  }

  // ── Player ──────────────────────────────────────────────────────────────

  _createPlayer () {
    const cfg = this._shipCfg
    this.player = this.physics.add.sprite(WIDTH/2, HEIGHT-70, cfg.key)
    this.player.setScale(cfg.scale)
    this.player.setCollideWorldBounds(true)
    this.player.play(cfg.animKey)
    this.player.body.setSize(cfg.bodyW, cfg.bodyH).setOffset(cfg.bodyOffX, cfg.bodyOffY)

    this.thrustSprite = this.add.sprite(this.player.x, this.player.y + cfg.thrustOffY, cfg.thrustKey)
    this.thrustSprite.setScale(cfg.key === 'spaceship-unit' ? 0.85 : 1.0).play(cfg.thrustAnimKey)
    this.thrustSprite.setDepth(this.player.depth - 1)
  }

  // ── Collisions ──────────────────────────────────────────────────────────

  _setupCollisions () {
    this.physics.add.overlap(this.playerBullets, this.enemies,
      this._onBulletHitEnemy, null, this)
    this.physics.add.overlap(this.enemyBullets, this.player,
      this._onEnemyBulletHitPlayer, null, this)
    this.physics.add.overlap(this.enemies, this.player,
      this._onEnemyHitPlayer, null, this)
    this.physics.add.overlap(this.playerBullets, this.asteroids,
      this._onBulletHitAsteroid, null, this)
    this.physics.add.overlap(this.player, this.asteroids,
      this._onPlayerHitAsteroid, null, this)
    this.physics.add.overlap(this.player, this.powerups,
      this._onPlayerGetPowerup, null, this)
  }

  // ── Wave system ─────────────────────────────────────────────────────────

  _startWave (waveIndex) {
    // After wave 0, trigger mini-boss before wave 1
    if (waveIndex === 1 && !this.miniBossDone) {
      this._triggerMiniBoss()
      return
    }
    if (waveIndex >= WAVES.length) {
      this._triggerBoss()
      return
    }

    this.currentWave      = waveIndex
    this.waveComplete     = false
    this.waveEnemiesAlive = 0

    const waveDef = WAVES[waveIndex]
    this.registry.set('wave', waveIndex + 1)
    waveDef.formations.forEach(f => { this.waveEnemiesAlive += f.count })
    waveDef.formations.forEach(formation => {
      this.time.delayedCall(formation.delayMs, () => {
        if (this.gameEnding) return
        this._spawnFormation(formation)
      })
    })
  }

  _spawnFormation ({ type, count, pattern }) {
    const positions = this._formationPositions(pattern, count)
    positions.forEach((pos, i) => {
      this.time.delayedCall(i * 120, () => {
        if (this.gameEnding) return
        this._spawnEnemy(type, pos.x, pos.y)
      })
    })
  }

  _formationPositions (pattern, count) {
    const positions = []
    const cx = WIDTH / 2
    switch (pattern) {
      case 'v-top': {
        const half = Math.floor(count / 2)
        for (let i = 0; i < count; i++) {
          const side = i < half ? -1 : 1
          const idx  = i < half ? i : i - half
          positions.push({ x: cx + side*(idx+1)*28, y: -20 - idx*20 })
        }
        break
      }
      case 'row-top': {
        const gap = Math.min(38,(WIDTH-40)/(count-1||1))
        const sx  = cx - gap*(count-1)/2
        for (let i=0;i<count;i++) positions.push({x:sx+i*gap, y:rnd(-30,-10)})
        break
      }
      case 'pair-sides':
        for (let i=0;i<count;i++) positions.push({x:i%2===0?-20:WIDTH+20, y:rnd(40,140)})
        break
      case 'row-sides': {
        const half = Math.ceil(count/2)
        for (let i=0;i<count;i++) positions.push({x:i<half?-20:WIDTH+20, y:rnd(30,180)})
        break
      }
      default:
        for (let i=0;i<count;i++) positions.push({x:rnd(30,WIDTH-30), y:rnd(-40,-10)})
    }
    return positions
  }

  // ── Mini-boss ───────────────────────────────────────────────────────────

  _triggerMiniBoss () {
    this.gameEnding = false
    soundManager.playWarning()

    const warn = this.add.text(WIDTH/2, HEIGHT/2-10, '⚠ MINI-BOSS ⚠', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '11px', color: '#ff4400', stroke: '#660000', strokeThickness: 3
    }).setOrigin(0.5).setAlpha(0)
    this.tweens.add({
      targets: warn, alpha: 1, duration: 400, yoyo: true, repeat: 3,
      onComplete: () => { warn.destroy(); this._spawnMiniBoss() }
    })
  }

  _spawnMiniBoss () {
    this.miniBoss = new MiniBossManager(
      this, this.enemyBullets,
      () => {                             // on death
        this.miniBoss = null
        this.miniBossDone = true
        this.time.delayedCall(2000, () => this._startWave(1))
        soundManager.startGameMusic()
      },
      soundManager
    )
    this.miniBoss.spawn()

    // Wire player-bullet vs mini-boss collision
    this.physics.add.overlap(
      this.playerBullets, this.miniBoss.getHitboxGroup(),
      (bullet, target) => this.miniBoss?.onBulletHit(bullet, target), null, this
    )
  }

  // ── Boss ────────────────────────────────────────────────────────────────

  _triggerBoss () {
    soundManager.playWarning()
    soundManager.playWarning()

    const warn = this.add.text(WIDTH/2, HEIGHT/2-10, '⚠ BOSS INCOMING ⚠', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '9px', color: '#ff0000', stroke: '#660000', strokeThickness: 3
    }).setOrigin(0.5).setAlpha(0)
    this.tweens.add({
      targets: warn, alpha: 1, duration: 300, yoyo: true, repeat: 5,
      onComplete: () => { warn.destroy(); this._spawnBoss() }
    })
  }

  _spawnBoss () {
    this.boss = new BossManager(
      this, this.enemyBullets,
      () => {                             // on death
        this.boss = null
        this.bossDone = true
        this._stageClear()
      },
      soundManager
    )
    this.boss.spawn()

    this.physics.add.overlap(
      this.playerBullets, this.boss.getHitboxGroup(),
      (bullet, target) => this.boss?.onBulletHit(bullet, target), null, this
    )
  }

  // ── Enemy spawning ──────────────────────────────────────────────────────

  _spawnEnemy (type, x, y) {
    let key, animKey, health, score, scale, bodyW, bodyH
    switch (type) {
      case 'small':
        key='enemy-small'; animKey='enemy-small-fly'; health=1; score=SCORE_SMALL; scale=2.2; bodyW=13; bodyH=13; break
      case 'medium':
        key=Phaser.Math.Between(0,1)?'enemy-medium':'enemy-medium-2'
        animKey=key==='enemy-medium'?'enemy-medium-fly':'enemy-medium-2-fly'
        health=3; score=SCORE_MEDIUM; scale=0.75; bodyW=36; bodyH=36; break
      case 'alien':
        key='alien-flyer'; animKey='alien-fly'; health=2; score=SCORE_ALIEN; scale=0.52; bodyW=60; bodyH=40; break
      case 'enemy03':
        key='enemy-03'; animKey='enemy03-fly'; health=4; score=SCORE_ENEMY03; scale=0.75; bodyW=36; bodyH=36; break
      default: return
    }
    const enemy = this.physics.add.sprite(x, y, key)
    enemy.setScale(scale)
    enemy.body.setSize(bodyW, bodyH).setOffset((enemy.width-bodyW)/2,(enemy.height-bodyH)/2)
    enemy.play(animKey)
    enemy.setData({type, health, score, spawnX:x, spawnTime:this.time.now, lastShot:0})
    this.enemies.add(enemy)
    return enemy
  }

  // ── Asteroid system ─────────────────────────────────────────────────────

  _startAsteroidSpawner () {
    this.time.addEvent({
      delay: 3500, loop: true,
      callback: () => {
        if (this.gameEnding) return
        const w = this.currentWave
        this._spawnAsteroid('large', rnd(30,WIDTH-30), -30)
        if (w >= 1) this._spawnAsteroid('medium', rnd(20,WIDTH-20), rnd(-60,-30))
        if (w >= 2) this._spawnAsteroid('medium', rnd(20,WIDTH-20), rnd(-90,-50))
      }
    })
  }

  _spawnAsteroid (size, x, y, vx=null, vy=null) {
    let key, physRadius, displayScale
    if (size==='large')  { key=pick(ASTEROID_LARGE_KEYS);  physRadius=22; displayScale=Phaser.Math.FloatBetween(0.9,1.3) }
    else if (size==='medium') { key=pick(ASTEROID_MEDIUM_KEYS); physRadius=12; displayScale=Phaser.Math.FloatBetween(1.0,1.8) }
    else { key=pick(ASTEROID_SMALL_KEYS); physRadius=6; displayScale=Phaser.Math.FloatBetween(1.5,3.0) }

    const ast = this.physics.add.image(x, y, key)
    ast.setScale(displayScale)
    ast.setData('size', size)
    ast.setVelocityX(vx!==null?vx:rnd(-40,40))
    ast.setVelocityY(vy!==null?vy:rnd(55,100))
    ast.body.setAngularVelocity(rnd(-80,80))
    ast.setCircle(physRadius, ast.width/2-physRadius, ast.height/2-physRadius)
    this.asteroids.add(ast)
    return ast
  }

  // ── Power-ups ───────────────────────────────────────────────────────────

  _tryDropPowerup (x, y, guaranteed=false) {
    if (!guaranteed && Math.random() > POWERUP_DROP_CHANCE) return
    const typeIndex = rnd(0, POWERUP_TYPES.length-1)
    const pu = this.physics.add.sprite(x, y, 'power-up', typeIndex)
    pu.setScale(2.5).setVelocityY(55)
    pu.setData('type', POWERUP_TYPES[typeIndex])
    this.tweens.add({ targets:pu, angle:360, duration:1800, repeat:-1 })
    this.powerups.add(pu)
  }

  _applyPowerup (type) {
    if (this.activePowerupType && this.activePowerupType!=='shield') this._clearPowerup()
    this.activePowerupType = type
    this.powerupEndTime    = this.time.now + POWERUP_DURATION_MS
    switch (type) {
      case 'spread':     this.currentWeapon = 'spread'; break
      case 'shield':     this.shieldHP = 1; this._showShieldGraphics(); break
      case 'speed':      this.speedBoostActive = true; break
      case 'multiplier': this.scoreMultiplier = SCORE_MULTIPLIER; break
    }
    this.registry.set('activePowerup',  type)
    this.registry.set('powerupEndTime', this.powerupEndTime)
    soundManager.playPowerup()
    this.cameras.main.flash(120, 0, 200, 80)
  }

  _clearPowerup () {
    this.currentWeapon = 'basic'; this.speedBoostActive = false
    this.scoreMultiplier = 1;     this.activePowerupType = null
    this.registry.set('activePowerup', null); this.registry.set('powerupEndTime', 0)
  }

  _showShieldGraphics () {
    if (this.shieldGraphics) this.shieldGraphics.destroy()
    this.shieldGraphics = this.add.graphics()
    this.shieldGraphics.lineStyle(2, 0x4499ff, 0.85).strokeCircle(0, 0, 30)
    this.tweens.add({ targets:this.shieldGraphics, alpha:0.3, duration:450, yoyo:true, repeat:-1 })
  }

  _removeShield () {
    this.shieldHP = 0
    if (this.shieldGraphics) {
      this.tweens.add({ targets:this.shieldGraphics, alpha:0, duration:200,
        onComplete:()=>{ this.shieldGraphics?.destroy(); this.shieldGraphics=null } })
    }
    if (this.activePowerupType==='shield') {
      this.activePowerupType=null; this.registry.set('activePowerup',null)
    }
  }

  // ── Bullet firing ───────────────────────────────────────────────────────

  _firePlayerBullet () {
    const bx = this.player.x, by = this.player.y - 20
    if (this.currentWeapon === 'spread') {
      for (const angle of [-22, 0, 22]) {
        const b = this.physics.add.sprite(bx, by, 'crossed-fx')
        b.setScale(0.7).play('crossed-fly')
        const rad = Phaser.Math.DegToRad(angle - 90)
        b.setVelocity(Math.cos(rad)*BULLET_SPEED, Math.sin(rad)*BULLET_SPEED)
        this.playerBullets.add(b)
      }
    } else {
      const bolt = this.physics.add.sprite(bx, by, 'bolt-fx')
      bolt.setScale(0.55).play('bolt-fly').setVelocityY(-BULLET_SPEED)
      this.playerBullets.add(bolt)
      const laser = this.physics.add.sprite(bx, by-8, 'laser-bolts')
      laser.setScale(1.2).play('laser-anim').setVelocityY(-BULLET_SPEED-40)
      this.playerBullets.add(laser)
    }
    soundManager.playShoot()
  }

  _fireEnemyBullet (enemy) {
    const proj = this.physics.add.sprite(enemy.x, enemy.y+12, 'enemy-projectile')
    proj.setScale(1.6).play('enemy-proj-anim')
    const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y)
    this.physics.velocityFromAngle(
      Phaser.Math.RadToDeg(angle + Phaser.Math.FloatBetween(-0.18,0.18)),
      ENEMY_BULLET_SPEED, proj.body.velocity
    )
    this.enemyBullets.add(proj)
  }

  // ── Collision callbacks ─────────────────────────────────────────────────

  _onBulletHitEnemy (bullet, enemy) {
    if (!bullet.active || !enemy.active) return
    this._playHitFX(bullet.x, bullet.y)
    bullet.setActive(false).setVisible(false)
    this.playerBullets.remove(bullet, true, true)
    const hp = enemy.getData('health') - (bullet.getData('damage')||1)
    if (hp <= 0) this._onEnemyKilled(enemy)
    else { enemy.setData('health', hp); this.cameras.main.shake(55,0.003) }
  }

  _onEnemyBulletHitPlayer (bullet) {
    if (!bullet.active) return
    bullet.setActive(false).setVisible(false)
    this.enemyBullets.remove(bullet, true, true)
    this._damagePlayer()
  }

  _onEnemyHitPlayer (enemy) {
    if (!enemy.active) return
    this._onEnemyKilled(enemy)
    this._damagePlayer()
  }

  _onBulletHitAsteroid (bullet, asteroid) {
    if (!bullet.active || !asteroid.active) return
    bullet.setActive(false).setVisible(false)
    this.playerBullets.remove(bullet, true, true)
    const size = asteroid.getData('size')
    const x=asteroid.x, y=asteroid.y
    asteroid.setActive(false).setVisible(false)
    this.asteroids.remove(asteroid, true, true)
    if (size==='large') {
      this._spawnAsteroid('medium',x+rnd(-12,12),y,rnd(-60,60),rnd(40,80))
      this._spawnAsteroid('medium',x+rnd(-12,12),y,rnd(-60,60),rnd(40,80))
      this._playExplosion(x,y,'explode-b','explosion-b',0.55)
      soundManager.playExplosionSmall()
    } else if (size==='medium') {
      this._spawnAsteroid('small',x+rnd(-8,8),y,rnd(-50,50),rnd(50,90))
      this._spawnAsteroid('small',x+rnd(-8,8),y,rnd(-50,50),rnd(50,90))
      this._playExplosion(x,y,'explode-a','explosion-a',0.7)
      soundManager.playExplosionSmall()
    } else {
      this._playExplosion(x,y,'explode-small','explosion-small',1.5)
    }
  }

  _onPlayerHitAsteroid (player, asteroid) {
    if (!asteroid.active) return
    asteroid.setActive(false).setVisible(false)
    this.asteroids.remove(asteroid, true, true)
    this._playExplosion(asteroid.x, asteroid.y, 'explode-a','explosion-a',0.8)
    this._damagePlayer()
  }

  _onPlayerGetPowerup (player, powerup) {
    if (!powerup.active) return
    const type = powerup.getData('type')
    powerup.setActive(false).setVisible(false)
    this.powerups.remove(powerup, true, true)
    this._applyPowerup(type)
    this._playHitFX(powerup.x, powerup.y)
  }

  // ── Enemy killed ────────────────────────────────────────────────────────

  _onEnemyKilled (enemy) {
    const type  = enemy.getData('type')
    const score = (enemy.getData('score')||SCORE_SMALL) * this.scoreMultiplier
    this.registry.set('score', this.registry.get('score') + score)
    if (this.scoreMultiplier > 1) this._showFloatingScore(enemy.x, enemy.y, score)

    switch (type) {
      case 'enemy03':
        this._playExplosion(enemy.x,enemy.y,'explode-d','explosion-d',0.5)
        this._playExplosion(enemy.x,enemy.y,'explode-b','explosion-b',0.7)
        soundManager.playExplosionLarge(); break
      case 'medium':
        this._playExplosion(enemy.x,enemy.y,'explode-b','explosion-b',0.65)
        this._playExplosion(enemy.x+rnd(-10,10),enemy.y+rnd(-10,10),'enemy-explode-anim','enemy-explosion',0.45)
        soundManager.playExplosionSmall(); break
      case 'alien':
        this._playExplosion(enemy.x,enemy.y,'explode-ss','explosion-ss',0.9)
        this._playExplosion(enemy.x,enemy.y,'enemy-death-anim','enemy-death',0.7)
        soundManager.playExplosionSmall(); break
      default:
        this._playExplosion(enemy.x,enemy.y,'explode-a','explosion-a',0.8)
        this._playExplosion(enemy.x,enemy.y,'enemy-death-anim','enemy-death',0.7)
        soundManager.playExplosionSmall()
    }

    this._tryDropPowerup(enemy.x, enemy.y)
    enemy.setActive(false).setVisible(false)
    this.enemies.remove(enemy, true, true)

    this.waveEnemiesAlive--
    if (this.waveEnemiesAlive <= 0 && !this.waveComplete) {
      this.waveComplete = true
      this.time.delayedCall(1800, () => this._startWave(this.currentWave+1))
    }
  }

  _showFloatingScore (x, y, score) {
    const t = this.add.text(x, y, `+${score}`, {
      fontFamily:'"Press Start 2P", monospace', fontSize:'8px', color:'#ffdd00'
    }).setOrigin(0.5)
    this.tweens.add({ targets:t, y:y-30, alpha:0, duration:900, onComplete:()=>t.destroy() })
  }

  _stageClear () {
    this.gameEnding = true
    soundManager.stopMusic()
    if (this.player.active) this.player.setVelocity(0,0)
    const t = this.add.text(WIDTH/2,HEIGHT/2-20,'STAGE CLEAR!',{
      fontFamily:'"Press Start 2P", monospace',
      fontSize:'14px', color:'#ffff00', stroke:'#886600', strokeThickness:4
    }).setOrigin(0.5).setAlpha(0)
    const s = this.add.text(WIDTH/2,HEIGHT/2+10,`SCORE: ${this.registry.get('score')}`,{
      fontFamily:'"Press Start 2P", monospace', fontSize:'8px', color:'#00ffcc'
    }).setOrigin(0.5).setAlpha(0)
    this.tweens.add({ targets:[t,s], alpha:1, duration:600 })
    this.time.delayedCall(3000, ()=>this._endGame('clear'))
  }

  // ── Player damage ───────────────────────────────────────────────────────

  _damagePlayer () {
    if (this.invincible || this.gameEnding) return
    if (this.shieldHP > 0) {
      this._removeShield()
      this.cameras.main.shake(80, 0.006)
      this._playHitFX(this.player.x, this.player.y-10)
      return
    }
    this.invincible = true
    this.cameras.main.shake(140, 0.013)
    soundManager.playPlayerDeath()

    const lives = this.registry.get('lives') - 1
    this.registry.set('lives', lives)
    this._playExplosion(this.player.x,this.player.y,'explode-main','explosion-main',0.6)
    this._playExplosion(this.player.x,this.player.y,'explode-c','explosion-c',0.5)

    if (lives <= 0) {
      this.player.setActive(false).setVisible(false)
      this.thrustSprite.setVisible(false)
      this.gameEnding = true
      soundManager.stopMusic()
      this.time.delayedCall(1800, ()=>this._endGame('over'))
    } else {
      this.player.setActive(false).setVisible(false)
      this.thrustSprite.setVisible(false)
      this.time.delayedCall(1200, ()=>{
        if (this.gameEnding) return
        this.player.setPosition(WIDTH/2, HEIGHT-70).setVelocity(0,0)
        this.player.setActive(true).setVisible(true)
        this.thrustSprite.setVisible(true)
        this.tweens.add({
          targets:[this.player,this.thrustSprite], alpha:0, duration:80, yoyo:true, repeat:12,
          onComplete:()=>{ this.player.setAlpha(1); this.thrustSprite.setAlpha(1); this.invincible=false }
        })
      })
    }
  }

  // ── FX ──────────────────────────────────────────────────────────────────

  _playExplosion (x, y, animKey, textureKey, scale=1) {
    const exp = this.add.sprite(x, y, textureKey).setScale(scale)
    exp.play(animKey)
    exp.once('animationcomplete', ()=>exp.destroy())
  }

  _playHitFX (x, y) {
    const [tex, anim] = pick(HIT_SETS)
    const h = this.add.sprite(x, y, tex).setScale(0.85)
    h.play(anim)
    h.once('animationcomplete', ()=>h.destroy())
    const s = this.add.sprite(x+rnd(-8,8), y+rnd(-8,8), 'spark-fx').setScale(0.55)
    s.play('spark-anim')
    s.once('animationcomplete', ()=>s.destroy())
    soundManager.playHit()
  }

  // ── Enemy AI ────────────────────────────────────────────────────────────

  _updateEnemyMovement () {
    this.enemies.getChildren().forEach(enemy=>{
      if (!enemy.active) return
      const type = enemy.getData('type')
      const t    = (this.time.now - enemy.getData('spawnTime')) / 1000
      const spd  = enemy.getData('speed') || 60
      switch (type) {
        case 'small':
          enemy.setVelocityX(Math.sin(t*2.2)*90); enemy.setVelocityY(spd); break
        case 'medium': {
          const dx = this.player.x - enemy.x
          enemy.setVelocityX(Math.sin(t*1.1)*60 + dx*0.04)
          enemy.setVelocityY(spd*(enemy.y>80?0.6:1)); break
        }
        case 'alien':
          enemy.setVelocityX(Math.sin(t*3.5)*130); enemy.setVelocityY(spd*1.2); break
        case 'enemy03': {
          const dx03 = this.player.x - enemy.x
          const phase = t < 1.5 ? 1 : 0.3
          enemy.setVelocityX(dx03*0.05*phase)
          enemy.setVelocityY(t<1.5?spd:15); break
        }
      }
      if (enemy.y > HEIGHT+50 || enemy.x < -60 || enemy.x > WIDTH+60) {
        this.waveEnemiesAlive--
        this.enemies.remove(enemy, true, true)
        if (this.waveEnemiesAlive<=0 && !this.waveComplete) {
          this.waveComplete = true
          this.time.delayedCall(1800, ()=>this._startWave(this.currentWave+1))
        }
      }
    })
  }

  _updateEnemyShooting (time) {
    this.enemies.getChildren().forEach(enemy=>{
      if (!enemy.active) return
      const type  = enemy.getData('type')
      const delay = type==='enemy03'?1600 : type==='medium'?2200 : type==='alien'?2800 : 3800
      if (time - enemy.getData('lastShot') > delay + rnd(-500,500)) {
        enemy.setData('lastShot', time)
        this._fireEnemyBullet(enemy)
      }
    })
  }

  // ── Power-up timers ─────────────────────────────────────────────────────

  _updatePowerupTimers (time) {
    if (!this.activePowerupType || this.activePowerupType==='shield') return
    if (time > this.powerupEndTime) this._clearPowerup()
  }

  // ── Pause / end ─────────────────────────────────────────────────────────

  _openPause () {
    if (this.gameEnding) return
    this.scene.pause('GameScene')
    this.scene.pause('HUDScene')
    this.scene.launch('PauseScene')
  }

  _endGame (reason) {
    soundManager.stopMusic()
    this.scene.stop('HUDScene')
    this.scene.start('GameOverScene', {
      score:  this.registry.get('score'),
      wave:   this.currentWave + 1,
      reason
    })
  }

  // ── Update ──────────────────────────────────────────────────────────────

  update (time) {
    if (this.gameEnding) return

    this.bgBack.tilePositionY   -= 0.3
    this.bgFar.tilePositionY    -= 0.7
    this.bgStars.tilePositionY  -= 1.4
    this.bgPStars.tilePositionY -= 2.4
    this.planetDeco.y           += 0.25
    this.ringDeco.y             += 0.15

    if (this.player.active) {
      const left  = this.cursors.left.isDown  || this.wasd.A.isDown
      const right = this.cursors.right.isDown || this.wasd.D.isDown
      const up    = this.cursors.up.isDown    || this.wasd.W.isDown
      const down  = this.cursors.down.isDown  || this.wasd.S.isDown
      let vx=0, vy=0
      if (left) vx-=PLAYER_SPEED; if (right) vx+=PLAYER_SPEED
      if (up)   vy-=PLAYER_SPEED; if (down)  vy+=PLAYER_SPEED
      if (vx && vy) { vx*=0.707; vy*=0.707 }
      const spd = this.speedBoostActive ? 1.55 : 1
      this.player.setVelocity(vx*spd, vy*spd)
      this.thrustSprite.setPosition(this.player.x, this.player.y + this._shipCfg.thrustOffY)
      this.player.setRotation(Phaser.Math.Linear(this.player.rotation, vx*0.00036, 0.12))
      if (this.shieldGraphics) this.shieldGraphics.setPosition(this.player.x, this.player.y)

      if (this.fireKey.isDown && time - this.lastFireTime > FIRE_RATE) {
        this.lastFireTime = time
        this._firePlayerBullet()
      }
    }

    this._updateEnemyMovement()
    this._updateEnemyShooting(time)
    this._updatePowerupTimers(time)

    if (this.miniBoss?.active) this.miniBoss.update(time, this.player.x, this.player.y)
    if (this.boss?.active)     this.boss.update(time, this.player.x, this.player.y)

    // Cleanup
    this.playerBullets.getChildren().forEach(b=>{
      if (b.y<-40||b.x<-40||b.x>WIDTH+40) { b.setActive(false).setVisible(false); this.playerBullets.remove(b,true,true) }
    })
    this.enemyBullets.getChildren().forEach(b=>{
      if (b.y>HEIGHT+40||b.x<-40||b.x>WIDTH+40) { b.setActive(false).setVisible(false); this.enemyBullets.remove(b,true,true) }
    })
    this.asteroids.getChildren().forEach(a=>{ if(a.y>HEIGHT+50) this.asteroids.remove(a,true,true) })
    this.powerups.getChildren().forEach(p=>{ if(p.y>HEIGHT+30) this.powerups.remove(p,true,true) })
  }
}
