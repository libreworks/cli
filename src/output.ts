import ora, { Options } from "ora";
import type { Logger } from "ts-log";
import { config } from "winston";
import { createWinstonLogger } from "./io/logs.js";
import { Spinner, OraSpinner } from "./io/spinner.js";

/**
 * The options to create a new Output helper.
 */
export interface OutputOptions {
  /**
   * The ora spinner name.
   *
   * @default - `dots2`
   */
  spinner?: Options["spinner"];
  /**
   * The log level to use.
   *
   * @default - 4
   */
  verbosity?: number;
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
  public static create(
    stdout: NodeJS.WritableStream,
    stderr: NodeJS.WritableStream,
    options: OutputOptions = {},
  ) {
    const { verbosity = config.syslog.levels.warning, spinner = "dots2" } =
      options;

    // Load up the Ora spinner, uses stderr.
    const oraSpinner = ora({ spinner, stream: stderr });

    // Load up the Winston logging, which uses stderr, too.
    const winstonLogger = createWinstonLogger(oraSpinner, verbosity);
    Object.defineProperty(winstonLogger, "trace", {
      value: (msg: string) => winstonLogger.silly(msg),
    });
    const logger = winstonLogger as unknown as Logger;

    return new Output(stdout, stderr, new OraSpinner(oraSpinner), logger);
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
   * Creates a new Output.
   *
   * @param stdout - The stdout stream
   * @param spinner - The loading progress indicator
   * @param logger - The logging utility
   */
  public constructor(
    stdout: NodeJS.WritableStream,
    stderr: NodeJS.WritableStream,
    spinner: Spinner,
    logger: Logger,
  ) {
    this.#stdout = stdout;
    this.#stderr = stderr;
    this.#spinner = spinner;
    this.#logger = logger;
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
   * Writes the provided data to the output stream.
   *
   * @param buffer - The data to write
   */
  public write(buffer: string | Uint8Array) {
    this.#stdout.write(buffer);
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
