// Procedural chiptune sound manager using Web Audio API

export class SoundManager {
  constructor () {
    this.ctx         = null
    this.masterGain  = null
    this.musicGain   = null
    this.sfxGain     = null
    this._nextMusic  = null
    this._musicLoop  = null
  }

  /** Must be called after a user gesture (click / keypress) */
  init () {
    if (this.ctx) return
    this.ctx        = new (window.AudioContext || window.webkitAudioContext)()
    this.masterGain = this.ctx.createGain(); this.masterGain.gain.value = 0.5
    this.masterGain.connect(this.ctx.destination)

    this.musicGain  = this.ctx.createGain(); this.musicGain.gain.value = 0.28
    this.musicGain.connect(this.masterGain)

    this.sfxGain    = this.ctx.createGain(); this.sfxGain.gain.value = 0.7
    this.sfxGain.connect(this.masterGain)
  }

  // ── SFX ────────────────────────────────────────────────────────────────

  playShoot () {
    this._tone(880, 'square', 0.07, 0, 0.09, -0.55)
    this._tone(440, 'square', 0.04, 0, 0.07, -0.4)
  }

  playHit () {
    this._noise(0.18, 0.06)
    this._tone(220, 'square', 0.08, 0, 0.05, -0.5)
  }

  playExplosionSmall () {
    this._noise(0.35, 0.18)
    this._tone(100, 'sawtooth', 0.15, 0, 0.15, -0.6)
  }

  playExplosionLarge () {
    this._noise(0.6, 0.4)
    this._tone(80,  'sawtooth', 0.25, 0, 0.3,  -0.7)
    this._tone(160, 'square',   0.12, 0, 0.2,  -0.8)
  }

  playPowerup () {
    const notes = [523, 659, 784, 1047]
    notes.forEach((f, i) =>
      this._tone(f, 'square', 0.14, 0, 0.09, 0, 0.06 * i)
    )
  }

  playBossHit () {
    this._noise(0.3, 0.1)
    this._tone(110, 'square', 0.3, 0, 0.18, -0.3)
  }

  playBossPhase () {
    const notes = [200, 150, 100, 80]
    notes.forEach((f, i) =>
      this._tone(f, 'sawtooth', 0.25, 0, 0.18, -0.2, 0.1 * i)
    )
  }

  playBossDeath () {
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        this._noise(0.7, 0.45)
        this._tone(80 + i * 30, 'sawtooth', 0.3, 0, 0.35, -0.5)
      }, i * 180)
    }
  }

  playCannonDestroyed () {
    this._noise(0.4, 0.25)
    this._tone(150, 'sawtooth', 0.2, 0, 0.2, -0.4)
  }

  playPlayerDeath () {
    this._noise(0.5, 0.5)
    this._tone(220, 'sawtooth', 0.2, 0, 0.4, -0.9)
  }

  playWarning () {
    this._tone(880, 'square', 0.15, 0, 0.08)
    setTimeout(() => this._tone(1100, 'square', 0.15, 0, 0.08), 150)
    setTimeout(() => this._tone(880,  'square', 0.15, 0, 0.08), 300)
  }

  // ── Music ───────────────────────────────────────────────────────────────

  startGameMusic () {
    if (!this.ctx) return
    this._stopMusic()
    const BEAT   = 60 / 125        // sec per beat at 125 BPM
    const melody = [
      784, 0,   784, 659,   784, 0,   523, 0,
      698, 0,   698, 587,   698, 0,   440, 0,
      784, 0,   880, 0,     784, 659, 523, 0,
      587, 523, 440, 0,     392, 0,   0,   0
    ]
    const bass = [
      196, 0, 0, 0,  196, 0, 0, 0,
      175, 0, 0, 0,  175, 0, 0, 0,
      196, 0, 0, 0,  220, 0, 0, 0,
      175, 0, 0, 0,  147, 0, 0, 0
    ]
    this._loopPattern(melody, bass, BEAT)
  }

  startBossMusic () {
    if (!this.ctx) return
    this._stopMusic()
    const BEAT   = 60 / 160
    const melody = [
      440, 494, 440, 0,   392, 349, 330, 0,
      392, 440, 494, 523, 494, 0,   440, 0,
      440, 494, 523, 587, 523, 0,   494, 440,
      392, 349, 330, 0,   294, 0,   0,   0
    ]
    const bass = [
      110, 0, 0, 0,  98,  0, 0, 0,
      110, 0, 0, 0,  131, 0, 0, 0,
      110, 0, 0, 0,  131, 0, 0, 0,
      98,  0, 0, 0,  88,  0, 0, 0
    ]
    this._loopPattern(melody, bass, BEAT)
  }

  stopMusic () { this._stopMusic() }

  // ── Internal ────────────────────────────────────────────────────────────

  _loopPattern (melody, bass, beat) {
    const schedule = (startTime) => {
      melody.forEach((f, i) => {
        if (f) this._musicNote(f * 2, 'square',   0.14, startTime + i * beat, beat * 0.72)
      })
      bass.forEach((f, i) => {
        if (f) this._musicNote(f,     'sawtooth', 0.10, startTime + i * beat, beat * 0.88)
      })
      const dur = melody.length * beat
      this._nextMusic = setTimeout(() => schedule(startTime + dur), (dur - 0.4) * 1000)
    }
    schedule(this.ctx.currentTime + 0.05)
  }

  _stopMusic () {
    clearTimeout(this._nextMusic)
    this._nextMusic = null
  }

  _musicNote (freq, type, gain, startTime, dur) {
    if (!this.ctx) return
    const osc = this.ctx.createOscillator()
    const env = this.ctx.createGain()
    osc.connect(env); env.connect(this.musicGain)
    osc.type = type; osc.frequency.value = freq
    env.gain.setValueAtTime(gain, startTime)
    env.gain.exponentialRampToValueAtTime(0.001, startTime + dur)
    osc.start(startTime); osc.stop(startTime + dur)
  }

  _tone (freq, type, gain, attack, decay, bend = 0, delay = 0) {
    if (!this.ctx) return
    const t   = this.ctx.currentTime + delay
    const osc = this.ctx.createOscillator()
    const env = this.ctx.createGain()
    osc.connect(env); env.connect(this.sfxGain)
    osc.type = type; osc.frequency.setValueAtTime(freq, t)
    if (bend) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq * (1 + bend)), t + attack + decay)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(gain, t + attack + 0.001)
    env.gain.exponentialRampToValueAtTime(0.001, t + attack + decay)
    osc.start(t); osc.stop(t + attack + decay + 0.01)
  }

  _noise (gain, dur) {
    if (!this.ctx) return
    const len    = Math.ceil(this.ctx.sampleRate * dur)
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
    const data   = buffer.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const src = this.ctx.createBufferSource()
    const env = this.ctx.createGain()
    src.buffer = buffer; src.connect(env); env.connect(this.sfxGain)
    env.gain.setValueAtTime(gain, this.ctx.currentTime)
    env.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur)
    src.start(); src.stop(this.ctx.currentTime + dur)
  }
}

export const soundManager = new SoundManager()
