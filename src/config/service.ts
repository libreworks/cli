import { YamlValueSet } from "../io/yaml-value-set.js";

/**
 * Provides management of configuration settings.
 */
export class ConfigService {
  /**
   * Creates a new ConfigService.
   *
   * @param directory - The configuration directory.
   * @param encoding - The encoding for the config file.
   */
  public static async create(
    directory: string,
    encoding: BufferEncoding = "utf8",
  ): Promise<YamlValueSet> {
    return YamlValueSet.create(directory, "config.yaml", encoding);
  }
}
