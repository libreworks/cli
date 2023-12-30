import { jest } from "@jest/globals";
import { dummyLogger } from "ts-log";
import { Spinner } from "../../src/io/spinner.js";
import { ErrorHandler } from "../../src/util/error-handler.js";

describe("ErrorHandler", () => {
  describe("#register", () => {
    it("should register handles with process", async () => {
      // TODO this is an extremely naive test. make it better.
      const spinner = { isSpinning: false, fail: () => {} };
      const object = new ErrorHandler(
        spinner as unknown as Spinner,
        dummyLogger,
      );
      const onStub = jest.spyOn(process, "on").mockReturnThis();
      try {
        object.register();
        expect(onStub).toHaveBeenCalledTimes(2);
      } finally {
        onStub.mockRestore();
      }
    });
  });

  describe("#handleRejection", () => {
    it("should use handleError for Error instances", async () => {
      const error = new Error("Problem");
      const spinner = { isSpinning: true, fail: () => {} };
      const object = new ErrorHandler(
        spinner as unknown as Spinner,
        dummyLogger,
      );
      const stub = jest.spyOn(object, "handleError").mockReturnValue();
      object.handleRejection(error, Promise.resolve(true));
      expect(stub).toHaveBeenCalledTimes(1);
      expect(stub).toHaveBeenCalledWith(error);
    });

    it("should do its thing", async () => {
      const error = "non-error rejection";
      const spinner = { isSpinning: true, fail: () => {} };
      const stub1 = jest.spyOn(dummyLogger, "error");
      const stub2 = jest.spyOn(dummyLogger, "debug");
      const exitStub = jest.spyOn(process, "exit").mockReturnThis();
      try {
        const object = new ErrorHandler(
          spinner as unknown as Spinner,
          dummyLogger,
        );
        const failSpinnerStub = jest.spyOn(spinner, "fail");
        const promise = Promise.reject(error);
        promise.catch(() => {});
        object.handleRejection(error, promise);
        expect(failSpinnerStub).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub2).toHaveBeenCalledTimes(1);
        expect(exitStub).toHaveBeenCalledWith(1);
      } finally {
        jest.restoreAllMocks();
      }
    });
  });

  describe("#handleError", function () {
    it("should do its thing", async function () {
      const error = new Error("Problem");
      const spinner = { isSpinning: true, fail: () => {} };
      const stub1 = jest.spyOn(dummyLogger, "error");
      const stub2 = jest.spyOn(dummyLogger, "debug");
      const exitStub = jest.spyOn(process, "exit").mockReturnThis();
      try {
        const object = new ErrorHandler(
          spinner as unknown as Spinner,
          dummyLogger,
        );
        const failSpinnerStub = jest.spyOn(spinner, "fail");
        object.handleError(error);
        expect(failSpinnerStub).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub2).toHaveBeenCalledTimes(1);
        expect(exitStub).toHaveBeenCalledWith(1);
      } finally {
        jest.restoreAllMocks();
      }
    });
  });
});
