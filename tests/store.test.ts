import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const tplDir = path.join(root, "src/styles/templates");

test("template stylesheets never style the shared store", () => {
  for (const f of readdirSync(tplDir)) {
    const css = readFileSync(path.join(tplDir, f), "utf8");
    assert.doesNotMatch(css, /\.st-|\.store\b|\.catalog|\.pdp|\.p-card|\.p-grid/, `${f} must not target store classes`);
  }
});

test("there is a single product card component (no per-template variants)", () => {
  const card = readFileSync(path.join(root, "src/components/ProductCard.tsx"), "utf8");
  assert.doesNotMatch(card, /variant/);
  const registry = readFileSync(path.join(root, "src/templates/index.tsx"), "utf8");
  assert.doesNotMatch(registry, /card:/);
});
