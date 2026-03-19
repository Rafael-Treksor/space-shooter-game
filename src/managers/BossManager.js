import Phaser from 'phaser'
import { WIDTH, BOSS_HP, CANNON_HP } from '../constants.js'

const SCALE     = 0.75
const TARGET_Y  = 110
// Offsets from bossX / bossY
const OFF = {
  thrustX: 0,   thrustY: 68,
  helmetX: 0,   helmetY: -42,
  cannonLX: -88, cannonLY: 12,
  cannonRX:  88, cannonRY: 12,
  raysX: 0,     raysY: 78
}

export class BossManager {
  constructor (scene, enemyBullets, onDeathCb, sound) {
    this.scene        = scene
    this.enemyBullets = enemyBullets
    this.onDeath      = onDeathCb
    this.sound        = sound

    this.hp           = BOSS_HP
    this.maxHp        = BOSS_HP
    this.cannonLHp    = CANNON_HP
    this.cannonRHp    = CANNON_HP
    this.phase        = 1
    this.active       = false
    this._dead        = false
    this.entryDone    = false

    this.bossX        = WIDTH / 2
    this.bossY        = -120

    this.body         = null
    this.thrust       = null
    this.helmet       = null
    this.cannonL      = null
    this.cannonR      = null
    this.raysSprite   = null

    this.lastShot     = 0
    this.lastRay      = 0
    this.raysActive   = false
    this._hitboxes    = null
    this._moveDir     = 1
    this._moveTarget  = WIDTH * 0.75
  }

  spawn () {
    const scene = this.scene
    const cx    = this.bossX
    const sy    = this.bossY

    // ── Create all parts ────────────────────────────────────────────
    this.thrust = scene.add.sprite(cx + OFF.thrustX, sy + OFF.thrustY, 'boss-thrust')
    this.thrust.setScale(SCALE).play('boss-thrust-anim')

    this.body = scene.physics.add.sprite(cx, sy, 'boss-body')
    this.body.setScale(SCALE).play('boss-body-anim')
    this.body.body.setSize(120, 90).setOffset(36, 27)
    this.body.setImmovable(true)

    this.helmet = scene.add.image(cx + OFF.helmetX, sy + OFF.helmetY, 'boss-helmet')
    this.helmet.setScale(SCALE)

    this.cannonL = scene.physics.add.image(cx + OFF.cannonLX, sy + OFF.cannonLY, 'boss-cannon-left')
    this.cannonL.setScale(SCALE)
    this.cannonL.body.setSize(28, 28)
    this.cannonL.setData('hp', this.cannonLHp)

    this.cannonR = scene.physics.add.image(cx + OFF.cannonRX, sy + OFF.cannonRY, 'boss-cannon-right')
    this.cannonR.setScale(SCALE)
    this.cannonR.body.setSize(28, 28)
    this.cannonR.setData('hp', this.cannonRHp)

    this.raysSprite = scene.add.sprite(cx + OFF.raysX, sy + OFF.raysY, 'boss-rays')
    this.raysSprite.setScale(SCALE).setOrigin(0.5, 0).setVisible(false)

    // ── Hitbox group ────────────────────────────────────────────────
    this._hitboxes = scene.physics.add.group()
    this._hitboxes.add(this.body)
    this._hitboxes.add(this.cannonL)
    this._hitboxes.add(this.cannonR)

    // ── Registry ────────────────────────────────────────────────────
    scene.registry.set('bossHp',    this.hp)
    scene.registry.set('bossMaxHp', this.maxHp)
    scene.registry.set('bossActive', true)

    // ── Entry tween ─────────────────────────────────────────────────
    scene.tweens.add({
      targets: this,
      bossY: TARGET_Y,
      duration: 2200,
      ease: 'Power2.easeOut',
      onUpdate: () => this._syncParts(),
      onComplete: () => {
        this.entryDone = true
        this.active    = true
      }
    })

    this.sound.startBossMusic()
  }

