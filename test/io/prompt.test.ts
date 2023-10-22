import { jest } from "@jest/globals";
// @ts-ignore
import promptly from "promptly";
import {
  createEmptyValidator,
  createRegExpValidator,
  prompt,
  Prompt,
  YesNoPrompt,
} from "../../src/io/prompt.js";

describe("prompt", () => {
  describe("#prompt", () => {
    it("should call promptly", async () => {
      const message = "foo";
      const validator = (a: any) => a;
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation(() => Promise.resolve(""));
      try {
        await prompt(message, validator);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(message, { validator });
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
      try {
        await expect(() => prompt(message, validator)).rejects.toMatchObject({
          name: "Error",
        });
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(message, { validator });
        expect(stub2).toHaveBeenCalledTimes(1);
        expect(stub2).toHaveBeenCalledWith(0);
      } finally {
        stub1.mockRestore();
        stub2.mockRestore();
      }
    });

    it("should throw other errors", async () => {
      const message = "foo";
      const validator = (a: any) => a;
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockRejectedValue(new Error("Some other type of error"));
      try {
        await expect(() => prompt(message, validator)).rejects.toMatchObject({
          name: "Error",
          message: "Some other type of error",
        });
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(message, { validator });
      } finally {
        stub1.mockRestore();
      }
    });

    it("should use promptly for passwords correctly", async () => {
      const message = "foo";
      const validator = (a: any) => a;
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation(() => Promise.resolve("foo"));
      try {
        await prompt(message, validator, true);
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(message, {
          validator,
          silent: true,
          trim: false,
          replace: "*",
          default: "",
        });
      } finally {
        stub1.mockRestore();
      }
    });
  });
});

describe("Prompt", () => {
  describe("#createRegExpValidator", () => {
    test("should return a function", async () => {
      const validator = createRegExpValidator(
        /^[a-z]+$/,
        "Lowercase letters only",
      );
      expect(typeof validator).toBe("function");
    });

    test("should fail appropriately", async () => {
      const validator = createRegExpValidator(
        "/^[a-z]+$/",
        "Lowercase letters only",
      );
      // @ts-ignore
      expect(() => validator(1)).toThrowError({
        name: "Error",
        message: "Lowercase letters only",
      });
    });

    test("should use the default filter", async () => {
      const validator = createRegExpValidator(/^[0-9]+$/, "Numbers only");
      expect(validator("123")).toBe("123");
    });

    test("should use the supplied filter", async () => {
      const validator = createRegExpValidator(/^[0-9]+$/, "Numbers only", (v) =>
        parseInt(v),
      );
      expect(validator("123")).toBe(123);
    });
  });

  describe("#createEmptyValidator", () => {
    test("should return a function", async () => {
      const validator = createEmptyValidator("Empty values are not allowed");
      expect(typeof validator).toBe("function");
    });

    test("should fail appropriately", async () => {
      const errorMessage = "Empty values are not allowed";
      const validator = createEmptyValidator(errorMessage);
      expect(() => validator("")).toThrowError({
        name: "Error",
        message: errorMessage,
      });
    });

    test("should use the default filter", async () => {
      const validator = createEmptyValidator("Empty values are not allowed");
      expect(validator("123")).toBe("123");
    });

    test("should use the supplied filter", async () => {
      const validator = createEmptyValidator(
        "Empty values are not allowed",
        () => "foobar",
      );
      expect(validator("123")).toBe("foobar");
    });
  });

  describe("#construct", () => {
    test("should return defaults", async () => {
      const obj = new Prompt({});
      expect(obj.intro).toBeUndefined();
      expect(obj.hint).toBeUndefined();
      expect(typeof obj.validator).toBe("function");
      expect(obj.hidden).toBeFalsy();
    });

    test("should return intro", async () => {
      const options = { name: "foobar", intro: "Enter some text" };
      const obj = new Prompt(options);
      expect(obj.intro).toStrictEqual(options.intro);
    });

    test("should return hint", async () => {
      const options = { name: "foobar", hint: "y/n" };
      const obj = new Prompt(options);
      expect(obj.hint).toStrictEqual(options.hint);
    });

    test("should return validator", async () => {
      const validator = (v: any) => v;
      const options = {};
      const obj = new Prompt(options, validator);
      expect(obj.validator).toBe(validator);
    });
  });

  describe("#dispatch", () => {
    test("should call promptly without hint", async () => {
      const intro = "foo";
      const validator = (a: any) => a;
      const obj = new Prompt({ intro }, validator);
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation(() => Promise.resolve(""));
      try {
        await obj.read();
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(`${intro}`, { validator });
      } finally {
        stub1.mockRestore();
      }
    });

    test("should call promptly with hint", async () => {
      const intro = "foo";
      const hint = "y/n";
      const validator = (a: any) => a;
      const obj = new Prompt({ intro, hint }, validator);
      const stub1 = jest
        .spyOn(promptly, "prompt")
        .mockImplementation(() => Promise.resolve("foo"));
      try {
        await obj.read();
        expect(stub1).toHaveBeenCalledTimes(1);
        expect(stub1).toHaveBeenCalledWith(`${intro} [${hint}]`, { validator });
      } finally {
        stub1.mockRestore();
      }
    });
  });
});

describe("YesNoPrompt", () => {
  describe("#construct", () => {
    test("has correct intro", async () => {
      const intro = "Should this pass?";
      const obj = new YesNoPrompt(intro);
      expect(obj.intro).toStrictEqual(intro);
    });

    test("has correct hint", async () => {
      const obj = new YesNoPrompt("Should this pass?");
      expect(obj.hint).toStrictEqual("y/n");
    });

    test("validator passes correctly", async () => {
      const obj = new YesNoPrompt("Intro text");
      expect(obj.validator("y")).toBeTruthy();
      expect(obj.validator("Y")).toBeTruthy();
      expect(obj.validator("n")).toBeFalsy();
      expect(obj.validator("N")).toBeFalsy();
    });

    test("validator fails correctly", async () => {
      const obj = new YesNoPrompt("Intro text");
      expect(() => {
        obj.validator("");
      }).toThrowError({
        name: "Error",
        message: "You must enter Y, y, N, or n",
      });
      expect(() => {
        obj.validator("a");
      }).toThrowError({
        name: "Error",
        message: "You must enter Y, y, N, or n",
      });
    });

    test("uses true fallback correctly", async () => {
      const fallback = true;
      const obj = new YesNoPrompt("Intro text", fallback);
      expect(obj.validator("")).toStrictEqual(fallback);
      expect(obj.hint).toStrictEqual("Y/n");
      expect(obj.validator("n")).toBeFalsy();
      expect(obj.validator("y")).toBeTruthy();
    });

    test("uses false fallback correctly", async () => {
      const fallback = false;
      const obj = new YesNoPrompt("Intro text", fallback);
      expect(obj.validator("")).toStrictEqual(fallback);
      expect(obj.hint).toStrictEqual("y/N");
      expect(obj.validator("n")).toBeFalsy();
      expect(obj.validator("y")).toBeTruthy();
    });
  });
});
