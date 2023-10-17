import { jest } from "@jest/globals";
import chalk from "chalk";
import ora, { Ora } from "ora";
import { MESSAGE } from "triple-beam";
import { Logger, config } from "winston";
import type * as Transport from "winston-transport";
import {
  createFormatter,
  createSpinnerAwareTransport,
  createWinstonLogger,
} from "../../src/io/logs.js";

describe("logs", () => {
  describe("#createFormatter", () => {
    test("should return a Formatter", async () => {
      const options = { foo: "bar" };
      const result = createFormatter(options);
      expect(typeof result).toBe("object");
    });

    test("should add context", () => {
      const options = { foo: "bar", [MESSAGE]: "Testing", durationMs: 1234 };
      const result = createFormatter(options);
      // @ts-ignore
      const actual = result.transform(options);
      expect(actual).toEqual(
        expect.objectContaining({
          durationMs: 1234,
          foo: "bar",
          [MESSAGE]: "Testing " + chalk.gray("[duration=1234ms]"),
        }),
      );
    });
  });

  describe("#createSpinnerAwareTransport", function () {
    test("should not proxy non-log methods", async () => {
      const transport = {
        test: () => {},
        log: () => {
          throw new Error("Should not be called");
        },
      } as unknown as Transport;
      const transportStub = jest.spyOn(transport, "log");
      const spinner = { isSpinning: false } as Ora;
      const proxy = createSpinnerAwareTransport(spinner, transport);
      // @ts-ignore
      proxy.test();
      expect(transportStub).not.toHaveBeenCalled();
    });

    test("should proxy to the delegate transport when spinner is off", async () => {
      const transport = { log: () => {} } as unknown as Transport;
      const transportStub = jest.spyOn(transport, "log");
      const stubInfo = {};
      const stubCallback = () => {};
      const spinner = { isSpinning: false } as Ora;
      const proxy = createSpinnerAwareTransport(spinner, transport);
      // @ts-ignore
      proxy.log(stubInfo, stubCallback);
      expect(transportStub).toHaveBeenCalled();
      expect(transportStub).toHaveBeenCalledWith(stubInfo, stubCallback);
    });

    test("should proxy to the delegate transport when spinner is on", async () => {
      const transport = { log: () => {} } as unknown as Transport;
      const transportStub = jest.spyOn(transport, "log");
      const stubInfo = {};
      const stubCallback = () => {};
      const spinner = {
        isSpinning: true,
        clear: () => {},
        render: () => {},
      } as Ora;
      const clearStub = jest.spyOn(spinner, "clear");
      const renderStub = jest.spyOn(spinner, "render");
      const proxy = createSpinnerAwareTransport(spinner, transport);
      // @ts-ignore
      proxy.log(stubInfo, stubCallback);
      expect(transportStub).toHaveBeenCalled();
      expect(transportStub).toHaveBeenCalledWith(stubInfo, stubCallback);
      expect(clearStub).toHaveBeenCalled();
      expect(renderStub).toHaveBeenCalled();
    });
  });

  describe("#createWinstonLogger", () => {
    test("should return a Winston Logger", () => {
      const spinner = ora({ spinner: "dots2" });
      const actual = createWinstonLogger(spinner);
      expect(actual).toBeInstanceOf(Logger);
      expect(actual.level).toBe("warning");
      expect(actual.levels).toStrictEqual(config.syslog.levels);
    });

    test("should return a Winston Logger with specified verbosity", () => {
      const spinner = ora({ spinner: "dots2" });
      const verbosity = 5;
      const actual = createWinstonLogger(spinner, verbosity);
      expect(actual).toBeInstanceOf(Logger);
      expect(actual.level).toBe("notice");
      expect(actual.levels).toStrictEqual(config.syslog.levels);
    });

    test("should return a Winston Logger with verbosity of zero", () => {
      const spinner = ora({ spinner: "dots2" });
      const verbosity = 0;
      const actual = createWinstonLogger(spinner, verbosity);
      expect(actual).toBeInstanceOf(Logger);
      expect(actual.level).toBe("warning");
      expect(actual.levels).toStrictEqual(config.syslog.levels);
    });
  });
});
