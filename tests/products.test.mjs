import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const products = JSON.parse(
  await readFile(new URL("../products.json", import.meta.url), "utf8"),
);

test("the shop lists ten uniquely identified products under 20,000 won", () => {
  assert.equal(products.length, 10);
  assert.equal(new Set(products.map((product) => product.id)).size, 10);
  assert.ok(products.every((product) => product.price > 0 && product.price <= 20000));
  assert.ok(
    products.every(
      (product) =>
        typeof product.description === "string" &&
        product.description.trim().length > 0,
    ),
  );
});
