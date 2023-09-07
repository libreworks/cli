import { chmod, mkdir, readFile, writeFile } from "fs/promises";
import { dirname } from "path";
import { parse, stringify } from "yaml";

/**
 * Used to read and write YAML configuration files.
 */
export class Yaml {
  #filename: string;
  #encoding: BufferEncoding;

  /**
   * Creates a new Yaml object.
   *
   * @param filename - The name of the file to wrap.
   * @param - The file encoding, `utf8` by default.
   */
  public constructor(filename: string, encoding: BufferEncoding = "utf8") {
    this.#filename = filename;
    this.#encoding = encoding;
  }

  /**
   * @returns The YAML filename.
   */
  public get filename(): string {
    return this.#filename;
  }

  /**
   * @returns The file encoding. (e.g. `utf8`)
   */
  public get encoding(): string {
    return this.#encoding;
  }

  /**
   * Change the mode of the file.
   *
   * @param mode - The octal mode to set.
   */
  public chmod(mode: number): Promise<void> {
    return chmod(this.#filename, mode);
  }

  /**
   * Read the contents of the configuration file.
   *
   * @returns Resolves to an object containing all defined config.
   */
  public async read(): Promise<Record<string, any>> {
    try {
      const contents = await readFile(this.#filename, this.#encoding);
      return parse(contents);
    } catch (e) {
      return {};
    }
  }

  /**
   * Writes the contents of the configuration file.
   *
   * @param config - The new configuration.
   * @returns Resolves with `undefined` if successful.
   */
  public async write(config: Record<string, any>) {
    await mkdir(dirname(this.#filename), { recursive: true });
    await writeFile(this.#filename, stringify(config), this.#encoding);
  }
}
