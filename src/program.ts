import { Command } from "commander";
import { Streams } from "./streams.js";

/**
 * Arguments to create a new Program instance.
 */
export interface ProgramOptions {
  /**
   * The name of the program.
   */
  name?: string;

  /**
   * The program version (e.g. `1.2.3`)
   */
  version?: string;

  /**
   * The description of this program.
   */
  description?: string;
}

/**
 * The CLI program.
 */
export class Program {
  /**
   * Create a new Program instance.
   *
   * @param options - The configuration options.
   */
  public static create(options: ProgramOptions = {}) {
    // Load up the Commander Command object.
    const command = new Command(options.name);
    if (options.version) {
      command.version(options.version);
    }
    if (options.description) {
      command.description(options.description);
    }
    command
      .option(
        "-v, --verbose",
        "increases the verbosity of logs sent to stderr (maximum three times)",
        (_, previous) => previous + 1,
        1,
      )
      .option("--no-spinner", "hides the loading indicator")
      .option("--no-color", "disables ANSI color codes in output")
      .parse();

    const commandOpts = command.opts();
    return new Program(
      command,
      Streams.create({
        verbosity: commandOpts.verbose,
        color: commandOpts.color,
        spinner: commandOpts.spinner === false ? null : undefined,
      }),
    );
  }

  /**
   * The streams helper.
   */
  readonly #streams: Streams;

  /**
   * The command line parsing utility.
   */
  readonly #command: Command;

  /**
   * Creates a new CLI program.
   *
   * @param command - The Commander object.
   * @param streams - The Streams helper.
   * @ignore
   */
  public constructor(command: Command, streams: Streams) {
    this.#command = command;
    this.#streams = streams;
  }

  /**
   * The command line parsing utility.
   */
  public get command(): Command {
    return this.#command;
  }

  /**
   * The stream helper.
   */
  public get streams(): Streams {
    return this.#streams;
  }

  /**
   * Catch any errors issued by a function.
   *
   * @param fn - The action function to wrap
   * @returns A function that delegates to the one provided.
   */
  public wrap<T>(fn: (...args: any[]) => T): (...args: any[]) => Promise<void> {
    return async (...args: any[]) => {
      try {
        let awaited: Awaited<T> | undefined;
        const result = Promise.resolve(fn(...args));
        if (typeof result.then === "function") {
          awaited = await this.#streams.output.loading(result);
        }
        if (awaited) {
          this.#streams.output.write(String(awaited));
        }
      } catch (e) {
        this.#streams.output.fail(e as Error);
      }
    };
  }

  /**
   * The journey of a thousand miles begins with a single step.
   */
  public async start() {
    try {
      // Build the dependency injection container.
      // const container = await this.buildContainer();
      // Register commands with Commander.
      // await registerCommands(this.#command, container);
    } catch (startupError) {
      // Any errors which occur during the batch load can be handled here.
      this.#streams.output.fail(startupError as Error);
    }
  }
}
