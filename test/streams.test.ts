import { Readable } from "node:stream";
import { WriteStream } from "node:tty";
import { Input } from "../src/input.js";
import { Output } from "../src/output.js";
import { Streams } from "../src/streams.js";

describe("Streams", () => {
  describe("#input", () => {
    test("Returns an Input object", async () => {
      const obj = Streams.create();
      expect(obj.input).toBeInstanceOf(Input);
    });
  });

  describe("#output", () => {
    test("Returns an Output object", async () => {
      const obj = Streams.create();
      expect(obj.output).toBeInstanceOf(Output);
    });
  });

  describe("#stdin", () => {
    test("Returns process.stdin with no arguments", async () => {
      const obj = Streams.create({});
      expect(obj.stdin).toBe(process.stdin);
    });

    test("Returns a custom stream", async () => {
      const stdin = new Readable();
      const obj = Streams.create({ stdin });
      expect(obj.stdin).toBe(stdin);
    });
  });

  describe("#stdout", () => {
    test("Returns process.stdout with no arguments", async () => {
      const obj = Streams.create({});
      expect(obj.stdout).toBe(process.stdout);
    });

    test("Returns a custom stream", async () => {
      const stdout = new WriteStream(2);
      const obj = Streams.create({ stdout });
      expect(obj.stdout).toBe(stdout);
    });
  });

  describe("#stderr", () => {
    test("Returns process.stderr with no arguments", async () => {
      const obj = Streams.create({});
      expect(obj.stderr).toBe(process.stderr);
    });

    test("Returns a custom stream", async () => {
      const stderr = new WriteStream(2);
      const obj = Streams.create({ stderr });
      expect(obj.stderr).toBe(stderr);
    });
  });
});
