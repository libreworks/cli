import { chmod, mkdir, writeFile } from "fs/promises";
import { dirname } from "path";
import { Maybe } from "../types.js";

/**
 * The types that can be accepted by fs/promises.writeFile.
 */
export type FileContent = Parameters<typeof writeFile>[1];

/**
 * Used to read and write files in a known location.
 */
export class File {
  #filename: string;
  #encoding: BufferEncoding;
  #mode: Maybe<number>;

  /**
   * Creates a new File.
   *
   * @param filename - The name of the file to wrap.
   * @param encoding - The file encoding, `utf8` by default.
   * @param mode - Optional, the file mode (e.g. `0o600`), not set by default.
   */
  public constructor(
    filename: string,
    encoding: BufferEncoding = "utf8",
    mode?: number,
  ) {
    this.#filename = filename;
    this.#encoding = encoding;
    this.#mode = mode;
  }

  /**
   * @returns The YAML filename.
   */
  public get filename(): string {
    return this.#filename;
  }

  /**
   * @returns The file encoding. (e.g. `utf8`).
   */
  public get encoding(): BufferEncoding {
    return this.#encoding;
  }

  /**
   * @returns The file mode. (e.g. `0o644`).
   */
  public get mode(): Maybe<number> {
    return this.#mode;
  }

  /**
   * Writes the contents of the configuration file.
   *
   * @param config - The new configuration.
   * @returns Resolves with `undefined` if successful.
   */
  protected async save(content: FileContent): Promise<void> {
    await mkdir(dirname(this.filename), { recursive: true });
    await writeFile(this.filename, content, this.encoding);
    if (this.mode) {
      await chmod(this.filename, this.mode);
    }
  }
}
