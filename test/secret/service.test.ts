import * as path from "node:path";
import * as tmp from "tmp-promise";
import { SecretService } from "../../src/secret/service.js";

describe("SecretService", () => {
  describe("#create", () => {
    test("should construct object with expected values", async function () {
      const { path: fpath, cleanup } = await tmp.dir({
        unsafeCleanup: true,
      });
      try {
        const encoding = "utf16le";
        const filename = "secrets.yaml";
        const mode = 0o600;
        const object = await SecretService.create(fpath, encoding);
        expect(object.filename).toStrictEqual(path.join(fpath, filename));
        expect(object.encoding).toStrictEqual(encoding);
        expect(object.mode).toStrictEqual(mode);
      } finally {
        await cleanup();
      }
    });
  });
});
