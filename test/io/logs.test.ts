import { jest } from "@jest/globals";
import chalk from "chalk";
// import ora, { Ora } from "ora";
import {
  StreamLogger,
  LogLevel,
  LogEntryFormatter,
} from "../../src/io/logs.js";

describe("logs", () => {
  describe("StreamLogger", () => {
    describe("#constructor", () => {
      test("can construct with no options", () => {
        const spy = jest
          .spyOn(process.stderr, "write")
          .mockImplementation(() => true);
        const object = new StreamLogger({});
        object.warn("Testing");
        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(expect.anything());
      });
      test("silent suppresses all output", () => {
        const level = LogLevel.SILENT;
        const message = "This is my message";

        const formatterFn: LogEntryFormatter = (entry) => entry.message;
        const formatter = jest.fn(formatterFn);
        const writer = jest.fn();
        const object = new StreamLogger({ level, formatter, writer });

        object.error(message);
        object.warn(message);
        object.info(message);
        object.debug(message);
        object.trace(message);

        expect(formatter).toHaveBeenCalledTimes(0);
        expect(writer).toHaveBeenCalledTimes(0);
      });

      test("uses a custom writer and formatter", async () => {
        const level = LogLevel.ERROR;
        const message = "This is my message";

        const formatterFn: LogEntryFormatter = (entry) => entry.message;
        const formatter = jest.fn(formatterFn);
        const writer = jest.fn();
        const object = new StreamLogger({ level, formatter, writer });
        object.error(message);
        expect(formatter).toHaveBeenCalledTimes(1);
        expect(formatter).toHaveBeenCalledWith(
          expect.objectContaining({ level, message }),
          chalk,
        );
        expect(writer).toHaveBeenCalledTimes(1);
        expect(writer).toHaveBeenCalledWith(
          process.stderr,
          expect.stringContaining(message),
        );
      });
    });

    describe("#append", () => {
      test("default formatter should use util.format", () => {
        const message = "Message for you, sir: %s/%s/%s";
        const writer = jest.fn();
        const object = new StreamLogger({ writer });
        const [first, second, third] = [123, 456, 789];
        object.warn(message, first, second, third);
        expect(writer).toHaveBeenCalledTimes(1);
        expect(writer).toHaveBeenCalledWith(
          process.stderr,
          expect.stringContaining(`Message for you, sir: 123/456/789`),
        );
      });

      test("default formatter should add context", () => {
        const message = "Message for you, sir";
        const options = { durationMs: 1234 };
        const writer = jest.fn();
        const object = new StreamLogger({ writer });
        object.warn(message, options);

        expect(writer).toHaveBeenCalledTimes(1);
        expect(writer).toHaveBeenCalledWith(
          process.stderr,
          expect.stringContaining(
            `${message} ` + chalk.gray("[duration=1234ms]"),
          ),
        );
      });
    });

    describe("#error", () => {
      test("behaves as expected", async () => {
        const level = LogLevel.ERROR;
        const message = "This is my message";

        const writer = jest.fn();
        const object = new StreamLogger({ level, writer });
        object.error(message);
        expect(writer).toHaveBeenCalledTimes(1);
        expect(writer).toHaveBeenCalledWith(
          process.stderr,
          expect.stringContaining(message),
        );
      });
    });

    describe("#warn", () => {
      test("behaves as expected", async () => {
        const level = LogLevel.WARN;
        const message = "This is my message";

        const writer = jest.fn();
        const object = new StreamLogger({ level, writer });
        object.warn(message);
        expect(writer).toHaveBeenCalledTimes(1);
        expect(writer).toHaveBeenCalledWith(
          process.stderr,
          expect.stringContaining(message),
        );
      });
    });

    describe("#info", () => {
      test("behaves as expected", async () => {
        const level = LogLevel.INFO;
        const message = "This is my message";

        const writer = jest.fn();
        const object = new StreamLogger({ level, writer });
        object.info(message);
        expect(writer).toHaveBeenCalledTimes(1);
        expect(writer).toHaveBeenCalledWith(
          process.stderr,
          expect.stringContaining(message),
        );
      });
    });

    describe("#trace", () => {
      test("behaves as expected", async () => {
        const level = LogLevel.TRACE;
        const message = "This is my message";

        const writer = jest.fn();
        const object = new StreamLogger({ level, writer });
        object.trace(message);
        expect(writer).toHaveBeenCalledTimes(1);
        expect(writer).toHaveBeenCalledWith(
          process.stderr,
          expect.stringContaining(message),
        );
      });
    });

    describe("#debug", () => {
      test("behaves as expected", async () => {
        const level = LogLevel.DEBUG;
        const message = "This is my message";

        const writer = jest.fn();
        const object = new StreamLogger({ level, writer });
        object.debug(message);
        expect(writer).toHaveBeenCalledTimes(1);
        expect(writer).toHaveBeenCalledWith(
          process.stderr,
          expect.stringContaining(message),
        );
      });
    });
    //
    // describe("#createSpinnerAwareTransport", function () {
    //   test("should not proxy non-log methods", async () => {
    //     const transport = ({
    //       test: () => {},
    //       log: () => {
    //         throw new Error("Should not be called");
    //       },
    //     } as unknown) as Transport;
    //     const transportStub = jest.spyOn(transport, "log");
    //     const spinner = { isSpinning: false } as Ora;
    //     const proxy = createSpinnerAwareTransport(spinner, transport);
    //     // @ts-ignore
    //     proxy.test();
    //     expect(transportStub).not.toHaveBeenCalled();
    //   });
    //
    //   test("should proxy to the delegate transport when spinner is off", async () => {
    //     const transport = ({ log: () => {} } as unknown) as Transport;
    //     const transportStub = jest.spyOn(transport, "log");
    //     const stubInfo = {};
    //     const stubCallback = () => {};
    //     const spinner = { isSpinning: false } as Ora;
    //     const proxy = createSpinnerAwareTransport(spinner, transport);
    //     // @ts-ignore
    //     proxy.log(stubInfo, stubCallback);
    //     expect(transportStub).toHaveBeenCalled();
    //     expect(transportStub).toHaveBeenCalledWith(stubInfo, stubCallback);
    //   });
    //
    //   test("should proxy to the delegate transport when spinner is on", async () => {
    //     const transport = ({ log: () => {} } as unknown) as Transport;
    //     const transportStub = jest.spyOn(transport, "log");
    //     const stubInfo = {};
    //     const stubCallback = () => {};
    //     const spinner = {
    //       isSpinning: true,
    //       clear: () => {},
    //       render: () => {},
    //     } as Ora;
    //     const clearStub = jest.spyOn(spinner, "clear");
    //     const renderStub = jest.spyOn(spinner, "render");
    //     const proxy = createSpinnerAwareTransport(spinner, transport);
    //     // @ts-ignore
    //     proxy.log(stubInfo, stubCallback);
    //     expect(transportStub).toHaveBeenCalled();
    //     expect(transportStub).toHaveBeenCalledWith(stubInfo, stubCallback);
    //     expect(clearStub).toHaveBeenCalled();
    //     expect(renderStub).toHaveBeenCalled();
    //   });
    // });
    //
    // describe("#createWinstonLogger", () => {
    //   test("should return a Winston Logger", () => {
    //     const spinner = ora({ spinner: "dots2" });
    //     const actual = createWinstonLogger(spinner);
    //     expect(actual).toBeInstanceOf(Logger);
    //     expect(actual.level).toBe("warning");
    //     expect(actual.levels).toStrictEqual(config.syslog.levels);
    //   });
    //
    //   test("should return a Winston Logger with specified verbosity", () => {
    //     const spinner = ora({ spinner: "dots2" });
    //     const verbosity = 5;
    //     const actual = createWinstonLogger(spinner, verbosity);
    //     expect(actual).toBeInstanceOf(Logger);
    //     expect(actual.level).toBe("notice");
    //     expect(actual.levels).toStrictEqual(config.syslog.levels);
    //   });
    //
    //   test("should return a Winston Logger with verbosity of zero", () => {
    //     const spinner = ora({ spinner: "dots2" });
    //     const verbosity = 0;
    //     const actual = createWinstonLogger(spinner, verbosity);
    //     expect(actual).toBeInstanceOf(Logger);
    //     expect(actual.level).toBe("warning");
    //     expect(actual.levels).toStrictEqual(config.syslog.levels);
    //   });
    // });
  });
});
