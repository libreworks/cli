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
