/** Procedural ambience. All timing here is on the audio clock, even at high simulation speeds. */
export interface SoundScene {
  altitude: number
  daylight: number
  wind: number
  weather: string
  era: number
  population: number
  riverDistance: number
  paused: boolean
}

const unit = (v: number) => Math.max(0, Math.min(1, v))
const ease = (v: number) => { const t = unit(v); return t * t * (3 - 2 * t) }
const fade = (p: AudioParam, target: number, t: number, tau = .24) =>
  p.setTargetAtTime(target, t, tau)

type Layer = { level: GainNode; filter: BiquadFilterNode }

/** One reusable stereo noise buffer drives the wind, water, rain, footsteps and tools. */
class Mixer {
  readonly ctx: AudioContext
  readonly master: GainNode
  private readonly ground: GainNode
  private readonly orbit: GainNode
  private readonly noise: AudioBuffer
  private readonly wind: Layer
  private readonly leaves: Layer
  private readonly water: Layer
  private readonly rain: Layer
  private readonly town: Layer
  private nextBird = .6
  private nextWater = .8
  private nextWalk = 2
  private nextWork = 3
  private nextBell = 9
  private nextThunder = 4
  private nextChord = 0
  private phrase = 0
  private last = -1
  private seed = 381

  constructor(ctx: AudioContext) {
    this.ctx = ctx
    this.master = this.bus(ctx.destination)
    this.ground = this.bus(this.master)
    this.orbit = this.bus(this.master)
    this.noise = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * 3.7), ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const samples = this.noise.getChannelData(c)
      for (let i = 0; i < samples.length; i++) samples[i] = this.random(-1, 1)
    }
    this.wind = this.bed(245, .72, .81, 540)
    this.leaves = this.bed(1950, .62, .64)
    this.water = this.bed(1150, .72, 1.19)
    this.rain = this.bed(4100, .62, 1.37)
    // Sparse, decaying drops break up the continuous fine spray of rain.
    const savedSeed = this.seed
    // Generate this narrow-band layer at 16 kHz to keep the user's first toggle fast.
    const drops = ctx.createBuffer(2, Math.floor(16000 * 4.33), 16000)
    for (let c = 0; c < 2; c++) {
      const data = drops.getChannelData(c)
      const noise = this.noise.getChannelData(c)
      for (let j = 0; j < 480; j++) {
        const offset = Math.floor(this.random(0, data.length))
        const f = this.random(680, 4500) * 2 * Math.PI / drops.sampleRate
        const step = 2 * Math.cos(f)
        let wave = 0, prev = -Math.sin(f)
        let level = this.random(.05, .82) ** 2
        const damping = Math.exp(-this.random(190, 610) / drops.sampleRate)
        for (let k = 0; level > .001 && k + offset < data.length; k++) {
          data[k + offset] += level * (wave + .6 * noise[(k + offset) % noise.length])
          const next = step * wave - prev
          prev = wave
          wave = next
          level *= damping
        }
      }
    }
    const scatter = ctx.createBufferSource()
    scatter.buffer = drops
    scatter.loop = true
    scatter.connect(this.rain.level)
    scatter.start()
    this.seed = savedSeed

    this.town = this.bed(132, .9, .51, 350)

    // Subdued, asymmetric echoes give the pitched sounds depth without a recorded reverb.
    for (const [source, delay, wet, pan] of [
      [this.ground, .137, .082, -.62], [this.ground, .224, .046, .58],
      [this.orbit, .58, .29, .76], [this.orbit, .92, .22, -.74],
    ] as const) {
      const line = ctx.createDelay(1)
      line.delayTime.value = delay
      const low = ctx.createBiquadFilter()
      low.frequency.value = 1950
      const mix = ctx.createGain()
      mix.gain.value = wet
      const stereo = ctx.createStereoPanner()
      stereo.pan.value = pan
      source.connect(line).connect(low).connect(mix).connect(stereo).connect(this.master)
      if (source === this.orbit) mix.connect(line)
    }
  }

  private random(lo: number, hi: number) {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return lo + (hi - lo) * this.seed / 4294967296
  }

  private bus(destination: AudioNode) {
    const g = this.ctx.createGain()
    g.gain.value = 0
    g.connect(destination)
    return g
  }

  private bed(hz: number, q: number, rate: number, cut = 0): Layer {
    const level = this.bus(this.ground)
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = q
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    src.loop = true
    src.playbackRate.value = rate
    src.connect(filter)
    if (cut) {
      const low = this.ctx.createBiquadFilter()
      low.frequency.value = cut
      filter.connect(low).connect(level)
    } else filter.connect(level)
    src.start(0, this.random(0, 3))
    return {level, filter}
  }

  private envelope(target: AudioNode, time: number, attack: number, length: number, volume: number, pan: number) {
    const stereo = this.ctx.createStereoPanner()
    stereo.pan.value = pan
    stereo.connect(target)
    const g = this.bus(stereo)
    g.gain.setValueAtTime(0, time)
    g.gain.linearRampToValueAtTime(volume, time + attack)
    g.gain.exponentialRampToValueAtTime(.000001, time + length)
    g.gain.linearRampToValueAtTime(0, time + length + .01)
    return g
  }

  private tone(t: number, hz: number, end: number, length: number, volume: number, pan: number,
    attack = .012, bus = this.ground) {
    const osc = this.ctx.createOscillator()
    osc.frequency.setValueAtTime(hz, t)
    osc.frequency.exponentialRampToValueAtTime(end, t + Math.min(length * .62, attack * 2 + .03))
    osc.connect(this.envelope(bus, t, attack, length, volume, pan))
    osc.start(t)
    osc.stop(t + length + .02)
  }

  private rustle(t: number, hz: number, length: number, volume: number, pan: number, attack = .008) {
    const sample = this.ctx.createBufferSource()
    sample.buffer = this.noise
    sample.loop = true
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = .82
    sample.connect(filter).connect(this.envelope(this.ground, t, attack, length, volume, pan))
    sample.start(t, this.random(0, 3))
    sample.stop(t + length + .02)
  }

  private birds(t: number, day: number, weather: number) {
    const pan = this.random(-.87, .87)
    const cricket = day < .22
    const hz = cricket ? this.random(3750, 4450) : this.random(1620, 2850)
    const level = this.random(.006, .012) * (1 - weather * .8)
    const n = Math.floor(this.random(3, 7))
    for (let i = 0; i < n; i++) {
      if (cricket) {
        this.tone(t + i * .088, hz, hz * .983, .078, level * .33, pan, .019)
      } else {
        const f = hz * [1, 1.21, 1.08, 1.31, 1.06, .96][i]
        const sweep = i % 2 ? .79 : 1.28
        this.tone(t, f, f * sweep, .138, level, pan, .026)
        this.tone(t + .003, f * 2, f * sweep * 2, .125, level * .13, pan, .022)
        t += this.random(.103, .18) + (i === 1 ? .12 : 0)
      }
    }
  }

  private walking(t: number, era: number, activity: number) {
    const dir = this.random(0, 1) < .5 ? -1 : 1
    const volume = activity * this.random(.06, .10)
    if (era >= 6 && this.random(0, 1) < .6) {
      // A passing vehicle moves across the listener as its pitch falls.
      this.rustle(t, 320, 4, volume, dir * -.42, .82)
      this.rustle(t + .78, 490, 4.1, volume * .87, dir * .48, .6)
      this.tone(t, 126, 91, 4.8, volume * .22, dir * .22, 1.12)
      return
    }
    const pace = this.random(.36, .54)
    for (let i = 0; i < 8; i++) {
      const time = t + i * pace + this.random(0, .022)
      const pan = dir * (i - 3.5) * .183
      const v = volume * (1 - Math.abs(pan)) * (i % 2 ? .79 : 1)
      this.rustle(time, 174, .24, v, pan)
      this.rustle(time + .03, 1150, .19, v * .38, pan, .024)
    }
  }

  private work(t: number, era: number, activity: number) {
    const metal = era >= 2 && this.random(0, 1) < .5
    const pan = this.random(-.76, .76)
    const hz = metal ? this.random(630, 1050) : this.random(240, 360)
    for (let i = 0; i < 3; i++) {
      const v = this.random(.008, .016) * activity
      this.rustle(t, 780, .16, v * 3.4, pan)
      this.tone(t, hz, hz * .983, metal ? .92 : .23, v, pan, .003)
      this.tone(t, hz * 2.57, hz * 2.56, metal ? .5 : .13, v * .4, pan, .003)
      t += this.random(.39, .56)
    }
  }

  private bells(t: number, activity: number) {
    const root = this.random(0, 1) < .5 ? 293.66 : 220
    const pan = this.random(-.5, .5)
    // Partial frequency, relative volume, decay. Bronze bells have a minor third above the prime.
    const partials = [
      [.501,.42,9], [1,.91,12], [1.189,.35,8], [1.504,.4,8], [2.006,.44,6],
      [2.75,.26,5], [3.02,.27,3.6], [4.064,.3,2.81], [5.41,.24,1.51], [6.85,.2,1.12],
    ]
    for (let i = 0; i < 2; i++) {
      for (const [ratio, level, length] of partials) {
        this.tone(t + i * 1.92, root * ratio, root * ratio, length, activity * level * .011, pan, .016)
      }
    }
  }

  private constellation(t: number) {
    // A four-phrase motif over open fifths. Let the last notes fall away between phrases.
    const roots = [73.416, 55, 65.406, 49]
    const melody = [[293.66, 440, 493.88], [392, 329.63, 293.66], [261.63, 329.63, 392], [293.66, 220, 196]]
    const p = this.phrase++ % 4, root = roots[p]
    for (const [ratio, pan, v] of [
      [1,0,.025], [2,-.32,.017], [2.004,.35,.013], [3,.19,.012], [3.014,-.45,.008],
      [4,-.48,.007], [4.01,.6,.006], [6,.48,.003], [8.02,.52,.003],
    ]) {
      this.tone(t, root * ratio, root * ratio, 26, v, pan, 2.4, this.orbit)
    }
    for (let i = 0; i < 3; i++) {
      const hz = melody[p][i]
      const start = t + [1.02, 3.18, 4.26][i]
      this.tone(start, hz * 3.006, hz * 3.003, 2.75, .003, (i - 1) * .7, .019, this.orbit)
      this.tone(start, hz * 4, hz * 4, 1.2, .002, (i - 1) * .46, .007, this.orbit)
      this.tone(start, hz, hz, 8, .011, (i - 1) * .42, .16, this.orbit)
      this.tone(start, hz * 2.003, hz * 2, 3, .004, (i - 1) * .45, .038, this.orbit)
    }
  }

  update(scene: SoundScene, force = false) {
    const t = this.ctx.currentTime
    if (!force && t - this.last < .1) return
    this.last = t
    const paused = scene.paused || (typeof document !== 'undefined' && document.hidden)
    fade(this.master.gain, paused ? 0 : 1.06, t, paused ? .055 : .15)
    if (paused) return

    const day = unit(scene.daylight), wind = unit(scene.wind)
    const altitude = Math.max(1, scene.altitude)
    const nearby = 1 / (1 + altitude / 290)
    const space = ease((Math.log10(altitude) - 3.25) / 2.1)
    const river = 1 / (1 + Math.max(0, scene.riverDistance) / 35)
    const activity = unit(Math.sqrt(Math.max(0, scene.population) / 280)) * (.1 + .9 * day)
    const storm = scene.weather === 'Storm'
    const rain = storm ? 1 : scene.weather === 'Rain' ? .61 : 0
    const hush = scene.weather === 'Snow' ? .54 : scene.weather === 'Fog' ? .7 : 1
    const swell = .9 + .12 * Math.sin(t * 1.28) + .22 * Math.sin(t * .444) + .08 * Math.sin(t * 2.97)

    fade(this.ground.gain, (1 - space) * (.32 + .68 * nearby) * hush, t)
    fade(this.orbit.gain, space, t, .55)
    fade(this.wind.level.gain, (.04 + wind * .099) * swell, t)
    fade(this.wind.filter.frequency, (140 + 152 * wind) * swell, t)
    fade(this.leaves.level.gain, (.008 + .018 * wind) * swell * nearby, t)
    fade(this.water.level.gain, .059 * river ** 1.38 * nearby * (.82 + .13 * Math.sin(t * 1.7) + .08 * Math.sin(t * 3.19)), t)
    fade(this.rain.level.gain, rain * .043, t, .46)
    fade(this.town.level.gain, activity * (scene.era >= 6 ? .093 : .036) * nearby, t)

    if (space > .06 && t >= this.nextChord) {
      this.constellation(t + .03)
      this.nextChord = t + 8.64
    }
    if (space > .97) return
    if (t >= this.nextBird && !storm && nearby > .1 && scene.weather !== 'Snow') {
      this.birds(t + .035, day, rain)
      this.nextBird = t + this.random(3.5, 9) + (scene.era >= 6 ? 3 : 0)
    }
    if (t >= this.nextWater && (river > .42 || rain > .4) && nearby > .28) {
      const hz = this.random(470, 1400)
      this.tone(t + .02, hz, hz * 1.71, .12, .004 * Math.max(rain * .5, river), this.random(-.85, .85))
      this.nextWater = t + this.random(.35, 1.6)
    }
    if (nearby > .66 && t >= this.nextWalk && activity > .15) {
      this.walking(t + .03, scene.era, nearby * activity)
      this.nextWalk = t + this.random(7, 16)
    }
    if (nearby > .28 && t >= this.nextWork && activity > .32 && !storm) {
      this.work(t + .03, scene.era, nearby * activity)
      this.nextWork = t + this.random(9, 20)
    }
    if (scene.era >= 3 && scene.era <= 6 && t >= this.nextBell && activity > .35 && !storm) {
      this.bells(t + .04, activity)
      this.nextBell = t + this.random(48, 95)
    }
    if (storm && t >= this.nextThunder) {
      this.rustle(t + .02, 87, 6.2, .45, this.random(-.52, .52), .21)
      this.rustle(t + .105, 67, 5.7, .41, .12, .52)
      this.rustle(t + .97, 83, 6.3, .38, -.18, .42)
      this.rustle(t + .63, 142, 4, .145, .2, .58)
      this.nextThunder = t + this.random(10, 24)
    }
  }
}

