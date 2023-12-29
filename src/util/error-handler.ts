import type { Logger } from "ts-log";
import type { Spinner } from "../io/spinner.js";

/**
 * It handles errors. What did you expect?
 */
export class ErrorHandler {
  readonly #spinner: Spinner;
  readonly #logger: Logger;

  /**
   * Creates a new ErrorHandler.
   *
   * @param {ora.Ora} spinner - The ora spinner.
   * @param {winston.Logger} logger - The winston logger.
   */
  public constructor(spinner: Spinner, logger: Logger) {
    this.#spinner = spinner;
    this.#logger = logger;
  }

  /**
   * Looks for uncaught exceptions and unhandled rejections.
   */
  public register() {
    process.on("uncaughtException", this.handleError.bind(this));
    process.on("unhandledRejection", this.handleRejection.bind(this));
  }

  /**
   * Logs a rejected promise, then exits the process with exit code 1.
   *
   * @param reason - The rejection message.
   * @param promise - The Promise that failed.
   */
  public handleRejection<T>(reason: Error | any, promise: Promise<T>) {
    if (reason instanceof Error) {
      this.handleError(reason);
    } else {
      this.#spinner.fail();
      this.#logger.error("Unhandled promise rejection");
      this.#logger.debug(`Promise rejected with non-Error: ${promise}`);
      process.exit(1);
    }
  }

  /**
   * Logs an error and its stacktrace then exits the process with exit code 1.
   *
   * @param {Error} e - The error to handle.
   */
  public handleError(e: Error) {
    this.#spinner.fail();
    const { name, message, stack } = e;
    this.#logger.error("An error has occurred");
    this.#logger.error(`[${name}] ${message}`);
    this.#logger.debug(stack);
    process.exit(1);
  }
}
