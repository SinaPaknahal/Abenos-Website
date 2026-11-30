import { test } from "node:test";
import assert from "node:assert/strict";
import { faDigits, faNumber, normalizeFa } from "../src/lib/format.ts";

test("faDigits converts digits", () => assert.equal(faDigits("RO-2025"), "RO-۲۰۲۵"));
test("faNumber groups with Persian digits", () => assert.equal(faNumber(12500), "۱۲٬۵۰۰"));
test("normalizeFa unifies Arabic letters and ZWNJ", () => {
  assert.equal(normalizeFa("سختي‌گير"), "سختی گیر");
  assert.equal(normalizeFa("۵ میکرون"), "5 میکرون");
});
