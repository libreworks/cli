import { ValueSet } from "../../src/config/value-set.js";

describe("ValueSet", function () {
  describe("#construct", function () {
    test("should be empty with no argument", async function () {
      const obj = new ValueSet();
      expect(obj.export()).toStrictEqual({});
    });

    test("should clone passed in values", async function () {
      const fixture = {
        foo: {
          bar: "baz",
          biz: "buz",
        },
        abc: {
          def: "ghi",
        },
      };
      const obj = new ValueSet(fixture);
      expect(obj.export()).toStrictEqual(fixture);
    });

    test("should not clone non-primitive values", async function () {
      const input = {
        foo: {
          bar: "baz",
          biz: { aoeu: "htns" },
          buz: [1, 2, 3],
        },
        abc: {
          def: "ghi",
          yes: true,
          no: false,
          amount: 123,
          percent: 0.75,
        },
      };
      const expected = {
        foo: {
          bar: "baz",
        },
        abc: input.abc,
      };
      // @ts-ignore
      const obj = new ValueSet(input);
      expect(obj.export()).toStrictEqual(expected);
    });

    test("should not clone non-objects", async function () {
      // @ts-ignore
      expect(() => new ValueSet("abc")).toThrow(TypeError);
    });

    test("should skip non-objects", async function () {
      // @ts-ignore
      const obj = new ValueSet({ foo: "bar", abc: { def: 123 } });
      expect(obj.export()).toStrictEqual({ abc: { def: 123 } });
    });
  });

  describe("#get", function () {
    test("returns what is there", async function () {
      const obj = new ValueSet({ abc: { def: "ghi" } });
      expect(obj.get("abc", "def")).toBe("ghi");
    });

    test("returns nothing for what is not there top-level", async function () {
      const obj = new ValueSet({ abc: { def: "ghi" } });
      expect(obj.get("mno", "pqr")).toBeUndefined();
    });

    test("returns nothing for what is not there", async function () {
      const obj = new ValueSet({ abc: { def: "ghi" } });
      expect(obj.get("abc", "jkl")).toBeUndefined();
    });

    test("returns a default for what is not there", async function () {
      const obj = new ValueSet({ abc: { def: "ghi" } });
      expect(obj.get("abc", "jkl", "mno")).toBe("mno");
    });
  });

  describe("#set", function () {
    test("sets a value", async () => {
      const obj = new ValueSet({});
      const expected = 123;
      obj.set("foo", "bar", expected);
      expect(obj.get("foo", "bar")).toBe(expected);
    });

    test("sets a value in a non-existent namespace", async function () {
      const obj = new ValueSet({ foo: { bar: 123 } });
      const expected2 = 234;
      obj.set("foo", "baz", expected2);
      expect(obj.get("foo", "baz")).toBe(expected2);
    });
  });

  describe("#remove", () => {
    test("shouldn't error if the namespace doesn't exist", async () => {
      const obj = new ValueSet();
      expect(() => {
        obj.remove("foo", "bar");
      }).not.toThrow(Error);
      expect(obj.get("foo", "bar")).toBeUndefined();
    });

    test("should remove a value", async () => {
      const obj = new ValueSet({ foo: { bar: 123 } });
      obj.remove("foo", "bar");
      expect(obj.get("foo", "bar")).toBeUndefined();
    });
  });

  describe("#all", function () {
    test("should return a namespace", async () => {
      const obj = new ValueSet({ foo: { bar: 123, baz: 234 } });
      expect(obj.all("foo")).toStrictEqual(
        new Map([
          ["bar", 123],
          ["baz", 234],
        ]),
      );
    });

    test("should return an empty map for a nonexistent namespace", async () => {
      const obj = new ValueSet({});
      expect(obj.all("foo")).toStrictEqual(new Map());
    });
  });

  describe("#clear", function () {
    test("shouldn't error if the namespace doesn't exist", async () => {
      const obj = new ValueSet({});
      expect(() => {
        obj.clear("foo");
      }).not.toThrow(Error);
    });

    test("should delete a namespace", async () => {
      const obj = new ValueSet({ foo: { bar: 123, baz: 234 } });
      obj.clear("foo");
      expect(obj.export()).toStrictEqual({});
    });

    test("should not clobber other namespaces", async () => {
      const obj = new ValueSet({ foo: { bar: 123 }, oof: { rab: 234 } });
      obj.clear("foo");
      expect(obj.export()).toStrictEqual({ oof: { rab: 234 } });
    });
  });
});
