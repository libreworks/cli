/**
 * A function that returns whatever is passed in.
 *
 * @param a - The value to return
 * @returns The first (and only) argument
 * @typeParam T - The type accepted and returned by the function.
 */
export const IDENTITY = <T>(a: T) => a;

/**
 * A function that returns true if the first supplied argument is empty.
 *
 * @param v - The value to test for emptiness.
 * @returns Either true, if the argument is empty, otherwise false.
 */
export const IS_EMPTY = (v: any) => v === undefined || v === null || v === "";

/**
 * A function that returns true if the first supplied argument is a Promise.
 *
 * @param v - The value to test.
 * @returns True if the argument is a Promise.
 */
export const IS_PROMISE = <T>(v: any): v is Promise<T> =>
  v && typeof v.then === "function";
