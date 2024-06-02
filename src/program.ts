import { Command, OptionValues } from "@commander-js/extra-typings";
import type { Logger } from "ts-log";
import { Output, OutputHelper } from "./output.js";
import { IS_PROMISE } from "./util/fn.js";

/**
 * A Commander object with helpful output utilities.
 *
 * @typeParam Args - The type of arguments this Command supports
 * @typeParam Opts - The type of options this Command supports
 */
export class Program<
  Args extends any[] = [],
  Opts extends OptionValues = {},
> extends Command<Args, Opts> {
  /**
   * The output utility.
   * @ignore
   */
  readonly #output: Output;

  /**
   * Create a new Program instance.
   *
   * @param output - The output helper
   * @param name - The name of this program
   *
   * @example
   * ```typescript
   * import { Output, Program } from "@libreworks/cli";
   *
   * const output = Output.create({});
   * const program = new Program(output, "My Program");
   * ```
   */
  public constructor(output: Output, name?: string) {
    super(name);
    this.#output = output;

    const { stdout, stderr } = output;

    this.configureOutput({
      writeOut: (s) => stdout.write(s),
      writeErr: (s) => stderr.write(s),
      getOutHelpWidth: () => stdout.columns,
      getErrHelpWidth: () => stderr.columns,
      outputError: (s) =>
        output.displayError(s.startsWith("error: ") ? s.substring(7) : s),
    });

    const cmd = this.option(
      "-v, --verbose",
      "increases the verbosity of logs (-v, -vv, -vvv)",
      (_, previous) => previous + 1,
      1,
    )
      .option("--no-spinner", "hides the loading indicator")
      .option("--no-color", "disables ANSI color codes in output");

    // @ts-ignore: "verbose" absolutely exists
    this.on("option:verbose", () => output.setLogLevel(cmd.opts().verbose));
    this.on("option:no-spinner", () => output.disableSpinner());
    this.on("option:no-color", () => output.disableColor());
  }

  /**
   * Gets the logging utility.
   *
   * @returns The logging utility
   */
  public get log(): Logger {
    return this.#output.log;
  }

  /**
   * Get the output utility.
   *
   * @returns The output utility.
   */
  public get output(): OutputHelper {
    return this.#output;
  }

  public createCommand(name?: string) {
    return new Program(this.#output, name);
  }

  /**
   * Wraps an action handler.
   *
   * The returned function will catch any errors issued by the original. It will
   * display the loading indicator if the original function returns a Promise.
   * Finally, it will write to stdout whatever is returned from the original
   * function.
   *
   * @param fn - The action function to wrap
   * @returns A function that delegates to the one provided.
   * @typeParam T - The type returned by `fn`
   *
   * @example
   * ```typescript
   * program.action(
   *   program.wrap(async (options, prg) => {
   *   // The loading indicator will display during this async function.
   *     assert(prg === program);
   *
   *     // Perform some async operation here.
   *
   *     return "This will be written to stdout";
   *   })
   * );
   * await program.parseAsync();
   * ```
   */
  public wrap<T>(
    fn: (this: this, ...args: [...Args, Opts, this]) => T | Promise<T>,
  ): (this: this, ...args: [...Args, Opts, this]) => Promise<void> {
    return async (...args: [...Args, Opts, this]) => {
      try {
        let awaited: T;
        const result = fn.apply(this, args);
        if (IS_PROMISE(result)) {
          awaited = await this.#output.spinDuring(result);
        } else {
          awaited = result;
        }
        if (awaited) {
          this.#output.write(String(awaited));
        }
      } catch (e) {
        this.#output.fail(e as Error);
      }
    };
  }
}
