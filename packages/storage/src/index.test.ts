import test from "node:test";
import assert from "node:assert/strict";
import { detectFileType, safeDisplayName } from "./index";

test("magic byte: PDF/JPEG/PNG tanınır, diğerleri reddedilir", () => {
  assert.equal(detectFileType(Buffer.from("%PDF-1.7 ..."))?.ext, "pdf");
  assert.equal(detectFileType(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))?.ext, "jpg");
  assert.equal(detectFileType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))?.ext, "png");
  assert.equal(detectFileType(Buffer.from("MZ\x90\x00 exe")), null);
  assert.equal(detectFileType(Buffer.from("<html><script>")), null);
  assert.equal(detectFileType(Buffer.alloc(0)), null);
});
test("görüntüleme adı yol/kontrol karakteri taşımaz", () => {
  assert.equal(safeDisplayName("../../etc/passwd"), "passwd");
  assert.equal(safeDisplayName(["C:", "Users", "a", "transkript.pdf"].join(String.fromCharCode(92))), "transkript.pdf");
  assert.equal(safeDisplayName("\u0000\u0001"), "transkript");
  assert.equal(safeDisplayName("a".repeat(500)).length, 120);
});
