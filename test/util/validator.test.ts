import {
  createEmptyValidator,
  createRegExpValidator,
  createPredicateValidator,
} from "../../src/util/validator.js";

describe("#createPredicateValidator", () => {
  test("should return a function", async () => {
    const validator = createPredicateValidator("Nope", () => true);
    expect(typeof validator).toBe("function");
  });

  test("should pass appropriately", async () => {
    const validator = createPredicateValidator("", () => true);
    const expected = "aoeu";
    expect(validator(expected)).toBe(expected);
  });

  test("should fail appropriately", async () => {
    const failureMessage = "Nope";
    const validator = createPredicateValidator(failureMessage, () => false);
    expect(() => validator(1)).toThrow({
      name: "Error",
      message: failureMessage,
    });
  });
});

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
    expect(() => validator(1)).toThrow({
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
  const errorMessage = "Empty values are not allowed";

  test("should return a function", async () => {
    const validator = createEmptyValidator(errorMessage);
    expect(typeof validator).toBe("function");
  });

  test("should fail appropriately", async () => {
    const validator = createEmptyValidator(errorMessage);
    expect(() => validator("")).toThrow({
      name: "Error",
      message: errorMessage,
    });
  });

  test("should use the default filter", async () => {
    const validator = createEmptyValidator(errorMessage);
    expect(validator("123")).toBe("123");
  });

  test("should use the supplied filter", async () => {
    const validator = createEmptyValidator(errorMessage, () => "foobar");
    expect(validator("123")).toBe("foobar");
  });
});
