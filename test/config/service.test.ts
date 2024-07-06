import * as path from "node:path";
import * as tmp from "tmp-promise";
import { ConfigService } from "../../src/config/service.js";

describe("ConfigService", () => {
  describe("#create", () => {
    test("should construct object with expected values", async function () {
      const { path: fpath, cleanup } = await tmp.dir({
        unsafeCleanup: true,
      });
      try {
        const encoding = "utf16le";
        const filename = "config.yaml";
        const object = await ConfigService.create(fpath, encoding);
        expect(object.filename).toStrictEqual(path.join(fpath, filename));
        expect(object.encoding).toStrictEqual(encoding);
        expect(object.mode).toBeUndefined();
      } finally {
        await cleanup();
      }
    });
  });
});
