import type { Predicate } from "../types.js";
import { IDENTITY, IS_EMPTY as isEmpty } from "../util/fn.js";

const isNotEmpty = (v: any) => !isEmpty(v);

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
 * Creates a validator thows an Error if the predicate evaluates false.
 *
 * @param failureMessage - The message to show if validation fails
 * @param predicate - A function that returns true if the argument is valid
 * @param validator - A function to transform the result once validation succeeds
 * @returns The validator function
 */
export function createPredicateValidator<T>(
  failureMessage: string,
  predicate: Predicate,
  validator?: InputValidator<T>,
): InputValidator<T> {
  const filter =
    validator instanceof Function ? validator : (IDENTITY as InputValidator<T>);
  return (v: any) => {
    if (!predicate(v)) {
      throw new Error(failureMessage);
    }
    return filter(v);
  };
}

/**
 * Produces a function that can be used as a validator for empty strings.
 *
 * @param failureMessage - The message to show if validation fails
 * @param validator - A function to transform the result once validation succeeds
 * @returns The validator function
 */
export function createEmptyValidator<T = string>(
  failureMessage: string,
  validator?: InputValidator<T>,
): InputValidator<T> {
  return createPredicateValidator(failureMessage, isNotEmpty, validator);
}

/**
 * Produces a function that can be used as a validator based on a regular expression.
 *
 * @param pattern - The regular expression for validation
 * @param failureMessage - The message to show if validation fails
 * @param validator - A function to transform the result once validation succeeds
 * @returns The validator function
 */
export function createRegExpValidator<T = string>(
  pattern: RegExp | string,
  failureMessage: string,
  validator?: InputValidator<T>,
): InputValidator<T> {
  const regexp = pattern instanceof RegExp ? pattern : new RegExp(`${pattern}`);
  return createPredicateValidator(
    failureMessage,
    (v: any) => regexp.test(v),
    validator,
  );
}
