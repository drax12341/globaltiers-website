/** Deadline-based cadence avoids accidentally halving 60Hz rendering on 16.666ms frames. */
export class FramePacer {
  private period: number;
  private deadline: number | null = null;
  private previous: number | null = null;
  constructor(fps: number) {
    this.period = 1000 / fps;
  }
  setRate(fps: number) {
    const period = 1000 / fps;
    if (this.period !== period) {
      this.period = period;
      this.reset();
    }
  }
  reset() {
    this.deadline = null;
    this.previous = null;
  }
  step(time: number): number | null {
    if (this.deadline === null) this.deadline = time;
    if (time + 0.05 < this.deadline) return null;
    const delta =
      this.previous === null
        ? 0
        : Math.min(Math.max(0, (time - this.previous) / 1000), 1 / 30);
    this.previous = time;
    this.deadline += this.period;
    if (this.deadline <= time) this.deadline = time + this.period;
    return delta;
  }
}
