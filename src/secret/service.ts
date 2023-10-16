import { YamlValueSet } from "../io/yaml-value-set.js";

/**
 * Provides management of secret values for Miles core and plugins.
 */
export class SecretService {
  /**
   * Creates a new SecretService.
   *
   * @param directory - The configuration directory.
   * @param encoding - The encoding for the secrets file.
   */
  public static async create(
    directory: string,
    encoding: BufferEncoding = "utf8",
  ): Promise<YamlValueSet> {
    return YamlValueSet.create(directory, "secrets.yaml", encoding, 0o600);
  }
}
