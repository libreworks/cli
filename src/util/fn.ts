/**
 * A function that returns whatever is passed in.
 */
export const IDENTITY = <T>(a: T) => a;

/**
 * A function that returns true if the first supplied argument is empty.
 *
 * @param v - The value to test for emptiness.
 * @returns Either true, if the argument is empty, otherwise false.
 */
export const IS_EMPTY = (v: any) => v === undefined || v === null || v === "";
