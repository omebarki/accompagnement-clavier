// Playback clock: schedules bars slightly ahead of the audio clock.
//
// A plan describes one bar: { upb, pulse, events: [{ at, fire(time, spu) }] }
// with events sorted by `at` (in units). Plans are asked for one bar at a
// time, so whatever changes in the app takes effect at the next bar line.

const LOOKAHEAD = 0.12; // seconds scheduled ahead of the clock
const TICK_MS = 25;
const START_DELAY = 0.1;

export class Transport {
  /**
   * @param clock        () => seconds, the audio clock
   * @param planBar      (barIndex) => plan for that bar
   * @param planCountIn  (barIndex) => plan for the count-in before that bar
   */
  constructor({ clock, planBar, planCountIn }) {
    this.clock = clock;
    this.planBar = planBar;
    this.planCountIn = planCountIn;
    this.bpm = 90;
    this.playing = false;
    this.segments = [];
    this.timer = null;
  }

  start(barIndex) {
    this.stop();
    this.playing = true;
    this.nextBar = barIndex;
    this.#enter(this.planCountIn(barIndex), this.clock() + START_DELAY);
    this.timer = setInterval(() => this.#tick(), TICK_MS);
    this.#tick();
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    this.playing = false;
    this.segments = [];
  }

  /** Tempo changes apply at once, from the current position. */
  setBpm(bpm) {
    if (bpm === this.bpm) return;
    if (!this.playing) {
      this.bpm = bpm;
      return;
    }
    const now = this.clock();
    if (now > this.anchorTime) {
      this.anchorUnit += (now - this.anchorTime) / this.#spu();
      this.anchorTime = now;
    }
    this.bpm = bpm;
    this.#mark();
  }

  /** What is playing at a given clock time: { plan, unit } or null. */
  position(time) {
    for (let i = this.segments.length - 1; i >= 0; i--) {
      const segment = this.segments[i];
      if (segment.time <= time) {
        const unit = segment.unit + (time - segment.time) / segment.spu;
        return { plan: segment.plan, unit: Math.min(unit, segment.plan.upb) };
      }
    }
    return null;
  }

  #spu() {
    return 60 / (this.bpm * this.plan.pulse);
  }

  #timeOf(unit) {
    return this.anchorTime + (unit - this.anchorUnit) * this.#spu();
  }

  #enter(plan, time) {
    this.plan = plan;
    this.index = 0;
    this.anchorTime = time;
    this.anchorUnit = 0;
    this.#mark();
  }

  #mark() {
    this.segments.push({ time: this.anchorTime, unit: this.anchorUnit, spu: this.#spu(), plan: this.plan });
    if (this.segments.length > 24) this.segments.shift();
  }

  #tick() {
    const horizon = this.clock() + LOOKAHEAD;
    // The guard only bounds the loop if a plan were ever empty and zero-length.
    for (let guard = 0; guard < 32; guard++) {
      const { events, upb } = this.plan;
      const spu = this.#spu();
      while (this.index < events.length && this.#timeOf(events[this.index].at) < horizon) {
        const event = events[this.index++];
        event.fire(this.#timeOf(event.at), spu);
      }
      if (this.index < events.length) return;
      const end = this.#timeOf(upb);
      if (end >= horizon) return;
      this.#enter(this.planBar(this.nextBar++), end);
    }
  }
}
