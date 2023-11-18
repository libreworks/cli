import promptly from "promptly";
import { IDENTITY } from "../util/fn.js";

export type InputValidator<T> = (value: any) => T;

/**
 * Produces a function that can be used as a validator for empty strings.
 *
 * @param failureMessage - The message to show if validation fails
 * @param inputFilter - The function to transform the result once validation succeeds
 * @returns The validator function
 */
export function createEmptyValidator(
  failureMessage: string,
): InputValidator<string>;
export function createEmptyValidator<T>(
  failureMessage: string,
  inputFilter: InputValidator<T>,
): InputValidator<T>;
export function createEmptyValidator<T = string>(
  failureMessage: string,
  inputFilter?: InputValidator<T>,
) {
  const filter =
    inputFilter instanceof Function
      ? inputFilter
      : (IDENTITY as InputValidator<T>);
  return (v: string | undefined) => {
    if (v === undefined || v === null || v === "") {
      throw new Error(failureMessage);
    }
    return filter(v);
  };
}

/**
 * Produces a function that can be used as a validator based on a regular expression.
 *
 * @param pattern - The regular expression for validation
 * @param failureMessage - The message to show if validation fails
 * @param inputFilter - The function to transform the result once validation succeeds
 * @returns The validator function
 */
export function createRegExpValidator(
  pattern: RegExp | string,
  failureMessage: string,
): InputValidator<string>;
export function createRegExpValidator<T>(
  pattern: RegExp | string,
  failureMessage: string,
  inputFilter: InputValidator<T>,
): InputValidator<T>;
export function createRegExpValidator<T = string>(
  pattern: RegExp | string,
  failureMessage: string,
  inputFilter?: InputValidator<T>,
) {
  const regularExpression =
    pattern instanceof RegExp ? pattern : new RegExp(`${pattern}`);
  const filter =
    inputFilter instanceof Function
      ? inputFilter
      : (IDENTITY as InputValidator<T>);
  return (v: string) => {
    if (!regularExpression.test(v)) {
      throw new Error(failureMessage);
    }
    return filter(v);
  };
}

/**
 * Prompts the user for a value.
 *
 * The `validator` function is passed a `string` value to sanitize and return.
 * It may also throw an `Error` for invalid values.
 *
 * If the user sends the interrupt signal while we're prompting for input,
 * this method catches the Error and calls `process.exit(0)`.
 *
 * @param message - The message to show when we prompt for the value.
 * @param validator - The validation function; must return sanitized value.
 * @param password – Provide `true` to mask input and not trim.
 * @returns The Promised sanitized value, or rejects when invalid.
 */
export async function prompt<T>(
  message: string,
  validator?: InputValidator<T>,
  hidden: boolean = false,
): Promise<T> {
  try {
    const options = hidden
      ? { silent: true, trim: false, replace: "*", default: "" }
      : {};
    // If the prompted value is invalid, promptly will catch error and retry.
    return (await promptly.prompt(message, {
      validator,
      ...options,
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

/**
 * Constructor parameters for the Prompt class.
 */
export type PromptOptions = {
  /**
   * The intro (e.g. "Enter a new password")
   */
  intro?: string;

  /**
   * The hint (e.g. "y/n")
   */
  hint?: string;

  /**
   * Whether the user input should be masked
   */
  hidden?: boolean;
};

/**
 * A prompt for the user to complete.
 */
export class Prompt<T = string> {
  /**
   * The intro (e.g. "Enter a new password")
   */
  #intro?: string;
  /**
   * The hint (e.g. "y/n")
   */
  #hint?: string;
  /**
   * The validator function; must return sanitized input
   */
  #validator: InputValidator<T>;
  /**
   * Whether the user input should be masked
   */
  #hidden: boolean;

  /**
   * Creates a new Prompt.
   *
   * The `validator` function is passed a `string` value to sanitize and return.
   * If the user just hits the "enter" key at the prompt, the function will be
   * provided an empty string. In this case, you can choose to return a default
   * value, depending on your use case. It may also throw an `Error` if the user
   * has entered an invalid value.
   *
   * @param options - The construction options.
   */
  constructor(options: PromptOptions = {}, validator?: InputValidator<T>) {
    const { intro, hint, hidden } = options;
    this.#intro = intro ? `${intro}` : undefined;
    this.#hint = hint ? `${hint}` : undefined;
    this.#validator =
      validator instanceof Function
        ? validator
        : (IDENTITY as InputValidator<T>);
    this.#hidden = Boolean(hidden);
  }

  /**
   * @returns The intro; text to display before the prompt
   */
  get intro() {
    return this.#intro;
  }

  /**
   * @returns The hint; assistive text such as acceptable values
   */
  get hint() {
    return this.#hint;
  }

  /**
   * @returns The validator function
   */
  get validator() {
    return this.#validator;
  }

  /**
   * @returns Whether the input should be masked with asterisks
   */
  get hidden() {
    return this.#hidden;
  }
  /**
   * Dispatches a Prompt object and retrieves the user input.
   *
   * @return {any} The user response, filtered by the validator
   */
  public read(): Promise<T> {
    const message = [`${this.#intro}`];
    if (this.#hint) {
      message.push(` [${this.#hint}]`);
    }
    return prompt(message.join(""), this.#validator, this.#hidden);
  }
}

/**
 * A prompt for Y, y, N, and n that returns a boolean.
 */
export class YesNoPrompt extends Prompt<boolean> {
  /**
   * Creates a new YesNoPrompt.
   *
   * @param intro - The intro (e.g. "Would you walk 500 miles?")
   * @param fallback - The default value if the user just hits `enter`
   */
  constructor(intro: string, fallback?: boolean) {
    let hint = "y/n";
    let filter = (v: any) => v === "y" || v === "Y";
    let regexp = /^[nyNY]$/;
    if (fallback !== undefined) {
      hint = fallback ? "Y/n" : "y/N";
      filter = (v) => (v === "" ? Boolean(fallback) : v === "y" || v === "Y");
      regexp = /^[nyNY]{0,1}$/;
    }
    super(
      { hint, intro },
      createRegExpValidator(regexp, "You must enter Y, y, N, or n", filter),
    );
  }
}
