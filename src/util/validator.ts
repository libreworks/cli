import type { Validator, Predicate } from "../types.js";
import { IDENTITY, IS_EMPTY as isEmpty } from "../util/fn.js";

const isNotEmpty = (v: any) => !isEmpty(v);

/**
 * Creates a validator thows an Error if the predicate evaluates false.
 *
 * @param failureMessage - The message to show if validation fails
 * @param predicate - A function that returns true if the argument is valid
 * @param validator - A function to transform the result once validation succeeds
 * @returns The validator function
 * @typeParam T - The type returned by the validator
 */
export function createPredicateValidator<T>(
  failureMessage: string,
  predicate: Predicate,
  validator?: Validator<T>,
): Validator<T> {
  const filter =
    validator instanceof Function ? validator : (IDENTITY as Validator<T>);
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
 * @typeParam T - The type returned by the validator (string by default)
 */
export function createEmptyValidator<T = string>(
  failureMessage: string,
  validator?: Validator<T>,
): Validator<T> {
  return createPredicateValidator(failureMessage, isNotEmpty, validator);
}

/**
 * Produces a function that can be used as a validator based on a regular expression.
 *
 * @param pattern - The regular expression for validation
 * @param failureMessage - The message to show if validation fails
 * @param validator - A function to transform the result once validation succeeds
 * @returns The validator function
 * @typeParam T - The type returned by the validator (string by default)
 */
export function createRegExpValidator<T = string>(
  pattern: RegExp | string,
  failureMessage: string,
  validator?: Validator<T>,
): Validator<T> {
  const regexp = pattern instanceof RegExp ? pattern : new RegExp(`${pattern}`);
  return createPredicateValidator(
    failureMessage,
    (v: any) => regexp.test(v),
    validator,
  );
}
