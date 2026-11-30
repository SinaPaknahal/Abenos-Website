import { test } from "node:test";
import assert from "node:assert/strict";
import { palettes } from "../src/design/palettes.ts";

function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const pairs: [keyof (typeof palettes)[0]["tokens"], keyof (typeof palettes)[0]["tokens"], number][] = [
  ["text", "bg", 7],
  ["text", "surface", 7],
  ["muted", "bg", 4.5],
  ["muted", "surface", 4.5],
  ["onPrimary", "primary", 4.5],
  ["primary", "bg", 4.5],
  ["onDeep", "deep", 7],
  ["accent", "deep", 3],
];

for (const p of palettes) {
  test(`palette ${p.id} meets contrast targets`, () => {
    for (const [fg, bg, min] of pairs) {
      const r = contrast(p.tokens[fg], p.tokens[bg]);
      assert.ok(r >= min, `${p.id}: ${fg} on ${bg} = ${r.toFixed(2)} < ${min}`);
    }
  });
}

test("at least five palettes with unique ids", () => {
  assert.ok(palettes.length >= 5);
  assert.equal(new Set(palettes.map((p) => p.id)).size, palettes.length);
});
