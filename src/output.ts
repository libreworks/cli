import chalk, { Chalk, ChalkInstance } from "chalk";
import ora, { Options } from "ora";
import type { Logger } from "ts-log";
import { config } from "winston";
import { createWinstonLogger } from "./io/logs.js";
import { Spinner, OraSpinner } from "./io/spinner.js";
import { ErrorHandler } from "./util/error-handler.js";

/**
 * The options to create a new Output helper.
 */
export interface OutputOptions {
  /**
   * The standard error stream
   *
   * @default - process.stderr
   */
  stderr?: NodeJS.WritableStream;

  /**
   * The standard output stream
   *
   * @default - process.stdout
   */
  stdout?: NodeJS.WritableStream;

  /**
   * The ora spinner name, or `null` to disable the spinner.
   *
   * @default - `dots2`
   */
  spinner?: Options["spinner"] | null;

  /**
   * The log level to use.
   *
   * @default - 4
   */
  verbosity?: number;

  /**
   * Set to `true` to use ANSI colors, set to `false` to disable color output.
   *
   * @default - true
   */
  color?: boolean;
}

/**
 * You can use this object to interact with the output to the user.
 */
export class Output {
  /**
   * Creates a new Output helper.
   *
   * @param stdout - The standard output stream
   * @param stderr - The standard error stream
   * @param options - The configuration options
   */
  public static create(options: OutputOptions = {}) {
    const {
      stdout = process.stdout,
      stderr = process.stderr,
      verbosity = config.syslog.levels.warning,
      spinner = "dots2",
      color = true,
    } = options;

    // Load up the Ora spinner, uses stderr.
    const isSilent = spinner === null;
    const oraSpinner = ora({
      spinner: isSilent ? undefined : spinner,
      stream: stderr,
      isSilent,
      color: color ? undefined : "gray",
    });

    // Load up the Winston logging, which uses stderr, too.
    const winstonLogger = createWinstonLogger(oraSpinner, verbosity);
    Object.defineProperty(winstonLogger, "trace", {
      value: (msg: string) => winstonLogger.silly(msg),
    });
    const logger = winstonLogger as unknown as Logger;

    // Create a chalk instance depending on whether color is enabled.
    let chalkInstance = color ? chalk : new Chalk({ level: 0 });

    return new Output(
      stdout,
      stderr,
      new OraSpinner(oraSpinner),
      logger,
      chalkInstance,
    );
  }

  /**
   * The stdout stream.
   */
  readonly #stdout: NodeJS.WritableStream;

  /**
   * The stderr stream.
   */
  readonly #stderr: NodeJS.WritableStream;

  /**
   * The loading progress indicator.
   */
  readonly #spinner: Spinner;

  /**
   * The logging utility.
   */
  readonly #logger: Logger;

  /**
   * The error handler.
   */
  readonly #errorHandler: ErrorHandler;

  /**
   * The chalk instance.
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
    stdout: NodeJS.WritableStream,
    stderr: NodeJS.WritableStream,
    spinner: Spinner,
    logger: Logger,
    chalkInstance: ChalkInstance,
  ) {
    this.#stdout = stdout;
    this.#stderr = stderr;
    this.#spinner = spinner;
    this.#logger = logger;
    this.#errorHandler = new ErrorHandler(spinner, logger);
    this.#chalk = chalkInstance;
  }

  /**
   * Gets the logging utility.
   *
   * @returns The logging utility
   */
  public get logger(): Logger {
    return this.#logger;
  }

  /**
   * Gets the stdout stream.
   */
  public get stdout(): NodeJS.WritableStream {
    return this.#stdout;
  }

  /**
   * Gets the stderr stream.
   */
  public get stderr(): NodeJS.WritableStream {
    return this.#stderr;
  }

  /**
   * The ANSI colors utility.
   */
  public get colors(): ChalkInstance {
    return this.#chalk;
  }

  /**
   * Displays the details of an exception and ends the program.
   *
   * @param error - The error to display
   */
  public fail(error: Error) {
    this.#errorHandler.handleError(error);
  }

  /**
   * Writes the provided data to the output stream.
   *
   * @param buffer - The data to write
   */
  public write(buffer: string | Uint8Array) {
    return this.#stdout.write(buffer);
  }

  /**
   * Displays a loading indicator to the user.
   *
   * @param promise - The promise to watch
   * @param text - Optional; the text to display alongside the loading indicator
   * @returns The original promise
   */
  public loading<T>(promise: Promise<T>, text?: string): Promise<T> {
    return this.#spinner.spinForPromise(promise, text);
  }
}
