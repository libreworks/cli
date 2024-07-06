import { join } from "node:path";
import { YamlFile } from "./yaml.js";
import { Primitive, ValueSet } from "../util/value-set.js";

/**
 * Loads a value set from a YAML file and allows modifications.
 */
export class YamlValueSet {
  /**
   * Creates a new YamlValueSet.
   *
   * @param directory - The configuration directory.
   * @param encoding - The encoding for the file (e.g. `utf8`).
   * @param mode - The octal mode of the file (e.g. `0o664`).
   */
  public static async create(
    directory: string,
    filename: string,
    encoding: BufferEncoding = "utf8",
    mode?: number,
  ) {
    const storage = new YamlFile(join(directory, filename), encoding, mode);
    const settings = new ValueSet(await storage.read());
    return new YamlValueSet(storage, settings);
  }

  #storage: YamlFile;
  #settings: ValueSet;

  /**
   * Creates a new YamlValueSet.
   *
   * @param storage - The YAML persistence helper.
   * @param settings - The loaded config settings.
   * @param mode - Optional, the octal mode of the file.
   */
  public constructor(storage: YamlFile, settings: ValueSet) {
    this.#storage = storage;
    this.#settings = settings;
  }

  /**
   * @returns the YAML filename.
   */
  public get filename(): string {
    return this.#storage.filename;
  }

  /**
   * @returns the YAML file encoding. (e.g. `utf8`).
   */
  public get encoding(): BufferEncoding {
    return this.#storage.encoding;
  }

  /**
   * @returns the file mode (e.g. `0o644`).
   */
  public get mode(): number | undefined {
    return this.#storage.mode;
  }

  /**
   * Gets a value from the configuration.
   *
   * @param group - The group under which to save the value.
   * @param key - The key under which to save the value.
   * @param defaultValue - If not found, return this.
   * @returns The requested value
   */
  public get(
    group: string,
    key: string,
    defaultValue?: number | string | boolean,
  ): number | string | boolean | undefined {
    return this.#settings.get(group, key, defaultValue);
  }

  /**
   * Sets a value..
   *
   * @param group - The group under which to save the value.
   * @param key - The key under which to save the value.
   * @param value - The configuration value.
   */
  public set(group: string, key: string, value: Primitive) {
    this.#settings.set(group, key, value);
  }

  /**
   * Remove a key from a group.
   *
   * @param group - The group of the key to remove
   * @param key - The key remove
   */
  public remove(group: string, key: string) {
    this.#settings.remove(group, key);
  }

  /**
   * Remove all secrets in a group.
   *
   * @param group - The group of the values to clear
   */
  public clear(group: string) {
    this.#settings.clear(group);
  }

  /**
   * Gets all values in a group.
   *
   * @param group - The group of the values to retrieve.
   * @return All values within the given group.
   */
  public all(group: string): Map<string, Primitive> {
    return this.#settings.all(group);
  }

  /**
   * Exports a deep copy of the value set.
   *
   * @returns A deep copy of the value set.
   */
  public export(): Record<string, Record<string, Primitive>> {
    return this.#settings.export();
  }

  /**
   * Saves the configuration to the filesystem.
   */
  public async save(): Promise<void> {
    await this.#storage.write(this.#settings.export());
  }

  /**
   * Sets a value in the configuration and saves everything to the filesystem.
   *
   * @param group - The group under which to save the value.
   * @param key - The key under which to save the value.
   * @param value - The configuration value.
   */
  public async setAndSave(
    group: string,
    key: string,
    value: string,
  ): Promise<void> {
    this.set(group, key, value);
    await this.save();
  }
}
