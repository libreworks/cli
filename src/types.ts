/**
 * A primitive value that can be expressed in YAML.
 */
export type Primitive = number | string | boolean;

/**
 * A generic type or `undefined`.
 */
export type Maybe<T> = T | undefined;

/**
 * A function that returns true or false based on the first argument.
 */
export type Predicate<T = any> = (input: T) => boolean;

/**
 * A function that accepts and returns a string, possibly modifying the value.
 */
export type MessageFormatter = (message: string) => string;

/**
 * A function that asserts a user-supplied value is valid.
 *
 * A validator should throw an Error if the user-supplied value is invalid. It
 * must return a value; a validator may return the original argument or it may
 * transform it into another type, for example a string into a number.
 *
 * @template T - The type produced by the validator, string if not specified
 */
export type InputValidator<T = string> = (value: any) => T;

/**
 * An object that contains the standard input, output, and error streams.
 */
export interface StreamProvider {
  /**
   * The stdin stream.
   */
  stdin: NodeJS.ReadableStream;

  /**
   * The stdout stream.
   */
  stdout: NodeJS.WritableStream;

  /**
   * The stderr stream.
   */
  stderr: NodeJS.WritableStream;
}
