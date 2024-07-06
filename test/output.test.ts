import { EOL } from "node:os";
import { WriteStream } from "node:tty";
import { jest } from "@jest/globals";
import chalk from "chalk";
import { LogLevel } from "../src/io/logs.js";
import { Spinner } from "../src/io/spinner.js";
import { Output } from "../src/output.js";

describe("Output", () => {
  describe("#stdout", () => {
    test("should return the default values", () => {
      const object = Output.create();
      expect(object.stdout).toBe(process.stdout);
    });

    test("should return the provided values", () => {
      const stdout = new WriteStream(1);
      const object = Output.create({ stdout });
      expect(object.stdout).toBe(stdout);
    });
  });

  describe("#stderr", () => {
    test("should return the default values", () => {
      const object = Output.create();
      expect(object.stderr).toBe(process.stderr);
    });

    test("should return the provided values", () => {
      const stderr = new WriteStream(2);
      const object = Output.create({ stderr });
      expect(object.stderr).toBe(stderr);
    });
  });

  describe("#colors", () => {
    test("should return default chalk instance", () => {
      const object = Output.create({});
      expect(object.colors).toBe(chalk);
    });

    test("should return custom chalk instance", () => {
      const object = Output.create({ color: false });
      expect(object.colors.level).toStrictEqual(0);
    });
  });

  describe("#disableColor", () => {
    test("should disable color on the chalk instance", () => {
      const object = Output.create({});
      object.disableColor();
      expect(object.colors.level).toStrictEqual(0);
    });
  });

  describe("#setLogLevel", () => {
    test("should behave as expected", () => {
      const stderr = new WriteStream(2);
      const writeSpy = jest.spyOn(stderr, "write").mockReturnValue(true);
      const object = Output.create({ stderr });
      const expected = LogLevel.SILENT;
      object.setLogLevel(expected);
      object.log.warn("Message");
      expect(writeSpy).not.toHaveBeenCalled();
    });
  });

  describe("#fail", () => {
    it("should do its thing", async function () {
      try {
        const stderr = new WriteStream(2);
        const writeSpy = jest.spyOn(stderr, "write").mockReturnValue(true);
        const error = new Error("Problem");
        const object = Output.create({ stderr });
        object.fail(error);
        expect(writeSpy).toHaveBeenCalled();
      } finally {
        jest.restoreAllMocks();
      }
    });
  });

  describe("#loading", () => {
    test("should behave as expected", () => {
      const stdout = new WriteStream(1);
      const stderr = new WriteStream(2);
      const spinner: Spinner = {
        succeed: () => {},
        fail: () => {},
        disable: () => {},
        during: (p) => p,
      };
      const spy = jest.spyOn(spinner, "disable");
      const object = new Output(stdout, stderr, spinner);
      expect(object.spinner).toBe(spinner);
      object.disableSpinner();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    test("should return the resolved value", async () => {
      const stderr = new WriteStream(2);
      jest.spyOn(stderr, "write").mockImplementation(() => true);
      jest.spyOn(stderr, "clearLine").mockImplementation(() => true);
      jest.spyOn(stderr, "cursorTo").mockImplementation(() => true);
      const object = Output.create({ stderr });
      const expected = Symbol("foobar");
      const actual = await object.spinDuring(
        Promise.resolve(expected),
        "Foobar",
      );
      expect(actual).toBe(expected);
      jest.restoreAllMocks();
    });
  });

  describe("#write", () => {
    test("behaves as expected", () => {
      const stdout = new WriteStream(1);
      const object = Output.create({ stdout });
      const spy = jest.spyOn(stdout, "write").mockImplementation(() => true);
      const expected = "an obvious value";
      object.write(expected);
      expect(spy).toHaveBeenCalledWith(Buffer.from(`${expected}${EOL}`));
    });
  });

  describe("#create", () => {
    test("should not issue cursor directions if spinner is null ", () => {
      const stderr = new WriteStream(2);
      const writeSpy = jest
        .spyOn(stderr, "write")
        .mockImplementation(() => true);
      const clearLineSpy = jest
        .spyOn(stderr, "clearLine")
        .mockImplementation(() => true);
      const cursorToSpy = jest
        .spyOn(stderr, "cursorTo")
        .mockImplementation(() => true);
      const object = Output.create({ stderr, spinner: null });
      const message = "Testing";
      object.log.warn(message);
      expect(writeSpy).toHaveBeenCalled();
      expect(clearLineSpy).not.toHaveBeenCalled();
      expect(cursorToSpy).not.toHaveBeenCalled();
    });

    test("should proxy to the delegate transport when spinner is on", () => {
      const stderr = new WriteStream(2);
      const writeSpy = jest
        .spyOn(stderr, "write")
        .mockImplementation(() => true);
      const clearLineSpy = jest
        .spyOn(stderr, "clearLine")
        .mockImplementation(() => true);
      const cursorToSpy = jest
        .spyOn(stderr, "cursorTo")
        .mockImplementation(() => true);
      const object = Output.create({ stderr });
      // The loading indicator will never go away.
      let rejectHandle = (_?: any) => {};
      const promise = new Promise((_, reject) => {
        rejectHandle = reject;
      });
      object.spinDuring(promise).then(
        () => true,
        () => {},
      );
      const message = "Testing";
      object.log.warn(message);
      rejectHandle();
      expect(writeSpy).toHaveBeenCalled();
      expect(clearLineSpy).toHaveBeenCalledTimes(1);
      expect(cursorToSpy).toHaveBeenCalled();
    });
  });
});
