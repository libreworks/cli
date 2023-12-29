import { jest } from "@jest/globals";
// @ts-ignore
import promptly from "promptly";
import { Prompt } from "../src/prompt.js";

describe("Prompt", () => {
  describe("#read", () => {
    it("should call promptly", async () => {
      const message = "foo";
      const expected = "";
      const validator = (a: any) => a;
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation(() => Promise.resolve(expected));
      const object = new Prompt(message, validator);
      try {
        const actual = await object.read(process);
        expect(actual).toBe(expected);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(
          message,
          expect.objectContaining({ validator }),
        );
      } finally {
        stub1.mockRestore();
      }
    });

    it("should handle interrupt signal", async () => {
      const message = "foo";
      const validator = (a: any) => a;
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockRejectedValue(new Error("canceled"));
      const stub2 = jest
        .spyOn(process, "exit")
        // @ts-ignore
        .mockImplementation(() => undefined);
      const object = new Prompt(message, validator);
      try {
        await expect(() => object.read(process)).rejects.toMatchObject({
          name: "Error",
        });
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(
          message,
          expect.objectContaining({ validator }),
        );
        expect(stub2).toHaveBeenCalledTimes(1);
        expect(stub2).toHaveBeenCalledWith(0);
      } finally {
        stub1.mockRestore();
        stub2.mockRestore();
      }
    });

    it("should throw other errors", async () => {
      const message = "foo";
      const errorMessage = "Some other type of error";
      const validator = (a: any) => a;
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockRejectedValue(new Error(errorMessage));
      const object = new Prompt(message, validator);
      try {
        await expect(() => object.read(process)).rejects.toMatchObject({
          name: "Error",
          message: errorMessage,
        });
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(
          message,
          expect.objectContaining({ validator }),
        );
      } finally {
        stub1.mockRestore();
      }
    });
  });

  describe("#required", () => {
    test("should behave as expected", async () => {
      const intro = "Enter the value";
      const failureMessage = "Empty values are not allowed";
      const expected = "";
      const obj = new Prompt(intro);
      const actual = obj.required(failureMessage);
      expect(actual).toBeInstanceOf(Prompt);
      expect(actual).not.toBe(obj);
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation((_: string, opts: any) => {
          const { validator } = opts;
          expect(() => {
            validator("");
          }).toThrow({
            name: "Error",
            message: failureMessage,
          });
          return Promise.resolve(expected);
        });
      try {
        const result = await actual.read(process);
        expect(result).toBe(expected);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(intro, expect.anything());
      } finally {
        stub1.mockRestore();
      }
    });
  });

  describe("#matching", () => {
    test("should behave as expected", async () => {
      const intro = "Enter the value";
      const failureMessage = "Value must match pattern";
      const expected = "";
      const obj = new Prompt(intro);
      const actual = obj.matching("^a-z+$", failureMessage);
      expect(actual).toBeInstanceOf(Prompt);
      expect(actual).not.toBe(obj);
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation((_: string, opts: any) => {
          const { validator } = opts;
          expect(() => {
            validator("1234");
          }).toThrow({
            name: "Error",
            message: failureMessage,
          });
          return Promise.resolve(expected);
        });
      try {
        const result = await actual.read(process);
        expect(result).toBe(expected);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(intro, expect.anything());
      } finally {
        stub1.mockRestore();
      }
    });
  });

  describe("#withHint", () => {
    test("should call promptly with hint", async () => {
      const intro = "foo";
      const hint = "y/n";
      const expected = "foo";
      const validator = (a: any) => a;
      const obj = new Prompt(intro, validator).withHint(hint);
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation(() => Promise.resolve(expected));
      try {
        const actual = await obj.read(process);
        expect(actual).toBe(expected);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(
          `${intro} [${hint}]`,
          expect.objectContaining({ validator }),
        );
      } finally {
        stub1.mockRestore();
      }
    });
  });

  describe("#forSecret", () => {
    it("should use promptly for passwords correctly", async () => {
      const message = "foo";
      const validator = (a: any) => a;
      const expected = "foo";
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation(() => Promise.resolve(expected));
      const object = Prompt.forSecret(message, {}, validator);
      try {
        const actual = await object.read(process);
        expect(actual).toBe(expected);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(
          message,
          expect.objectContaining({
            validator,
            silent: true,
            trim: false,
            replace: "*",
            default: "",
          }),
        );
      } finally {
        stub1.mockRestore();
      }
    });
  });

  describe("#forYesNo", () => {
    test("has correct intro and hint", async () => {
      const intro = "Should this pass?";
      const expected = "";
      const obj = Prompt.forYesNo(intro);
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation(() => Promise.resolve(expected));
      try {
        const actual = await obj.read(process);
        expect(actual).toBe(expected);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(`${intro} [y/n]`, expect.anything());
      } finally {
        stub1.mockRestore();
      }
    });

    const validatorCases = [
      ["y", true],
      ["Y", true],
      ["n", false],
      ["N", false],
    ];
    test.each(validatorCases)(
      "Validator passed %p returns %p",
      async (value, result) => {
        const obj = Prompt.forYesNo("Intro text");
        const stub1 = jest
          .spyOn(promptly, "prompt")
          .mockImplementation((_: string, opts: any) => {
            const { validator } = opts;
            const toReturn = validator(value);
            expect(toReturn).toBe(result);
            return Promise.resolve(toReturn);
          });
        try {
          const actual = await obj.read(process);
          expect(actual).toBe(result);
          expect(stub1).toHaveBeenCalledTimes(1);
        } finally {
          stub1.mockRestore();
        }
      },
    );

    const validatorFailureCases = [[""], ["a"]];
    test.each(validatorFailureCases)(
      "Validator fails for %p",
      async (value) => {
        const obj = Prompt.forYesNo("Intro text");
        const stub1 = jest
          .spyOn(promptly, "prompt")
          .mockImplementation((_: string, opts: any) => {
            const { validator } = opts;
            expect(() => {
              validator(value);
            }).toThrow({
              name: "Error",
              message: "You must enter Y, y, N, or n",
            });
            return Promise.resolve("");
          });
        try {
          const actual = await obj.read(process);
          expect(actual).toBe("");
          expect(stub1).toHaveBeenCalledTimes(1);
        } finally {
          stub1.mockRestore();
        }
      },
    );

    const fallbackCases: [boolean, string][] = [
      [true, "Y/n"],
      [false, "y/N"],
    ];
    test.each(fallbackCases)(
      "uses %p falback correctly",
      async (fallback, hint) => {
        const intro = "Intro text";
        const obj = Prompt.forYesNo(intro, fallback);
        const expected = "";
        const stub1 = jest
          .spyOn(promptly, "prompt")
          .mockImplementation((_: string, opts: any) => {
            const { validator } = opts;
            expect(validator("")).toStrictEqual(fallback);
            expect(validator("n")).toBeFalsy();
            expect(validator("y")).toBeTruthy();
            return Promise.resolve(expected);
          });
        try {
          const actual = await obj.read(process);
          expect(actual).toBe(expected);
          expect(stub1).toHaveBeenCalledTimes(1);
          expect(stub1).toHaveBeenCalledWith(
            `${intro} [${hint}]`,
            expect.anything(),
          );
        } finally {
          stub1.mockRestore();
        }
      },
    );
  });
});
