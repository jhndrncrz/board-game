import { config } from '../../../config';

export class RateLimiter {
  private requests = new Map<string, number[]>();
  private cleanupTimer: ReturnType<typeof setInterval>;

  constructor() {
    this.cleanupTimer = setInterval(() => this.cleanup(), 10_000);
  }

  isAllowed(id: string, limit = config.rateLimitPerSecond, windowMs = 1000): boolean {
    const now = Date.now();
    const timestamps = (this.requests.get(id) || []).filter((t) => now - t < windowMs);
    if (timestamps.length >= limit) {
      return false;
    }

    timestamps.push(now);
    this.requests.set(id, timestamps);
    return true;
  }

  destroy(): void {
    clearInterval(this.cleanupTimer);
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [id, timestamps] of this.requests) {
      const recent = timestamps.filter((t) => now - t < 5000);
      if (recent.length === 0) {
        this.requests.delete(id);
      } else {
        this.requests.set(id, recent);
      }
    }
  }
}
