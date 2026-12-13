/**
 * Original procedural sound, synthesised with the Web Audio API.
 * No recordings are used. Sound is never needed to understand the game.
 */

type Bed = 'city' | 'winter' | 'night' | 'quiet'

class Sound {
  ctx: AudioContext | null = null
  master: GainNode | null = null
  music: GainNode | null = null
  amb: GainNode | null = null
  sfx: GainNode | null = null
  private noise: AudioBuffer | null = null
  private bedNodes: AudioNode[] = []
  private bed: Bed | null = null
  private musicTimer: number | null = null
  volume = Number(localStorage.getItem('aporia:vol') ?? '0.7')
  muted = localStorage.getItem('aporia:mute') === '1'

  /** Must be called from a user gesture. */
  start() {
    if (this.ctx) {
      void this.ctx.resume()
      return
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.connect(ctx.destination)
    this.music = ctx.createGain()
    this.amb = ctx.createGain()
    this.sfx = ctx.createGain()
    this.music.gain.value = 0.32
    this.amb.gain.value = 0.55
    this.sfx.gain.value = 0.6
    for (const g of [this.music, this.amb, this.sfx]) g.connect(this.master)
    const len = ctx.sampleRate * 2
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = this.noise.getChannelData(0)
    let b = 0
    for (let k = 0; k < len; k++) {
      // brown-ish noise
      b = (b + (Math.random() * 2 - 1) * 0.02) / 1.02
      d[k] = b * 3.5
    }
    this.applyVolume()
    this.startMusic()
  }

  applyVolume() {
    if (!this.master || !this.ctx) return
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.2)
    localStorage.setItem('aporia:vol', String(this.volume))
    localStorage.setItem('aporia:mute', this.muted ? '1' : '0')
  }

  setVolume(v: number) {
    this.volume = v
    this.applyVolume()
  }

  stopMusic() {
    if (this.musicTimer !== null) window.clearTimeout(this.musicTimer)
    this.musicTimer = null
  }

  toggleMute() {
    this.muted = !this.muted
    this.applyVolume()
    return this.muted
  }

  private noiseSource(freq: number, q: number, gain: number, type: BiquadFilterType = 'lowpass') {
    const ctx = this.ctx!
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    src.loop = true
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    const g = ctx.createGain()
    g.gain.value = gain
    src.connect(f).connect(g).connect(this.amb!)
    src.start()
    return { src, f, g }
  }

  setBed(bed: Bed) {
    if (!this.ctx || this.bed === bed) return
    this.bed = bed
    const t = this.ctx.currentTime
    for (const n of this.bedNodes) {
      if (n instanceof GainNode) n.gain.setTargetAtTime(0, t, 0.8)
    }
    const old = this.bedNodes
    setTimeout(() => old.forEach((n) => (n instanceof AudioBufferSourceNode ? n.stop() : null)), 4000)
    this.bedNodes = []
    if (bed === 'quiet') return
    // the sea: slow swells of filtered noise
    const sea = this.noiseSource(bed === 'winter' ? 380 : 520, 0.6, 0)
    const lfo = this.ctx.createOscillator()
    lfo.frequency.value = 0.09
    const lg = this.ctx.createGain()
    lg.gain.value = 0.12
    lfo.connect(lg).connect(sea.g.gain)
    lfo.start()
    sea.g.gain.setTargetAtTime(bed === 'night' ? 0.16 : 0.22, t, 1.5)
    // wind
    const wind = this.noiseSource(bed === 'winter' ? 900 : 1400, bed === 'winter' ? 3 : 1.2, 0, 'bandpass')
    wind.g.gain.setTargetAtTime(bed === 'winter' ? 0.2 : 0.05, t, 2)
    const wl = this.ctx.createOscillator()
    wl.frequency.value = 0.05
    const wg = this.ctx.createGain()
    wg.gain.value = bed === 'winter' ? 500 : 300
    wl.connect(wg).connect(wind.f.frequency)
    wl.start()
    this.bedNodes.push(sea.src, sea.g, lfo, wind.src, wind.g, wl)
    // a murmur of voices in the city by day
    if (bed === 'city') {
      const m = this.noiseSource(320, 4, 0, 'bandpass')
      m.g.gain.setTargetAtTime(0.05, t, 2)
      this.bedNodes.push(m.src, m.g)
    }
  }