  getHitboxGroup () { return this._hitboxes }

  onBulletHit (bullet, target) {
    if (this._dead || !bullet.active || !target.active) return

    this.scene._playHitFX(bullet.x, bullet.y)
    bullet.setActive(false).setVisible(false)
    this.scene.playerBullets.remove(bullet, true, true)

    this.scene.cameras.main.shake(70, 0.005)
    this.sound.playBossHit()

    if (target === this.cannonL && this.cannonL.active) {
      this._hitCannon('L')
    } else if (target === this.cannonR && this.cannonR.active) {
      this._hitCannon('R')
    } else {
      // Body hit
      const dmg = bullet.getData('damage') || 1
      this.hp  -= dmg
      this.scene.registry.set('bossHp', Math.max(0, this.hp))
      this._checkPhase()
      if (this.hp <= 0) this._die()
    }
  }

  _hitCannon (side) {
    if (side === 'L') {
      this.cannonLHp--
      if (this.cannonLHp <= 0) this._destroyCannon('L')
    } else {
      this.cannonRHp--
      if (this.cannonRHp <= 0) this._destroyCannon('R')
    }
  }

  _destroyCannon (side) {
    const target = side === 'L' ? this.cannonL : this.cannonR
    if (!target.active) return

    this.scene._playExplosion(target.x, target.y, 'explode-f', 'explosion-f', 0.9)
    this.scene._playExplosion(target.x, target.y, 'explode-ss','explosion-ss', 0.8)
    this.sound.playCannonDestroyed()
    this.scene.cameras.main.shake(150, 0.01)
    target.setActive(false).setVisible(false)
    this._hitboxes.remove(target, false)
    this.scene.registry.set('score', this.scene.registry.get('score') + 1500)
  }

  _checkPhase () {
    const pct = this.hp / this.maxHp
    const newPhase = pct > 0.6 ? 1 : pct > 0.3 ? 2 : 3
    if (newPhase !== this.phase) {
      this.phase = newPhase
      this.sound.playBossPhase()
      // Phase-change flash
      const flash = [this.body, this.helmet, this.cannonL, this.cannonR]
        .filter(s => s && s.active)
      this.scene.tweens.add({
        targets: flash, alpha: 0, duration: 80, yoyo: true, repeat: 5,
        onComplete: () => flash.forEach(s => s.setAlpha(1))
      })
    }
  }

  _die () {
    if (this._dead) return
    this._dead = true
    this.active = false

    this.scene.registry.set('bossActive', false)
    this.sound.playBossDeath()
    this.sound.stopMusic()
    this.scene.cameras.main.shake(400, 0.02)

    const parts = [this.body, this.thrust, this.helmet, this.cannonL, this.cannonR, this.raysSprite]
    // Chain of explosions
    for (let i = 0; i < 10; i++) {
      this.scene.time.delayedCall(i * 160, () => {
        const cx = this.bossX + Phaser.Math.Between(-50, 50)
        const cy = this.bossY + Phaser.Math.Between(-40, 40)
        const anim = Phaser.Math.RND.pick(['explode-d','explode-c','explode-b','explode-f','explode-g'])
        const tex  = anim.replace('explode-', 'explosion-')
        this.scene._playExplosion(cx, cy, anim, tex, 0.6)
      })
    }

    this.scene.time.delayedCall(500, () => {
      parts.forEach(p => p && p.setVisible(false))
      this._hitboxes.clear(true, true)
    })

    this.scene.registry.set('score', this.scene.registry.get('score') + 10000)

    this.scene.time.delayedCall(2000, () => {
      if (this.onDeath) this.onDeath()
    })
  }

  update (time, playerX, playerY) {
    if (!this.entryDone || this._dead) return
    this._movePattern(time)
    this._attackPattern(time, playerX, playerY)
    this._syncParts()
  }

