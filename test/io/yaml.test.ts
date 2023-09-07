import * as fs from "fs/promises";
import * as tmp from "tmp-promise";
import { Yaml } from "../../src/io/yaml.js";

describe("Yaml", function () {
  describe("#construct", function () {
    test("should get the right directory", async function () {
      const filename = "/tmp/foobar.yml";
      const obj = new Yaml(filename);
      expect(obj.filename).toStrictEqual(filename);
      expect(obj.encoding).toStrictEqual("utf8");
    });

    test("should use a different encoding", async function () {
      const filename = "/tmp/barfoo.yml";
      const encoding: BufferEncoding = "utf16le";
      const obj = new Yaml(filename, encoding);
      expect(obj.encoding).toBe(encoding);
    });
  });

  describe("#read", function () {
    test("should return empty in case of error", async function () {
      const obj = new Yaml("/tmp/non-existent-miles-config-file.yml");
      expect(await obj.read()).toStrictEqual({});
    });

    test("should return file contents", async function () {
      const { path: fpath, cleanup } = await tmp.file();
      try {
        await fs.writeFile(fpath, "abc:\n    def: ghi");
        const obj = new Yaml(fpath);
        const expected = {
          abc: {
            def: "ghi",
          },
        };
        expect(await obj.read()).toStrictEqual(expected);
      } finally {
        await cleanup();
      }
    });
  });

  describe("#write", function () {
    test("should write file contents", async function () {
      const { path: fpath, cleanup } = await tmp.file();
      try {
        const expected = "foo:\n  bar: baz\n  biz: buz\n";
        const input = {
          foo: {
            bar: "baz",
            biz: "buz",
          },
        };
        const obj = new Yaml(fpath);
        await obj.write(input);
        const contents = await fs.readFile(fpath, "utf8");
        expect(contents).toStrictEqual(expected);
      } finally {
        await cleanup();
      }
    });
  });

  describe("#chmod", function () {
    test("should chmod the file", async function () {
      const { path: fpath, cleanup } = await tmp.file();
      try {
        await fs.writeFile(fpath, "abc:\n    def: ghi");
        const obj = new Yaml(fpath);
        await obj.chmod(0o600);
        const stats = await fs.stat(fpath);
        const unixFilePermissions =
          // eslint-disable-next-line no-bitwise
          "0" + (stats.mode & parseInt("777", 8)).toString(8);
        expect(unixFilePermissions).toStrictEqual("0600");
      } finally {
        await cleanup();
      }
    });
  });
});
