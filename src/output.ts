import { EOL } from "node:os";
import type { WriteStream } from "node:tty";
import chalk, { Chalk, ChalkInstance } from "chalk";
import ora, { Options } from "ora";
import type { Logger } from "ts-log";
import { LogLevel, StreamLogger } from "./io/logs.js";
import { Spinner, OraSpinner } from "./io/spinner.js";

/**
 * A utility for producing output on stdout and stderr.
 */
export interface OutputHelper {
  /**
   * Gets the loading indicator.
   *
   * @returns The loading indicator
   */
  get spinner(): Spinner;

  /**
   * Gets the logging utility.
   *
   * @returns The logging utility
   */
  get log(): Logger;

  /**
   * Gets the stdout stream.
   */
  get stdout(): WriteStream;

  /**
   * Gets the stderr stream.
   */
  get stderr(): WriteStream;

  /**
   * The ANSI colors utility.
   */
  get colors(): ChalkInstance;

  /**
   * Displays an error (and fails the spinner if it's active).
   *
   * @param message - The error to display
   */
  displayError(message: string): void;

  /**
   * Displays the details of an exception. Invokes `.displayError()`.
   *
   * @param error - The error to display
   */
  fail(error: Error): void;

  /**
   * Writes the provided data to the output stream suffixed by a newline.
   *
   * @param buffer - The data to write
   * @returns Whether the operation was successful
   */
  write(buffer: string | Uint8Array): boolean;

  /**
   * Displays a loading indicator to the user.
   *
   * @param promise - The promise to watch
   * @param text - Optional; the text to display alongside the loading indicator
   * @returns The original promise
   * @typeParam T - The resolved type of the Promise
   */
  spinDuring<T>(promise: Promise<T>, text?: string): Promise<T>;
}

/**
 * The options to create a new Output helper.
 */
export interface OutputOptions {
  /**
   * The standard error stream
   *
   * @default - `process.stderr`
   */
  stderr?: WriteStream;

  /**
   * The standard output stream
   *
   * @default - `process.stdout`
   */
  stdout?: WriteStream;

  /**
   * The ora spinner name, or `null` to disable the spinner.
   *
   * @default - `"dots2"`
   */
  spinner?: Options["spinner"] | null;

  /**
   * Set to `true` to use ANSI colors, set to `false` to disable color output.
   *
   * This setting is ignored if the terminal doesn't support color anyway.
   *
   * @default - `true`
   */
  color?: boolean;
}

/**
 * You can use this object to control the output sent to the user.
 */
export class Output implements OutputHelper {
  /**
   * Creates a new Output helper.
   *
   * @param options - Optional, an object containing configuration options
   *
   * @example
   * ```typescript
   * import cliSpinners from 'cli-spinners';
   * import { Output } from "@libreworks/cli";
   *
   * // Default options
   * Output.create({});
   *
   * // All options
   * Output.create({
   *   spinner: cliSpinners.pong,
   *   color: false,
   *   stdout: process.stdout,
   *   stderr: process.stderr,
   * });
   * ```
   */
  public static create(options: OutputOptions = {}) {
    const {
      stdout = process.stdout,
      stderr = process.stderr,
      spinner = "dots2",
      color = true,
    } = options;

    // Load up the Ora spinner, uses stderr.
    const isSilent = spinner === null;
    const oraSpinner = ora({
      stream: stderr,
      isSilent,
      spinner: isSilent ? undefined : spinner,
      color: "white",
    });
    const stderrSpinner = new OraSpinner(oraSpinner);

    // Create a chalk instance depending on whether color is enabled.
    const chalkInstance = color ? chalk : new Chalk({ level: 0 });

    // Load up the logger, which uses stderr, too.
    const logger = new StreamLogger({
      colors: chalkInstance,
      stream: stderr,
      writer: stderrSpinner.createStreamWriter(),
    });

    return new Output(stdout, stderr, stderrSpinner, logger, chalkInstance);
  }

  /**
   * The stdout stream.
   * @ignore
   */
  readonly #stdout: WriteStream;

  /**
   * The stderr stream.
   * @ignore
   */
  readonly #stderr: WriteStream;

  /**
   * The loading progress indicator.
   * @ignore
   */
  readonly #spinner: Spinner;

  /**
   * The logging utility.
   * @ignore
   */
  readonly #logger: StreamLogger;

  /**
   * The chalk instance.
   * @ignore
   */
  readonly #chalk: ChalkInstance;

  /**
   * Creates a new Output.
   *
   * @param stdout - The stdout stream
   * @param spinner - The loading progress indicator
   * @param logger - The logging utility
   * @param chalkInstance - The chalk instance
   * @ignore
   */
  public constructor(
    stdout: WriteStream,
    stderr: WriteStream,
    spinner: Spinner,
    logger?: StreamLogger,
    chalkInstance: ChalkInstance = chalk,
  ) {
    this.#chalk = chalkInstance;
    this.#stdout = stdout;
    this.#stderr = stderr;
    this.#logger =
      logger ||
      new StreamLogger({
        colors: chalkInstance,
        stream: stderr,
      });
    this.#spinner = spinner;
  }

  public get spinner(): Spinner {
    return this.#spinner;
  }

  public get log(): Logger {
    return this.#logger;
  }

  public get stdout(): WriteStream {
    return this.#stdout;
  }

  public get stderr(): WriteStream {
    return this.#stderr;
  }

  public get colors(): ChalkInstance {
    return this.#chalk;
  }

  /**
   * Hide the spinner.
   */
  public disableSpinner() {
    this.#spinner.disable();
  }

  /**
   * Do not use ANSI codes in any program output.
   */
  public disableColor() {
    this.#chalk.level = 0;
  }

  /**
   * Increase or decrease the verbosity of logs.
   *
   * @param level - The new log level
   */
  public setLogLevel(level: LogLevel) {
    this.#logger.setLevel(level);
  }

  public displayError(message: string) {
    this.#spinner.fail();
    this.#logger.error(message);
  }

  public fail(error: Error) {
    const { name, message, stack } = error;
    this.displayError(`[${name}] ${message}`);
    this.#logger.debug(stack);
  }

  public write(buffer: string | Uint8Array) {
    return this.#stdout.write(
      Buffer.concat([Buffer.from(buffer), Buffer.from(EOL)]),
    );
  }

  public spinDuring<T>(promise: Promise<T>, text?: string): Promise<T> {
    return this.#spinner.during(promise, text);
  }
}