  _movePattern (time) {
    const speed = this.phase === 3 ? 1.8 : this.phase === 2 ? 1.1 : 0.6
    this.bossX += this._moveDir * speed

    if (this.bossX > WIDTH - 55) { this._moveDir = -1; this._newMoveTarget() }
    if (this.bossX < 55)          { this._moveDir =  1; this._newMoveTarget() }

    // Phase 2+: slight vertical dip toward player
    if (this.phase >= 2) {
      const targetY = TARGET_Y + (this.phase === 3 ? 20 : 10)
      this.bossY = Phaser.Math.Linear(this.bossY, targetY, 0.01)
    }
  }

  _newMoveTarget () {
    this._moveTarget = Phaser.Math.Between(55, WIDTH - 55)
  }

  _attackPattern (time, playerX, playerY) {
    const fireRate = this.phase === 3 ? 700 : this.phase === 2 ? 1100 : 1700

    if (time - this.lastShot > fireRate) {
      this.lastShot = time
      this._fireBolts(playerX, playerY)
    }

    // Phase 2+: ray attack
    if (this.phase >= 2) {
      const rayRate = this.phase === 3 ? 3500 : 5500
      if (time - this.lastRay > rayRate) {
        this.lastRay = time
        this._doRayAttack()
      }
    }
  }

  _fireBolts (playerX, playerY) {
    const shots = this.phase === 3 ? 5 : this.phase === 2 ? 3 : 2
    const cannons = []
    if (this.cannonL.active) cannons.push(this.cannonL)
    if (this.cannonR.active) cannons.push(this.cannonR)
    if (cannons.length === 0) cannons.push(this.body) // fire from body if no cannons

    cannons.forEach(cannon => {
      const baseAngle = Phaser.Math.Angle.Between(cannon.x, cannon.y, playerX, playerY)
      for (let i = 0; i < shots; i++) {
        const spread = (i - Math.floor(shots / 2)) * 0.2
        this.scene.time.delayedCall(i * 80, () => {
          if (this._dead) return
          const bolt = this.scene.physics.add.sprite(cannon.x, cannon.y + 20, 'boss-bolt')
          bolt.setScale(3).play('boss-bolt-fly')
          this.scene.physics.velocityFromAngle(
            Phaser.Math.RadToDeg(baseAngle + spread), 180, bolt.body.velocity
          )
          this.enemyBullets.add(bolt)
        })
      }
    })
    this.sound.playShoot()
  }

  _doRayAttack () {
    if (this._dead) return
    this.raysSprite.setVisible(true).play('boss-rays-anim')

    this.scene.cameras.main.flash(100, 255, 50, 50, true)

    // Damage player if in ray zone (within 32px of boss x)
    this.scene.time.addEvent({
      delay: 200, repeat: 9,
      callback: () => {
        if (this._dead || !this.scene.player.active) return
        const dist = Math.abs(this.scene.player.x - this.bossX)
        if (dist < 32) this.scene._damagePlayer()
      }
    })

    this.scene.time.delayedCall(2000, () => {
      if (!this._dead) this.raysSprite.setVisible(false)
    })
  }

  _syncParts () {
    const x = this.bossX, y = this.bossY
    if (this.body)       { this.body.x    = x;              this.body.y    = y }
    if (this.thrust)     { this.thrust.x  = x + OFF.thrustX; this.thrust.y = y + OFF.thrustY }
    if (this.helmet)     { this.helmet.x  = x + OFF.helmetX; this.helmet.y = y + OFF.helmetY }
    if (this.cannonL?.active) { this.cannonL.x = x + OFF.cannonLX; this.cannonL.y = y + OFF.cannonLY }
    if (this.cannonR?.active) { this.cannonR.x = x + OFF.cannonRX; this.cannonR.y = y + OFF.cannonRY }
    if (this.raysSprite) { this.raysSprite.x = x + OFF.raysX; this.raysSprite.y = y + OFF.raysY }
  }

  destroy () {
    [this.body, this.thrust, this.helmet, this.cannonL, this.cannonR, this.raysSprite]
      .forEach(s => s?.destroy())
  }
}
