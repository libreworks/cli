import promptly, { Options as PromptlyOptions } from "promptly";
import { IDENTITY } from "./util/fn.js";
import {
  InputValidator,
  createEmptyValidator,
  createRegExpValidator,
} from "./util/validator.js";

/**
 * A function that formats the prompt message.
 */
export type Formatter = (message: string) => string;

/**
 * Constructor parameters for the Prompt class.
 */
export interface PromptOptions
  extends Omit<PromptlyOptions, "validator" | "input" | "output"> {
  /**
   * A function to format the message to display before the user input.
   */
  readonly formatter?: Formatter;
}

/**
 * A prompt for the user to complete.
 */
export class Prompt<T = string> {
  /**
   * A prompt that masks the characters and does not trim input. e.g. passwords.
   *
   * @param message - The message to display before the prompt.
   * @param intro - The intro (e.g. "Enter your credit card number")
   * @param validator - The validator function; must return sanitized input
   */
  public static forSecret(
    message: string,
    options?: PromptOptions,
    validator?: InputValidator<string>,
  ) {
    return new Prompt(message, validator, {
      ...options,
      silent: true,
      trim: false,
      replace: "*",
      default: "",
    });
  }

  /**
   * A prompt for a boolean value with an appropriate hint.
   *
   * @param message - The message to display before the prompt
   * @param fallback - The default value if the user just hits `enter`
   */
  public static forYesNo(message: string, fallback?: boolean) {
    let hint = "y/n";
    let filter = (v: any) => v === "y" || v === "Y";
    let regexp = /^[nyNY]$/;
    if (fallback !== undefined) {
      hint = fallback ? "Y/n" : "y/N";
      filter = (v) => (v === "" ? Boolean(fallback) : v === "y" || v === "Y");
      regexp = /^[nyNY]{0,1}$/;
    }
    return new Prompt<boolean>(
      message,
      createRegExpValidator(regexp, "You must enter Y, y, N, or n", filter),
    ).withHint(hint);
  }

  /**
   * The message to display before the prompt.
   */
  readonly #message: string;
  /**
   * The options to supply to Promptly.
   */
  readonly #options: PromptlyOptions;
  /**
   * The message producer function; must return a string
   */
  readonly #formatter: Formatter;

  /**
   * Creates a new Prompt.
   *
   * The `validator` function is passed a `string` value to sanitize and return.
   * If the user just hits the "enter" key at the prompt, the function will be
   * provided an empty string. In this case, you can choose to return a default
   * value, depending on your use case. It may also throw an `Error` if the user
   * has entered an invalid value.
   *
   * @param streams - The object containing stdin and stdout streams.
   * @param options - The construction options.
   */
  constructor(
    message: string,
    validator?: InputValidator<T>,
    options: PromptOptions = {},
  ) {
    this.#message = message;
    this.#options = { ...options };

    this.#formatter =
      options.formatter instanceof Function ? options.formatter : IDENTITY;
    this.#options.validator =
      validator instanceof Function ? validator : IDENTITY;
  }

  /**
   * Forces the user to enter a value for this prompt.
   *
   * @param failureMessage - The message to display for invalid values
   * @param validator - A function to transform the user entry
   * @returns A new Prompt with the validation applied
   */
  public required<V = string>(
    failureMessage: string,
    validator?: InputValidator<V>,
  ) {
    return new Prompt(
      this.#message,
      createEmptyValidator(failureMessage, validator),
      { ...this.#options, formatter: this.#formatter },
    );
  }

  /**
   * Forces the user to enter a value that matches a regular expression.
   *
   * @param pattern - The regular expression for validation
   * @param failureMessage - The message to show if validation fails
   * @param validator - The function to transform the result once validation succeeds
   * @returns A new Prompt with the validation applied
   */
  public matching<V = string>(
    pattern: RegExp | string,
    failureMessage: string,
    validator?: InputValidator<V>,
  ) {
    return new Prompt(
      this.#message,
      createRegExpValidator(pattern, failureMessage, validator),
      { ...this.#options, formatter: this.#formatter },
    );
  }

  /**
   * Appends a hint to the message (e.g. acceptable values).
   *
   * @param hint - The hint to append
   * @returns A new Prompt with the hint formatter applied
   */
  public withHint(hint: string): Prompt<T> {
    const formatter = (m: string) => `${this.#formatter(m)} [${hint}]`;
    return new Prompt(this.#message, this.#options.validator, {
      ...this.#options,
      formatter,
    });
  }

  /**
   * Dispatches a Prompt object and retrieves the user input.
   *
   * If the user sends the interrupt signal while we're prompting for input,
   * this method catches the Error and calls `process.exit(0)`.
   *
   * @param stdin - The stdin stream
   * @param stdout - The stdout stream
   * @returns The Promised sanitized value, or rejects when invalid.
   * @ignore
   */
  public async read(
    stdin: NodeJS.ReadableStream,
    stdout: NodeJS.WritableStream,
  ): Promise<T> {
    try {
      // Call the formatter to produce the message to present to the user.
      const message = this.#formatter(this.#message);

      // Use Promptly to send the message to the user and collect their input.
      // If the prompted value is invalid, promptly will catch error and retry.
      return (await promptly.prompt(message, {
        ...this.#options,
        input: stdin,
        output: stdout,
      })) as unknown as T;
    } catch (e) {
      // Handle the error caused by the user sending an interruption signal.
      // @ts-ignore
      if (e.name === "Error" && e.message === "canceled") {
        // Exit gracefully.
        process.exit(0);
      }
      throw e;
    }
  }
}
