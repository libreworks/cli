import type { WriteStream } from "tty";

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

/**
 * A function that returns true or false based on the first argument.
 *
 * @typeParam T - The type accepted by the predicate
 */
export type Predicate<T = any> = (input: T) => boolean;

/**
 * A function that accepts and returns a string, possibly modifying the value.
 */
export type Formatter = (message: string) => string;

/**
 * A function that transforms one value into another.
 *
 * @typeParam A - The incoming value
 * @typeParam B - The outgoing value
 */
export type Mapper<A, B> = (input: A) => B;

/**
 * A function that asserts a user-supplied value is valid.
 *
 * A validator should throw an Error if the user-supplied value is invalid. It
 * must return a value; a validator may return the original argument or it may
 * transform it into another type, for example a string into a number.
 *
 * @typeParam T - The type produced by the validator, string if not specified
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
