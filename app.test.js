import assert from "node:assert/strict";
import test from "node:test";

class TestElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.className = "";
    this.attributes = {};
    this.classList = {
      add: (className) => {
        this.className = `${this.className} ${className}`.trim();
      },
      remove: (className) => {
        this.className = this.className
          .split(/\s+/)
          .filter((name) => name !== className)
          .join(" ");
      },
    };
  }

  set textContent(value) {
    this._textContent = String(value);
    this.children = [];
  }

  get textContent() {
    return (
      (this._textContent ?? "") +
      this.children.map((child) => child.textContent).join("")
    );
  }

  append(...children) {
    this.children.push(...children);
  }

  replaceChildren(...children) {
    this.children = children;
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }
}

async function loadApp(fetchImplementation) {
  const elements = new Map([
    ["#products", new TestElement("ul")],
    ["#message", new TestElement("p")],
  ]);
  globalThis.document = {
    createElement: (tagName) => new TestElement(tagName),
    querySelector: (selector) => elements.get(selector),
  };
  globalThis.fetch = fetchImplementation;

  const app = await import(`./app.js?test=${Math.random()}`);
  await app.productsLoaded;

  return {
    products: elements.get("#products"),
    message: elements.get("#message"),
  };
}

test("shows valid products, skips invalid prices, and adds a named button", async () => {
  const { products, message } = await loadApp(async () => ({
    ok: true,
    json: async () => [
      { id: "P01", name: "머그컵", price: 12000 },
      { id: "P02", name: "잘못된 상품", price: 1.5 },
      { id: "P03", name: "무료 노트", price: 0 },
      { id: "P04", name: "음수 상품", price: -1 },
    ],
  }));

  assert.equal(products.children.length, 2);
  assert.equal(products.children[0].tagName, "li");
  assert.equal(products.children[0].textContent.includes("12,000원"), true);
  assert.equal(products.children[0].children[1].children[2].textContent, "머그컵 담기");
  assert.equal(products.children[1].textContent.includes("0원"), true);
  assert.equal(message.textContent, "");
});

test("shows the HTTP status when products cannot be fetched", async () => {
  const { products, message } = await loadApp(async () => ({
    ok: false,
    status: 404,
  }));

  assert.equal(products.children.length, 0);
  assert.equal(message.textContent, "상품 데이터를 불러오지 못했습니다. (HTTP 404)");
});

test("rejects a non-array response and reports when no valid products remain", async () => {
  const invalidData = await loadApp(async () => ({
    ok: true,
    json: async () => ({ id: "P01" }),
  }));
  assert.equal(invalidData.message.textContent, "상품 데이터 형식이 올바르지 않습니다.");

  const noValidProducts = await loadApp(async () => ({
    ok: true,
    json: async () => [{ id: "P01", name: "잘못된 상품", price: 2.5 }],
  }));
  assert.equal(noValidProducts.products.children.length, 0);
  assert.equal(noValidProducts.message.textContent, "등록된 상품이 없습니다.");
});
