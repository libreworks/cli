/* "‥I'm Spinner." 🦏 */

import type { Ora } from "ora";
import { StreamWriter } from "../types.js";

/**
 * A loading progress indicator
 */
export interface Spinner {
  /**
   * If the spinner is active, indicate completion.
   *
   * @param text - The message to show in addition to the checkmark
   */
  succeed(text?: string): void;

  /**
   * If the spinner is active, indicate failure.
   *
   * @param text - The message to show in addition to the X
   */
  fail(text?: string): void;

  /**
   * Hide the spinner.
   */
  disable(): void;

  /**
   * Spins the loading indicator as long as the supplied promise is in-flight.
   *
   * @param promise - The promise to watch.
   * @param text - The text to show next to the spinner.
   * @returns The original promise.
   */
  during<T>(promise: Promise<T>, text?: string): Promise<T>;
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

  public succeed(text?: string) {
    if (this.#spinner.isSpinning) {
      this.#spinner.succeed(text);
    }
  }

  public fail(text?: string) {
    if (this.#spinner.isSpinning) {
      this.#spinner.fail(text);
    }
  }

  public disable(): void {
    // @ts-ignore: this setter definitely exists.
    this.#spinner.isSilent = true;
  }

  /**
   * Create a stream writer function that can accommodate the Ora spinner.
   *
   * @returns A function that can be used for log output.
   */
  public createStreamWriter(): StreamWriter {
    return (stream, buffer) => {
      if (this.#spinner.isSpinning) {
        this.#spinner.clear();
      }
      try {
        stream.write(buffer);
      } finally {
        if (this.#spinner.isSpinning) {
          this.#spinner.render();
        }
      }
    };
  }

  /**
   * Spins the loading indicator as long as the supplied promise is in-flight.
   *
   * @param promise - The promise to watch.
   * @param text - The text to show next to the spinner.
   * @returns The original promise.
   */
  public async during<T>(promise: Promise<T>, text?: string): Promise<T> {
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
