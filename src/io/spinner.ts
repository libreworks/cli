/* "‥I'm Spinner." 🦏 */

import type { Ora } from "ora";

/**
 * A loading progress indicator
 */
export interface Spinner {
  /**
   * If the spinner is active, fail it.
   */
  fail(): void;

  /**
   * Spins the loading indicator as long as the supplied promise is in-flight.
   *
   * @param promise - The promise to watch.
   * @param text - The text to show next to the spinner.
   * @returns The original promise.
   */
  spinForPromise<T>(promise: Promise<T>, text?: string): Promise<T>;
}

/**
 * A loading progress indicator.
 */
export class OraSpinner implements Spinner {
  #spinner: Ora;

  /**
   * Creates a new Spinner.
   *
   * @param spinner - The ora spinner
   */
  public constructor(spinner: Ora) {
    this.#spinner = spinner;
  }

  /**
   * @returns The ora spinner.
   */
  public get spinner(): Ora {
    return this.#spinner;
  }

  /**
   * If the ora spinner is active, fail it.
   */
  public fail() {
    if (this.#spinner.isSpinning) {
      this.#spinner.fail();
    }
  }

  /**
   * Spins the loading indicator as long as the supplied promise is in-flight.
   *
   * @param promise - The promise to watch.
   * @param text - The text to show next to the spinner.
   * @returns The original promise.
   */
  public async spinForPromise<T>(
    promise: Promise<T>,
    text?: string,
  ): Promise<T> {
    this.#spinner.start(text);
    try {
      await promise;
      this.#spinner.succeed();
    } catch (e) {
      this.#spinner.fail();
    }
    return promise;
  }
}
