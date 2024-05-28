import type { Mapper, Validator, Predicate } from "../types.js";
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
export function createPredicateValidator<A, B>(
  failureMessage: string,
  predicate: Predicate<A>,
  mapper?: Mapper<A, B>,
): Validator<B> {
  const filter =
    mapper instanceof Function ? mapper : (IDENTITY as Mapper<A, B>);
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
export function createEmptyValidator<A = any, B = string>(
  failureMessage: string,
  mapper?: Mapper<A, B>,
): Validator<B> {
  return createPredicateValidator(failureMessage, isNotEmpty, mapper);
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
export function createRegExpValidator<A = any, B = string>(
  pattern: RegExp | string,
  failureMessage: string,
  mapper?: Mapper<A, B>,
): Validator<B> {
  const regexp = pattern instanceof RegExp ? pattern : new RegExp(`${pattern}`);
  return createPredicateValidator(
    failureMessage,
    (v: any) => regexp.test(v),
    mapper,
  );
}