export class Soundscape {
  enabled = false
  private mixer?: Mixer
  private stopTimer?: ReturnType<typeof setTimeout>
  private scene?: SoundScene
  private visibility = () => {
    if (this.enabled && this.scene) this.mixer?.update(this.scene, true)
  }

  /** Call directly from a click or key event to satisfy browser playback policy. */
  async toggle(): Promise<boolean> {
    if (this.enabled) {
      this.enabled = false
      const ctx = this.mixer!.ctx
      fade(this.mixer!.master.gain, 0, ctx.currentTime, .021)
      this.stopTimer = setTimeout(() => { if (!this.enabled) this.dispose() }, 240)
      return false
    }
    clearTimeout(this.stopTimer)
    if (typeof AudioContext === 'undefined') return false
    let ctx: AudioContext | undefined
    try {
      ctx = this.mixer?.ctx ?? new AudioContext({latencyHint:'playback'})
      this.mixer ??= new Mixer(ctx)
      this.enabled = true
      if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this.visibility)
      await ctx.resume()
      if (this.mixer?.ctx !== ctx) return this.enabled
      this.visibility()
      return this.enabled
    } catch {
      if (this.mixer?.ctx === ctx) this.dispose()
      else if (ctx && ctx.state !== 'closed') void ctx.close().catch(() => {})
      return this.enabled
    }
  }

  update(scene: SoundScene) {
    this.scene = scene
    if (this.enabled) this.mixer?.update(scene)
  }

  dispose() {
    clearTimeout(this.stopTimer)
    this.enabled = false
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', this.visibility)
    if (this.mixer) {
      this.mixer.master.disconnect()
      void this.mixer.ctx.close().catch(() => {})
      this.mixer = undefined
    }
  }
}
