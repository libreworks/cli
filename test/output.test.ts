import { WriteStream } from "tty";
import { jest } from "@jest/globals";
import chalk from "chalk";
import { Output } from "../src/output.js";

describe("Output", () => {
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

  describe("#create", () => {
    test("should proxy to the delegate transport when spinner is off", () => {
      const stderr = new WriteStream(2);
      const writeSpy = jest
        .spyOn(stderr, "write")
        .mockImplementation(() => true);
      const object = Output.create({ stderr });
      const message = "Testing";
      object.logger.warn(message);
      expect(writeSpy).toHaveBeenCalled();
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
      object.loading(promise).then(
        () => true,
        () => {},
      );
      const message = "Testing";
      object.logger.warn(message);
      rejectHandle();
      expect(writeSpy).toHaveBeenCalled();
      expect(clearLineSpy).toHaveBeenCalledTimes(1);
      expect(cursorToSpy).toHaveBeenCalled();
    });
  });
});