  /** A slow, modal drone with a plucked melody: Dorian on D, nothing borrowed. */
  private startMusic() {
    const ctx = this.ctx!
    const scale = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15]
    const root = 146.83 // D3
    const drone = (f: number, g: number) => {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = f
      const gg = ctx.createGain()
      gg.gain.value = g
      o.connect(gg).connect(this.music!)
      o.start()
    }
    drone(root / 2, 0.09)
    drone((root / 2) * 1.5, 0.04)
    let step = 0
    const tick = () => {
      const t = ctx.currentTime
      if (Math.random() < 0.62) {
        const deg = scale[Math.floor((Math.sin(step * 1.7) * 0.5 + 0.5) * scale.length) % scale.length]
        this.pluck(root * Math.pow(2, deg / 12), t, 0.12)
        if (step % 4 === 0) this.pluck(root * Math.pow(2, (deg - 12) / 12), t + 0.02, 0.08)
      }
      step++
      this.musicTimer = window.setTimeout(tick, 900 + Math.random() * 900)
    }
    tick()
  }

  private pluck(f: number, t: number, g: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    o.type = 'triangle'
    o.frequency.value = f
    const o2 = ctx.createOscillator()
    o2.type = 'sine'
    o2.frequency.value = f * 2.003
    const gg = ctx.createGain()
    gg.gain.setValueAtTime(0, t)
    gg.gain.linearRampToValueAtTime(g, t + 0.01)
    gg.gain.exponentialRampToValueAtTime(0.0001, t + 2.6)
    const f2 = ctx.createBiquadFilter()
    f2.type = 'lowpass'
    f2.frequency.value = 1800
    o.connect(f2)
    o2.connect(f2)
    f2.connect(gg).connect(this.music!)
    o.start(t)
    o2.start(t)
    o.stop(t + 2.8)
    o2.stop(t + 2.8)
  }

  step(run: boolean, snow = false) {
    const ctx = this.ctx
    if (!ctx || !this.noise) return
    const t = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = snow ? 900 : 260 + Math.random() * 120
    f.Q.value = snow ? 0.7 : 1.5
    const g = ctx.createGain()
    g.gain.setValueAtTime(run ? 0.5 : 0.32, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + (snow ? 0.18 : 0.09))
    src.connect(f).connect(g).connect(this.sfx!)
    src.start(t, Math.random())
    src.stop(t + 0.2)
  }

  bell(n = 1) {
    const ctx = this.ctx
    if (!ctx) return
    for (let k = 0; k < n; k++) {
      const t = ctx.currentTime + k * 1.4
      for (const [ratio, g] of [
        [1, 0.22],
        [2.4, 0.1],
        [3.01, 0.07],
        [4.2, 0.04],
      ]) {
        const o = ctx.createOscillator()
        o.frequency.value = 220 * ratio
        const gg = ctx.createGain()
        gg.gain.setValueAtTime(g, t)
        gg.gain.exponentialRampToValueAtTime(0.0001, t + 4)
        o.connect(gg).connect(this.sfx!)
        o.start(t)
        o.stop(t + 4.2)
      }
    }
  }

  paper() {
    const ctx = this.ctx
    if (!ctx || !this.noise) return
    const t = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const f = ctx.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 2400
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.25, t + 0.05)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
    src.connect(f).connect(g).connect(this.sfx!)
    src.start(t)
    src.stop(t + 0.4)
  }

  chime(up = true) {
    const ctx = this.ctx
    if (!ctx) return
    const t = ctx.currentTime
    ;(up ? [587, 880] : [440, 330]).forEach((f, k) => this.pluck(f, t + k * 0.12, 0.12))
  }

  thud() {
    const ctx = this.ctx
    if (!ctx) return
    const t = ctx.currentTime
    const o = ctx.createOscillator()
    o.frequency.setValueAtTime(110, t)
    o.frequency.exponentialRampToValueAtTime(40, t + 0.3)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.5, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4)
    o.connect(g).connect(this.sfx!)
    o.start(t)
    o.stop(t + 0.45)
  }
}

export const sound = new Sound()
