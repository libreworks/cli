import * as path from "path";
import { jest } from "@jest/globals";
import * as tmp from "tmp-promise";
import { YamlValueSet } from "../../src/io/yaml-value-set.js";
import { YamlFile } from "../../src/io/yaml.js";
import { Primitive } from "../../src/types.js";
import { ValueSet } from "../../src/util/value-set.js";

describe("YamlValueSet", () => {
  describe("#constructor", () => {
    test("should have functioning getters", async () => {
      const configStub = new ValueSet();
      const yamlStub = new YamlFile("nothing.yaml");
      const filename = "foobar";
      const encoding = "utf16le";
      const mode = 0o644;
      const spy1 = jest
        .spyOn(YamlFile.prototype, "filename", "get")
        .mockReturnValue(filename);
      const spy2 = jest
        .spyOn(YamlFile.prototype, "encoding", "get")
        .mockReturnValue(encoding);
      const spy3 = jest
        .spyOn(YamlFile.prototype, "mode", "get")
        .mockReturnValue(mode);
      const object = new YamlValueSet(yamlStub, configStub);
      expect(object.filename).toStrictEqual(yamlStub.filename);
      expect(object.encoding).toStrictEqual(yamlStub.encoding);
      expect(object.mode).toStrictEqual(yamlStub.mode);
      spy1.mockRestore();
      spy2.mockRestore();
      spy3.mockRestore();
    });
  });

  describe("#create", () => {
    test("should construct object with expected values", async function () {
      const { path: fpath, cleanup } = await tmp.dir({
        unsafeCleanup: true,
      });
      try {
        const encoding = "utf16le";
        const filename = "config.yaml";
        const mode = 0o664;
        const object = await YamlValueSet.create(
          fpath,
          filename,
          encoding,
          mode,
        );
        expect(object.filename).toStrictEqual(path.join(fpath, filename));
        expect(object.encoding).toStrictEqual(encoding);
        expect(object.mode).toStrictEqual(mode);
      } finally {
        await cleanup();
      }
    });

    test("should load config", async function () {
      const { path: fpath, cleanup } = await tmp.dir({
        unsafeCleanup: true,
      });
      try {
        const object = await YamlValueSet.create(fpath, "whatever.yml");
        expect(object.export()).toStrictEqual({});
      } finally {
        await cleanup();
      }
    });
  });

  describe("#get", () => {
    test("should call config object", async () => {
      const namespace = "foo";
      const key = "bar";
      const defaultValue = "baz";
      const configStub = new ValueSet();
      const spy1 = jest.spyOn(configStub, "get").mockReturnValue(defaultValue);
      const yamlStub = new YamlFile("whatever.yml");
      const object = new YamlValueSet(yamlStub, configStub);
      const actual = object.get(namespace, key, defaultValue);
      expect(actual).toStrictEqual(defaultValue);
      expect(spy1).toHaveBeenCalledTimes(1);
      expect(spy1).toHaveBeenCalledWith(namespace, key, defaultValue);
      spy1.mockRestore();
    });
  });

  describe("#clear", () => {
    test("should call config object", async () => {
      const namespace = "foo";
      const configStub = new ValueSet();
      const spy1 = jest.spyOn(configStub, "clear").mockImplementation(() => {});
      const yamlStub = new YamlFile("whatever.yml");
      const object = new YamlValueSet(yamlStub, configStub);
      object.clear(namespace);
      expect(spy1).toHaveBeenCalledTimes(1);
      expect(spy1).toHaveBeenCalledWith(namespace);
    });
  });

  describe("#remove", () => {
    test("should call config object", async () => {
      const namespace = "foo";
      const key = "bar";
      const configStub = new ValueSet();
      const spy1 = jest
        .spyOn(configStub, "remove")
        .mockImplementation(() => {});
      const yamlStub = new YamlFile("whatever.yml");
      const object = new YamlValueSet(yamlStub, configStub);
      object.remove(namespace, key);
      expect(spy1).toHaveBeenCalledTimes(1);
      expect(spy1).toHaveBeenCalledWith(namespace, key);
    });
  });

  describe("#all", () => {
    test("should call config object", () => {
      const namespace = "foo";
      const key = "bar";
      const defaultValue = "baz";
      const expected = new Map<string, Primitive>();
      expected.set(key, defaultValue);
      const configStub = new ValueSet();
      const spy1 = jest.spyOn(configStub, "all").mockReturnValue(expected);
      const yamlStub = new YamlFile("whatever.yml");
      const object = new YamlValueSet(yamlStub, configStub);
      const actual = object.all(namespace);
      expect(actual).toBe(expected);
      expect(spy1).toHaveBeenCalledTimes(1);
      expect(spy1).toHaveBeenCalledWith(namespace);
      spy1.mockRestore();
    });
  });

  describe("#set", () => {
    test("should call config object", async () => {
      const namespace = "foo";
      const key = "bar";
      const value = "baz";
      const configStub = new ValueSet();
      const spy1 = jest.spyOn(configStub, "set").mockImplementation(() => {});
      const yamlStub = new YamlFile("whatever.yml");
      const object = new YamlValueSet(yamlStub, configStub);
      object.set(namespace, key, value);
      expect(spy1).toHaveBeenCalledTimes(1);
      expect(spy1).toHaveBeenCalledWith(namespace, key, value);
    });
  });

  describe("#setAndSave", () => {
    test("should call self methods", async () => {
      const configStub = new ValueSet();
      const yamlStub = new YamlFile("whatever.yml");
      const object = new YamlValueSet(yamlStub, configStub);
      const stub1 = jest.spyOn(object, "set").mockImplementation(() => {});
      const stub2 = jest
        .spyOn(object, "save")
        .mockImplementation(() => Promise.resolve());
      const namespace = "foo";
      const key = "bar";
      const value = "baz";
      await object.setAndSave(namespace, key, value);
      expect(stub1).toHaveBeenCalledTimes(1);
      expect(stub1).toHaveBeenCalledWith(namespace, key, value);
      expect(stub2).toHaveBeenCalledTimes(1);
      stub1.mockRestore();
      stub2.mockRestore();
    });
  });

  describe("#save", () => {
    test("should call self methods", async () => {
      const configStub = new ValueSet();
      const yamlStub = new YamlFile("whatever.yml");
      const object = new YamlValueSet(yamlStub, configStub);
      const exportedValues = { foo: { bar: "baz" } };
      const spy1 = jest
        .spyOn(configStub, "export")
        .mockReturnValue(exportedValues);
      const spy2 = jest
        .spyOn(yamlStub, "write")
        .mockImplementation(() => Promise.resolve());
      await object.save();
      expect(spy1).toHaveBeenCalledTimes(1);
      expect(spy2).toHaveBeenCalledTimes(1);
      expect(spy2).toHaveBeenCalledWith(exportedValues);
      spy1.mockRestore();
      spy2.mockRestore();
    });
  });
});
