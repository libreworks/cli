import { WriteStream } from "node:tty";
import { jest } from "@jest/globals";
import { StreamLogger } from "../src/io/logs";
import { Output } from "../src/output";
import { Program } from "../src/program";

describe("Program", () => {
  describe("#constructor", () => {
    // To ensure that Commander is using the stdout stream we provide it.
    test("uses the stdout stream", async () => {
      const stdout = new WriteStream(1);
      const stderr = new WriteStream(2);
      const outSpy = jest.spyOn(stdout, "write").mockImplementation(() => true);
      const output = Output.create({ stdout, stderr });
      const obj = new Program(output, "Example").exitOverride(() => {
        throw new Error("Fake!");
      });

      // Commander invokes `process.exit()` when you ask for the help screen.
      // To avoid that, we use the `.exitOverride()` method to throw an `Error`.
      // We might as well expect that `Error`.
      await expect(async () => {
        await obj.parseAsync(["--help"], { from: "user" });
      }).rejects.toThrow({ name: "Error", message: "Fake!" });

      // Expect the stdout.write method was called with the Help screen
      expect(outSpy).toHaveBeenCalledTimes(1);
      expect(outSpy).toHaveBeenCalledWith(expect.stringMatching("Example"));
    });

    // To ensure that Commander is using the stderr stream we provide it.
    test("uses the stderr stream", async () => {
      const stdout = new WriteStream(1);
      const stderr = new WriteStream(2);
      const errSpy = jest.spyOn(stderr, "write").mockImplementation(() => true);
      const output = Output.create({ stdout, stderr });

      const option = "non-existent";
      const obj = new Program(output, "Example")
        .showHelpAfterError(true)
        .exitOverride(() => {
          throw new Error("Fake!");
        });

      // Commander invokes `process.exit()` when you specify a nonexistent
      // option. To avoid that, we use the `.exitOverride()` method to throw an
      // `Error`. We might as well expect that `Error`.
      await expect(async () => {
        await obj.parseAsync([`--${option}`], { from: "user" });
      }).rejects.toThrow({ name: "Error", message: "Fake!" });

      // Expect the stderr.write method was called with the unrecognized option
      expect(errSpy).toHaveBeenCalledTimes(3);
      expect(errSpy).toHaveBeenCalledWith(
        expect.stringMatching(`unknown option '--${option}'`),
      );
    });
  });

  describe("#log", () => {
    test("behaves as expected", () => {
      const output = Output.create({});
      const obj = new Program(output);

      expect(obj.log).toBeInstanceOf(StreamLogger);
    });
  });

  describe("#output", () => {
    test("behaves as expected", () => {
      const output = Output.create({});
      const obj = new Program(output);

      expect(obj.output).toBe(output);
    });
  });

  describe("#createCommand", () => {
    test("behaves as expected", () => {
      const output = Output.create({});
      const obj = new Program(output);

      const actual = obj.command("subcommand", {});

      expect(actual).toBeInstanceOf(Program);
    });
  });

  describe("#wrap", () => {
    test("this scope is the program", async () => {
      const output = Output.create({});
      const obj = new Program(output);

      const fn: (this: typeof obj, options: {}, cmd: typeof obj) => void =
        function (_: {}, cmd: typeof obj) {
          expect(this).toBe(obj);
          expect(cmd).toBe(obj);
        };
      obj.action(obj.wrap(fn));

      await obj.parseAsync([]);
    });

    // To ensure that Commander is using the stderr stream we provide it.
    test("uses the stderr stream", async () => {
      const stdout = new WriteStream(1);
      const stderr = new WriteStream(2);
      const errSpy = jest.spyOn(stderr, "write").mockImplementation(() => true);
      const output = Output.create({ stdout, stderr });

      const expected = "Lorem ipsum dolor sit amet";

      // Commander invokes `process.exit()` when you ask for the help screen.
      // To avoid that, we use the `.exitOverride()` method to throw an `Error`.
      const obj: Program<[], {}> = new Program(output)
        .action(() => obj.error(expected))
        .exitOverride(() => {
          throw new Error("Fake!");
        });
      // We might as well expect that `Error`.
      await expect(async () => {
        await obj.parseAsync([]);
      }).rejects.toThrow({ name: "Error", message: "Fake!" });

      // Expect the stderr.write method was called with the unrecognized option
      expect(errSpy).toHaveBeenCalledTimes(1);
      expect(errSpy).toHaveBeenCalledWith(expect.stringMatching(expected));
    });

    test("fails on error", async () => {
      const output = Output.create({});
      const obj = new Program(output);
      const spy = jest.spyOn(output, "fail").mockImplementation(() => {});

      obj.action(
        obj.wrap(() => {
          throw new Error("Something bad");
        }),
      );

      await obj.parseAsync([]);

      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Error", message: "Something bad" }),
      );

      spy.mockRestore();
    });

    test("shows the spinner", async () => {
      const output = Output.create({});
      const obj = new Program(output);
      const spy = jest
        .spyOn(output, "spinDuring")
        .mockImplementation((v) => Promise.resolve(v));

      const expected = Promise.resolve("Hello, world!");
      obj.action(obj.wrap(() => expected));

      await obj.parseAsync([]);

      expect(spy).toHaveBeenCalledWith(expected);

      spy.mockRestore();
    });

    test("outputs the return value", async () => {
      const output = Output.create({});
      const obj = new Program(output);
      const spy = jest.spyOn(output, "write").mockImplementation(() => true);

      const expected = "Hello, world!";
      obj.action(obj.wrap(() => expected));

      await obj.parseAsync([]);

      expect(spy).toHaveBeenCalledWith(expected);

      spy.mockRestore();
    });
  });
});
