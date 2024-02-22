/**
 * A primitive value that can be expressed in YAML.
 */
export type Primitive = number | string | boolean;

/**
 * A configuration object.
 */
export class ValueSet {
  readonly #values: Record<string, Record<string, Primitive>>;

  /**
   * Creates a new configuration object.
   *
   * @param values - The configuration values.
   */
  public constructor(values?: Record<string, Record<string, Primitive>>) {
    let imported: Record<string, Record<string, Primitive>> = {};
    if (values !== undefined) {
      if (typeof values !== "object") {
        throw new TypeError("values must be an object");
      }
      for (const [namespace, pairs] of Object.entries(values)) {
        if (typeof pairs !== "object") {
          continue;
        }
        let importedPairs: Record<string, Primitive> = {};
        for (const [key, value] of Object.entries(pairs)) {
          if (value === Object(value)) {
            continue;
          }
          importedPairs[key] = value;
        }
        imported[namespace] = importedPairs;
      }
    }
    this.#values = imported;
  }

  /**
   * Sets a value in the configuration.
   *
   * @param namespace - The namespace under which to save the value.
   * @param key - The key under which to save the value.
   * @param value - The configuration value.
   */
  public set(namespace: string, key: string, value: Primitive): void {
    if (!(namespace in this.#values)) {
      this.#values[namespace] = {};
    }
    this.#values[namespace][key] = value;
  }

  /**
   * Removes a value from the configuration.
   *
   * @param namespace - The namespace under which to save the value.
   * @param key - The key to remove.
   */
  public remove(namespace: string, key: string): void {
    if (!(namespace in this.#values)) {
      return;
    }
    delete this.#values[namespace][key];
  }

  /**
   * Clears all values from a namespace.
   *
   * @param namespace - The namespace under which to save the value.
   */
  public clear(namespace: string): void {
    if (!(namespace in this.#values)) {
      return;
    }
    delete this.#values[namespace];
  }

  /**
   * Gets a value from the configuration.
   *
   * @param namespace - The namespace under which to save the value.
   * @param key - The key under which to save the value.
   * @param defaultValue - If not found, return this.
   * @returns The value found, or the `defaultValue` parameter if none.
   */
  public get(
    namespace: string,
    key: string,
    defaultValue?: Primitive,
  ): Primitive | undefined {
    return (this.#values[namespace] || {})[key] || defaultValue;
  }

  /**
   * Gets all values in a namespace.
   *
   * @param namespace - The namespace of the values to retrieve.
   * @returns All values within the given namespace.
   */
  public all(namespace: string): Map<string, Primitive> {
    return namespace in this.#values
      ? new Map(Object.entries(this.#values[namespace]))
      : new Map();
  }

  /**
   * Exports a deep copy of the configuration values.
   *
   * @returns A deep copy of the configuration values.
   */
  public export(): Record<string, Record<string, Primitive>> {
    return JSON.parse(JSON.stringify(this.#values));
  }
}
