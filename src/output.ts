import { EOL } from "os";
import type { WriteStream } from "tty";
import chalk, { Chalk, ChalkInstance } from "chalk";
import ora, { Options } from "ora";
import type { Logger } from "ts-log";
import { LogLevel, StreamLogger } from "./io/logs.js";
import { Spinner, OraSpinner } from "./io/spinner.js";
import { ErrorHandler } from "./util/error-handler.js";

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
   * The log level to use.
   *
   * @default - `LogLevel.WARN`
   */
  verbosity?: LogLevel;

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
      verbosity = LogLevel.WARN,
      spinner = "dots2",
      color = true,
    } = options;

    // Load up the Ora spinner, uses stderr.
    const isSilent = spinner === null;
    const oraSpinner = ora({
      spinner: isSilent ? undefined : spinner,
      stream: stderr,
      isSilent,
      color: color ? "white" : "gray",
    });

    // Create a chalk instance depending on whether color is enabled.
    let chalkInstance = color ? chalk : new Chalk({ level: 0 });

    // Load up the logger, which uses stderr, too.
    const logger = new StreamLogger({
      colors: chalkInstance,
      stream: stderr,
      level: verbosity,
      writer: (stream, buffer) => {
        if (oraSpinner.isSpinning) {
          oraSpinner.clear();
        }
        try {
          stream.write(buffer);
        } finally {
          if (oraSpinner.isSpinning) {
            oraSpinner.render();
          }
        }
      },
    });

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
  readonly #logger: Logger;

  /**
   * The error handler.
   * @ignore
   */
  readonly #errorHandler: ErrorHandler;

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
  public get stdout(): WriteStream {
    return this.#stdout;
  }

  /**
   * Gets the stderr stream.
   */
  public get stderr(): WriteStream {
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
   * Writes the provided data to the output stream suffixed by a newline.
   *
   * @param buffer - The data to write
   */
  public write(buffer: string | Uint8Array) {
    return this.#stdout.write(
      Buffer.concat([Buffer.from(buffer), Buffer.from(EOL)]),
    );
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
