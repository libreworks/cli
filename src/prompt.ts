import promptly, { Options as PromptlyOptions } from "promptly";
import type { Mapper, Formatter, Validator, StreamProvider } from "./types.js";
import { IDENTITY } from "./util/fn.js";
import {
  createEmptyValidator,
  createRegExpValidator,
} from "./util/validator.js";

/**
 * Constructor parameters for the Prompt class.
 */
export interface PromptOptions
  extends Omit<PromptlyOptions, "validator" | "input" | "output"> {
  /**
   * A function to format the message displayed before the user input.
   */
  readonly formatter?: Formatter;
}

/**
 * A prompt for the user to complete.
 *
 * @typeParam T - The type produced by the prompt, string if not specified
 */
export class Prompt<T = string> {
  /**
   * A prompt that masks the characters and does not trim input. e.g. passwords.
   *
   * @param message - The message to display before the prompt.
   * @param options - The options for the prompt.
   * @param validator - The validator function; must return sanitized input
   */
  public static forSecret(
    message: string,
    options?: PromptOptions,
    validator?: Validator<string>,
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
   * @param message - The message to display before the prompt.
   * @param validator - The validator function; must return sanitized input.
   * @param options - The construction options.
   * @typeParam T - The type produced by the prompt, string if not specified
   */
  constructor(
    message: string,
    validator?: Validator<T>,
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
   * @param filter - A function to transform the user entry
   * @returns A new Prompt with the validation applied
   * @typeParam V - The type returned by the validator (string by default)
   *
   * @example
   * ```typescript
   * const requiredInt: Prompt<number> = new Prompt("Enter an integer")
   *   .required("You must enter an integer", (v) => parseInt(v));
   * ```
   */
  public required<V = string>(failureMessage: string, filter?: Mapper<any, V>) {
    return new Prompt(
      this.#message,
      createEmptyValidator(failureMessage, filter),
      { ...this.#options, formatter: this.#formatter },
    );
  }

  /**
   * Forces the user to enter a value that matches a regular expression.
   *
   * @param pattern - The regular expression for validation
   * @param failureMessage - The message to show if validation fails
   * @param filter - A function to transform the result once validation succeeds
   * @returns A new Prompt with the validation applied
   * @typeParam V - The type returned by the validator (string by default)
   *
   * @example
   * ```typescript
   * const letters: Prompt = new Prompt("Enter lowercase letters")
   *   .matching(/^[a-z]+$/, "Only lowercase letters are accepted");
   * ```
   */
  public matching<V = string>(
    pattern: RegExp | string,
    failureMessage: string,
    filter?: Mapper<any, V>,
  ) {
    return new Prompt(
      this.#message,
      createRegExpValidator(pattern, failureMessage, filter),
      { ...this.#options, formatter: this.#formatter },
    );
  }

  /**
   * Appends a hint to the message (e.g. acceptable values).
   *
   * @param hint - The hint to append
   * @returns A new Prompt with the hint formatter applied
   *
   * @example
   * ```typescript
   * const validator = (v) => {
   *   if (!["sunday", "monday"].includes(v.toLowerCase())) {
   *     throw new Error("Enter either Sunday or Monday");
   *   }
   *   return v;
   * };
   * const defaultDay = "Sunday";
   * // This prompt would output: `Enter a day [Sunday]: `
   * const weekday = new Prompt(
   *   "Enter a day",
   *   validator,
   *   { default: defaultDay }
   * ).withHint(defaultDay);
   * ```
   */
  public withHint(hint: string): Prompt<T> {
    const formatter = (m: string) => `${this.#formatter(m)} [${hint}]`;
    return new Prompt(this.#message, this.#options.validator, {
      ...this.#options,
      formatter,
    });
  }

  /**
   * Display a prompt to the user and await their input or selection.
   *
   * If the user sends the interrupt signal while we're prompting for input,
   * this method catches the Error and calls `process.exit(0)`.
   *
   * @param streams - The streams helper
   * @returns The Promised sanitized value, or rejects when invalid.
   * @ignore
   */
  public async read(streams: StreamProvider): Promise<T> {
    try {
      // Call the formatter to produce the message to present to the user.
      const message = this.#formatter(this.#message);

      // Use Promptly to send the message to the user and collect their input.
      // If the prompted value is invalid, promptly will catch error and retry.
      return (await promptly.prompt(message, {
        ...this.#options,
        input: streams.stdin,
        output: streams.stdout,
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
