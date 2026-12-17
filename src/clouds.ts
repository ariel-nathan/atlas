// A time-lapse revolution takes 24 minutes of visible orbit. Longitude repeats
// at one full turn so the shader never needs to subtract large timestamps.
export const cloudPeriod = 24 * 60

function frameTime() {
  // During an animation frame this is the rAF timestamp, even when the town
  // update or the previous draw took a variable amount of CPU time.
  const tick = typeof document !== 'undefined' ? document.timeline?.currentTime : null
  return typeof tick === 'number' ? tick : performance.now()
}

export class CloudClock {
  private previous?: number
  private elapsedMs = 0

  advance(now = frameTime()) {
    if (Number.isFinite(now) && (this.previous === undefined || now > this.previous)) {
      // Leave gaps from tab suspension and the street view behind. Use actual
      // elapsed time at normal refresh rates and do not accumulate catch-up.
      this.elapsedMs += Math.min(50, now - (this.previous ?? now))
      this.previous = now
    }
    return (this.elapsedMs % (cloudPeriod * 1000)) / (cloudPeriod * 1000)
  }

  get seconds() { return this.elapsedMs / 1000 }
}
