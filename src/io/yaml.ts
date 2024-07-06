import { readFile } from "node:fs/promises";
import { parse, stringify } from "yaml";
import { File } from "./file.js";

/**
 * Used to read and write YAML configuration files.
 */
export class YamlFile extends File {
  /**
   * Read the contents of the configuration file.
   *
   * @returns Resolves to an object containing all defined config.
   */
  public async read(): Promise<Record<string, any>> {
    try {
      const contents = await readFile(this.filename, this.encoding);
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
  public write(config: Record<string, any>): Promise<void> {
    return this.save(stringify(config));
  }
}
