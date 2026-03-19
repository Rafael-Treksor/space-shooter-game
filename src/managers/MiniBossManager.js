import Phaser from 'phaser'
import { WIDTH, MINI_BOSS_HP } from '../constants.js'

const SCALE = 0.72

export class MiniBossManager {
  constructor (scene, enemyBullets, onDeathCb, sound) {
    this.scene        = scene
    this.enemyBullets = enemyBullets
    this.onDeath      = onDeathCb
    this.sound        = sound
    this.active       = false
    this.hp           = MINI_BOSS_HP
    this.bossX        = WIDTH + 80
    this.bossY        = 90
    this.lastShot     = 0
    this.sprite       = null
    this.escort       = null       // bipedal unit escort
    this.entryDone    = false
    this._dead        = false
    this._hitboxes    = null
  }

  spawn () {
    this.active  = true
    this.hp      = MINI_BOSS_HP
    this._dead   = false

    const scene = this.scene

    // Mech unit (main mini-boss)
    this.sprite = scene.physics.add.sprite(WIDTH + 80, this.bossY, 'mech-unit')
    this.sprite.setScale(SCALE).play('mech-fly')
    this.sprite.body.setSize(65, 55).setOffset(16, 12)
    this.sprite.setData('miniBoss', true)

    // Bipedal escort
    this.escort = scene.physics.add.sprite(WIDTH + 80 + 75, this.bossY + 20, 'bipedal-unit')
    this.escort.setScale(0.65).play('bipedal-fly')
    this.escort.body.setSize(50, 45).setOffset(15, 9)
    this.escort.setData('miniBossEscort', true)

    // Entry tween
    scene.tweens.add({
      targets: [this.sprite, this.escort],
      x: (target) => target === this.sprite ? WIDTH / 2 : WIDTH / 2 + 68,
      duration: 1800, ease: 'Power2.easeOut',
      onComplete: () => { this.entryDone = true }
    })

    // Collect the physics bodies for player-bullet collision
    this._hitboxes = scene.physics.add.group()
    this._hitboxes.add(this.sprite)
    this._hitboxes.add(this.escort)
  }

  getHitboxGroup () { return this._hitboxes }

  onBulletHit (bullet, target) {
    if (this._dead) return
    if (!bullet.active || !target.active) return

    this.scene._playHitFX(bullet.x, bullet.y)
    bullet.setActive(false).setVisible(false)
    this.scene.playerBullets.remove(bullet, true, true)

    if (target === this.escort && this.escort.active) {
      this.escort.setActive(false).setVisible(false)
      this._hitboxes.remove(this.escort, true, true)
      this.scene._playExplosion(this.escort.x, this.escort.y, 'explode-b', 'explosion-b', 0.65)
      this.sound.playExplosionSmall()
    } else {
      this.hp--
      this.sound.playBossHit()
      this.scene.cameras.main.shake(50, 0.004)
      if (this.hp <= 0) this._die()
    }
  }

  _die () {
    if (this._dead) return
    this._dead  = true
    this.active = false

    const scene = this.scene
    this.sound.playExplosionLarge()
    scene.cameras.main.shake(200, 0.015)

    // Multi-explosion sequence
    for (let i = 0; i < 5; i++) {
      scene.time.delayedCall(i * 130, () => {
        scene._playExplosion(
          this.sprite.x + Phaser.Math.Between(-30, 30),
          this.sprite.y + Phaser.Math.Between(-20, 20),
          'explode-d', 'explosion-d', 0.5
        )
      })
    }
    scene._playExplosion(this.sprite.x, this.sprite.y, 'explode-c', 'explosion-c', 0.55)

    this.sprite.setActive(false).setVisible(false)
    this._hitboxes.clear(true, true)

    // Award score
    scene.registry.set('score', scene.registry.get('score') + 3000)

    // Drop guaranteed power-up
    scene._tryDropPowerup(this.sprite.x, this.sprite.y, true)

    scene.time.delayedCall(800, () => {
      if (this.onDeath) this.onDeath()
    })
  }

  update (time, playerX, playerY) {
    if (!this.active || this._dead) return

    if (this.entryDone) {
      // Left-right patrol
      const t    = time / 1000
      const newX = WIDTH / 2 + Math.sin(t * 0.9) * (WIDTH / 2 - 50)
      this.sprite.x = newX
      if (this.escort.active) this.escort.x = newX + 68

      // 3-way spread shot
      if (time - this.lastShot > 1800) {
        this.lastShot = time
        for (const angle of [-18, 0, 18]) {
          const proj = this.scene.physics.add.sprite(this.sprite.x, this.sprite.y + 30, 'enemy-projectile')
          proj.setScale(1.8).play('enemy-proj-anim')
          const rad = Phaser.Math.DegToRad(angle + 90)
          proj.setVelocity(Math.cos(rad) * 160, Math.sin(rad) * 160)
          this.enemyBullets.add(proj)
        }
        this.sound.playShoot()
      }
    }
  }

  destroy () {
    if (this.sprite) this.sprite.destroy()
    if (this.escort) this.escort.destroy()
  }
}
