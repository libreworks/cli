import type { WriteStream } from "node:tty";

/**
 * Writes a buffer to a writable stream.
 *
 * @example
 * ```typescript
 * const writer: StreamWriter = (stream, buffer) => stream.write(buffer);
 * // Outputs `Hello, world!`
 * writer(process.stdout, "Hello, world!");
 * ```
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

/**
 * A function that transforms one value into another.
 *
 * @typeParam A - The incoming value
 * @typeParam B - The outgoing value
 *
 * @example
 * ```typescript
 * const toNumber: Mapper<string,number> = (input) => parseInt(input);
 * // Outputs 1.25
 * console.log(toNumber("1.25"));
 * ```
 */
export type Mapper<A, B> = (input: A) => B;

/**
 * A function that returns true or false based on the first argument.
 *
 * @typeParam T - The type accepted by the predicate
 *
 * @example
 * ```typescript
 * const isArray: Predicate = (input) => Array.isArray(input);
 * // Outputs `false`
 * console.log(isArray(undefined));
 * ```
 */
export type Predicate<T = any> = Mapper<T, boolean>;

/**
 * A function that accepts and returns a string, possibly modifying the value.
 *
 * @example
 * ```typescript
 * const htmlTagger: Formatter = (message: string) => `<${message}>`;
 * // Outputs `<div>`
 * console.log(htmlTagger('div'));
 * ```
 */
export type Formatter<T = string> = Mapper<T, string>;

/**
 * A function that asserts a user-supplied value is valid.
 *
 * A validator should throw an Error if the user-supplied value is invalid. It
 * must return a value; a validator may return the original argument or it may
 * transform it into another type, for example a string into a number.
 *
 * @typeParam T - The type produced by the validator, string if not specified
 *
 * @example
 * ```typescript
 * const validator: Validator<number> = (v) => {
 *   if (!/^\d+$/.test(v)) {
 *     throw new Error("Invalid number");
 *   }
 *   return parseInt(v);
 * };
 * ```
 */
export type Validator<T = string> = Mapper<any, T>;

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
  stdout: WriteStream;

  /**
   * The stderr stream.
   */
  stderr: WriteStream;
}
