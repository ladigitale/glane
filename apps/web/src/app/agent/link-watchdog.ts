/**
 * Detects a silent link: a socket whose network died without a close frame (sleep,
 * network switch) stays OPEN in the browser while the relay has already dropped it.
 */
export class LinkWatchdog {
  readonly #timeoutMs: number;
  readonly #onSilent: () => void;
  #timer: ReturnType<typeof setTimeout> | null = null;
  #lastSeen = 0;

  constructor(timeoutMs: number, onSilent: () => void) {
    this.#timeoutMs = timeoutMs;
    this.#onSilent = onSilent;
  }

  /** Call when the link is (re)opened and on every message received. */
  touch(): void {
    this.stop();
    this.#lastSeen = Date.now();
    this.#timer = setTimeout(() => {
      this.#timer = null;
      this.#onSilent();
    }, this.#timeoutMs);
  }

  stop(): void {
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
  }

  silentForMs(): number {
    return Date.now() - this.#lastSeen;
  }
}
