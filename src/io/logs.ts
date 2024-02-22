import util from "util";
import chalk, { ChalkInstance } from "chalk";
import type { Logger } from "ts-log";

/**
 * The log granularity.
 */
export enum LogLevel {
  SILENT = -1,
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
  TRACE = 4,
}

/**
 * A single log entry..
 */
export interface LogEntry {
  readonly level: LogLevel;
  readonly time: number;
  readonly message: string;
  readonly extra: any[];
}

/**
 * Formats a log entry in order to send it to the stream.
 */
export type LogEntryFormatter = (
  /**
   * @param - The log entry
   */
  entry: LogEntry,
  /**
   * @param - The chalk instance to use
   */
  colors: ChalkInstance,
) => string;

/**
 * Writes a buffer to the stream.
 */
export type StreamWriter = (
  /**
   * @param - The destination stream
   */
  stream: NodeJS.WritableStream,
  /**
   * @param - The buffer to write
   */
  buffer: string | Uint8Array,
) => void;

function defaultFormatter(entry: LogEntry, colors: ChalkInstance): string {
  const date = colors.cyanBright(
    `[${colors.cyan(new Date(entry.time).toISOString())}]`,
  );

  const levels = [
    colors.red("ERROR" + colors.redBright(":")),
    colors.yellow(" WARN" + colors.yellowBright(":")),
    colors.green(" INFO" + colors.greenBright(":")),
    colors.blue("DEBUG" + colors.blueBright(":")),
    colors.magenta("TRACE" + colors.magentaBright(":")),
  ];
  const level = levels[entry.level];

  let { message = "", extra = [] } = entry;

  if (extra.length === 1) {
    // Decorate message when there is a single extra argument that is an object.
    const [values] = extra;

    if ("durationMs" in values) {
      const duration = chalk.gray(`[duration=${values.durationMs}ms]`);
      delete values.durationMs;
      message = `${message} ${duration}`;
    }

    if (Object.keys(values).length === 0) {
      extra = [];
    }
  }

  if (extra.length > 0) {
    message = util.format(message, ...extra);
  }

  return `${date} ${level} ${message}\n`;
}

/**
 * The desired options used to create a new StreamLogger.
 */
export interface StreamLoggerOptions {
  /**
   * The destination stream.
   *
   * @default - process.stderr
   */
  stream?: NodeJS.WritableStream;

  /**
   * The chalk instance to use.
   *
   * @default - The global chalk instance
   */
  colors?: ChalkInstance;

  /**
   * Ignore log entries above this level.
   */
  level?: LogLevel;

  /**
   * The function used to format log entries sent to the stream.
   */
  formatter?: LogEntryFormatter;

  /**
   * The function used to write buffers to the stream.
   */
  writer?: StreamWriter;
}

/**
 * A simple logger. It sends ANSI-colored messages to a stream.
 */
export class StreamLogger implements Logger {
  /**
   * The destination stream.
   */
  #stream: NodeJS.WritableStream;

  /**
   * The ANSI color utility.
   */
  #colors: ChalkInstance;

  /**
   * Entries with levels above this value will be ignored.
   */
  #level: LogLevel;

  /**
   * The function used to format log entries written to the stream.
   */
  #formatter: LogEntryFormatter;
  /**
   * The function used to write buffers to the stream.
   */
  #writer: StreamWriter;

  /**
   * Create a new logger.
   *
   * @param options - The configuration options
   */
  public constructor(options: StreamLoggerOptions) {
    const {
      stream = process.stderr,
      colors = chalk,
      level = LogLevel.INFO,
      formatter,
      writer,
    } = options;

    this.#stream = stream;
    this.#colors = colors;
    this.#level = level;
    this.#formatter =
      typeof formatter === "function" ? formatter : defaultFormatter;
    this.#writer = typeof writer === "function" ? writer : (s, b) => s.write(b);
  }

  public trace(message?: any, ...optionalParams: any[]): void {
    if (this.#level < LogLevel.TRACE) {
      return;
    }

    this.append({
      time: Date.now(),
      level: LogLevel.TRACE,
      message,
      extra: optionalParams,
    });
  }

  public debug(message?: any, ...optionalParams: any[]): void {
    if (this.#level < LogLevel.DEBUG) {
      return;
    }

    this.append({
      time: Date.now(),
      level: LogLevel.DEBUG,
      message,
      extra: optionalParams,
    });
  }

  public info(message?: any, ...optionalParams: any[]): void {
    if (this.#level < LogLevel.INFO) {
      return;
    }

    this.append({
      time: Date.now(),
      level: LogLevel.INFO,
      message,
      extra: optionalParams,
    });
  }

  public warn(message?: any, ...optionalParams: any[]): void {
    if (this.#level < LogLevel.WARN) {
      return;
    }

    this.append({
      time: Date.now(),
      level: LogLevel.WARN,
      message,
      extra: optionalParams,
    });
  }

  public error(message?: any, ...optionalParams: any[]): void {
    if (this.#level < LogLevel.ERROR) {
      return;
    }

    this.append({
      time: Date.now(),
      level: LogLevel.ERROR,
      message,
      extra: optionalParams,
    });
  }

  private append(entry: LogEntry) {
    this.#writer(this.#stream, this.#formatter(entry, this.#colors));
  }
}
