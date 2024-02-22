/**
 * You can use this object to interact with the user input.
 */
export class Input {
  /**
   * Creates a new Streams instance.
   *
   * @param stdin - The standard input stream
   */
  public static create(stdin: NodeJS.ReadableStream) {
    return new Input(stdin);
  }

  /**
   * The stdin stream.
   * @ignore
   */
  readonly #stdin: NodeJS.ReadableStream;

  /**
   * Creates a new Input.
   *
   * @param stdin - The stdin stream.
   * @param stdout - The stdout stream.
   */
  public constructor(stdin: NodeJS.ReadableStream) {
    this.#stdin = stdin;
  }

  /**
   * Gets the stdin stream.
   */
  public get stdin(): NodeJS.ReadableStream {
    return this.#stdin;
  }
}
