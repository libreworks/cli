import { jest } from "@jest/globals";
import ora, { Ora } from "ora";
import { OraSpinner } from "../../src/io/spinner.js";

describe("Spinner", function () {
  describe("#construct", function () {
    it("has Spinner property", async () => {
      const spinner = ora({});
      const object = new OraSpinner(spinner);
      expect(object.spinner).toStrictEqual(spinner);
    });
  });

  describe("#fail", () => {
    it("should disable spinner", async function () {
      const spinner = { isSpinning: true, fail: () => {} };
      const stub3 = jest.spyOn(spinner, "fail");
      const object = new OraSpinner(spinner as unknown as Ora);
      object.fail();
      expect(stub3).toHaveBeenCalledTimes(1);
    });

    it("should not disable inactive spinner", async function () {
      const spinner = { isSpinning: false, fail: () => {} };
      const stub3 = jest.spyOn(spinner, "fail");
      const object = new OraSpinner(spinner as unknown as Ora);
      object.fail();
      expect(stub3).toHaveBeenCalledTimes(0);
    });
  });

  describe("#spinForPromise", function () {
    it("should call succeed on resolution", async () => {
      const spinner = {
        start: () => {},
        succeed: () => {},
        fail: () => {
          throw new Error("Should not be called");
        },
      };
      const stub = jest.spyOn(spinner, "start");
      const stub2 = jest.spyOn(spinner, "succeed");
      const object = new OraSpinner(spinner as unknown as Ora);
      const promise = Promise.resolve({ foo: "bar" });
      await object.spinForPromise(promise);
      expect(stub).toHaveBeenCalledTimes(1);
      expect(stub2).toHaveBeenCalledTimes(1);
    });

    it("should call fail on rejection", async () => {
      const spinner = {
        start: () => {},
        succeed: () => {
          throw new Error("Should not be called");
        },
        fail: () => {},
      };
      const stub = jest.spyOn(spinner, "start");
      const stub2 = jest.spyOn(spinner, "fail");
      const object = new OraSpinner(
        spinner as unknown as ReturnType<typeof ora>,
      );
      const promise = new Promise((_, reject) => {
        setTimeout(() => {
          reject("No");
        }, 10);
      });
      try {
        await object.spinForPromise(promise);
      } catch (e) {
        // Expected.
      }
      expect(stub).toHaveBeenCalledTimes(1);
      expect(stub2).toHaveBeenCalledTimes(1);
    });
  });
});
