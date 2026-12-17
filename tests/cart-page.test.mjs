import assert from "node:assert/strict";
import test from "node:test";

class TestElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.attributes = {};
    this.listeners = new Map();
    this.value = "";
    this.className = "";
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

  addEventListener(eventName, listener) {
    this.listeners.set(eventName, listener);
  }

  dispatch(eventName) {
    this.listeners.get(eventName)?.();
  }
}

async function loadCartPage(cart) {
  const elements = new Map([
    ["#cart", new TestElement("ul")],
    ["#summary", new TestElement("p")],
    ["#message", new TestElement("p")],
  ]);
  globalThis.document = {
    createElement: (tagName) => new TestElement(tagName),
    querySelector: (selector) => elements.get(selector),
  };
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => [
      { id: "P01", name: "머그컵", price: 12000 },
      { id: "P02", name: "에코백", price: 18000 },
    ],
  });
  const storage = {
    values: new Map([
      ["baram-cart", JSON.stringify(cart)],
    ]),
    getItem(key) {
      return this.values.get(key) ?? null;
    },
    setItem(key, value) {
      this.values.set(key, value);
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: storage,
  });

  const page = await import(`../cart-page.js?test=${Math.random()}`);
  await page.cartLoaded;
  return {
    cart: elements.get("#cart"),
    summary: elements.get("#summary"),
    message: elements.get("#message"),
    storage,
  };
}

test("renders saved cart, validates quantity edits, and removes items", async () => {
  const page = await loadCartPage([{ productId: "P01", quantity: 1 }]);

  assert.equal(page.cart.children[0].textContent.includes("머그컵"), true);
  assert.equal(page.summary.textContent, "소계 12,000원 · 배송비 3,000원 · 합계 15,000원");

  let quantityInput = page.cart.children[0].children[1].children[1];
  quantityInput.value = "-1";
  quantityInput.dispatch("change");
  assert.equal(
    page.message.textContent,
    "허용되지 않는 수량: -1 (1~99 사이의 정수만 입력할 수 있습니다)",
  );
  assert.equal(page.cart.children[0].children[1].children[1].value, "1");
  assert.deepEqual(JSON.parse(page.storage.getItem("baram-cart")), [
    { productId: "P01", quantity: 1 },
  ]);

  quantityInput = page.cart.children[0].children[1].children[1];
  quantityInput.value = "3";
  quantityInput.dispatch("change");
  assert.equal(page.message.textContent, "");
  assert.equal(page.summary.textContent, "소계 36,000원 · 배송비 0원 · 합계 36,000원");
  assert.deepEqual(JSON.parse(page.storage.getItem("baram-cart")), [
    { productId: "P01", quantity: 3 },
  ]);

  page.cart.children[0].children[1].children[2].dispatch("click");
  assert.equal(page.cart.children[0].textContent, "장바구니가 비어 있습니다.");
  assert.equal(page.summary.textContent, "소계 0원 · 배송비 0원 · 합계 0원");
});
