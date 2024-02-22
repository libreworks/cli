import type { WriteStream } from "tty";
import { Input } from "./input.js";
import { Output, OutputOptions } from "./output.js";
import type { StreamProvider } from "./types.js";

/**
 * The options to create a new Streams instance.
 */
export interface StreamsOptions extends OutputOptions {
  /**
   * The standard input stream
   *
   * @default - process.stdin
   */
  stdin?: NodeJS.ReadableStream;

  /**
   * The standard output stream
   *
   * @default - process.stdout
   */
  stdout?: WriteStream;

  /**
   * The standard error stream
   *
   * @default - process.stderr
   */
  stderr?: WriteStream;
}

/**
 * Simplifies collecting input and displaying output in CLI programs.
 */
export class Streams implements StreamProvider {
  /**
   * Creates a new Streams instance.
   *
   * @param options - The configuration options
   */
  public static create(options: StreamsOptions = {}) {
    const {
      stdin = process.stdin,
      stdout = process.stdout,
      stderr = process.stderr,
      ...outputOpts
    } = options;

    return new Streams(
      Input.create(stdin),
      Output.create({ ...outputOpts, stderr, stdout }),
    );
  }

  /**
   * The stdin stream.
   */
  readonly #input: Input;

  /**
   * The output helper.
   */
  readonly #output: Output;

  /**
   * Creates a new Streams instance.
   *
   * @param stdin - The stdin stream.
   * @param stdout - The stdout stream.
   */
  public constructor(input: Input, output: Output) {
    this.#input = input;
    this.#output = output;
  }

  /**
   * Gets the stdin stream.
   */
  public get stdin(): NodeJS.ReadableStream {
    return this.#input.stdin;
  }

  /**
   * Gets the stdout stream.
   */
  public get stdout(): NodeJS.WritableStream {
    return this.#output.stdout;
  }

  /**
   * Gets the stderr stream.
   */
  public get stderr(): NodeJS.WritableStream {
    return this.#output.stderr;
  }

  /**
   * The input helper.
   */
  public get input(): Input {
    return this.#input;
  }

  /**
   * The output helper.
   */
  public get output(): Output {
    return this.#output;
  }
}
