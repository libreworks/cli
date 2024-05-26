import { jest } from "@jest/globals";
import { StreamLogger } from "../src/io/logs";
import { Output } from "../src/output";
import { Program } from "../src/program";

describe("Program", () => {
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
