import assert from "node:assert/strict";
import test from "node:test";

class TestElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.className = "";
    this.attributes = {};
    this.listeners = new Map();
    this.value = "";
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

async function loadApp(fetchImplementation, storedCart = "[]") {
  const elements = new Map([
    ["#products", new TestElement("ul")],
    ["#message", new TestElement("p")],
    ["#search", new TestElement("input")],
    ["#reset", new TestElement("button")],
    ["#theme-light", new TestElement("button")],
    ["#theme-dark", new TestElement("button")],
    ["#cart", new TestElement("ul")],
    ["#summary", new TestElement("p")],
  ]);
  globalThis.document = {
    documentElement: { dataset: {} },
    createElement: (tagName) => new TestElement(tagName),
    querySelector: (selector) => elements.get(selector),
  };
  globalThis.fetch = fetchImplementation;
  const storage = {
    value: storedCart,
    getItem(key) {
      assert.equal(key, "baram-cart");
      return this.value;
    },
    setItem(key, value) {
      assert.equal(key, "baram-cart");
      this.value = value;
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: storage,
  });

  const app = await import(`./app.js?test=${Math.random()}`);
  await app.productsLoaded;

  return {
    products: elements.get("#products"),
    message: elements.get("#message"),
    search: elements.get("#search"),
    reset: elements.get("#reset"),
    lightTheme: elements.get("#theme-light"),
    darkTheme: elements.get("#theme-dark"),
    cart: elements.get("#cart"),
    summary: elements.get("#summary"),
    storage,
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
  assert.equal(products.children[0].children[1].children[2].textContent, "담기");
  assert.equal(
    products.children[0].children[1].children[2].attributes["aria-label"],
    "머그컵 담기",
  );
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

test("filters from the original products and reset restores the full list", async () => {
  const { products, message, search, reset } = await loadApp(async () => ({
    ok: true,
    json: async () => [
      { id: "P01", name: "머그컵", price: 12000 },
      { id: "P02", name: "에코백", price: 18000 },
      { id: "P03", name: "노트", price: 5000 },
    ],
  }));

  search.value = "에코";
  search.dispatch("input");
  assert.equal(products.children.length, 1);
  assert.equal(products.children[0].textContent.includes("에코백"), true);

  search.value = "없는 상품";
  search.dispatch("input");
  assert.equal(products.children.length, 0);
  assert.equal(
    message.textContent,
    "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.",
  );

  search.value = "노트";
  search.dispatch("input");
  assert.equal(products.children.length, 1);
  assert.equal(products.children[0].textContent.includes("노트"), true);
  assert.equal(message.textContent, "");

  search.value = "에코";
  reset.dispatch("click");
  assert.equal(search.value, "");
  assert.equal(message.textContent, "");
  assert.equal(products.children.length, 3);
  assert.equal(products.children[0].children[0].children[0].src, "./images/mug_photo.png");
  assert.equal(products.children[1].children[0].children[0].src, "./images/pouch_photo.png");
  assert.equal(products.children[2].children[0].children[0].src, "./images/desk_scene.png");
});

test("switches between white and dark display modes", async () => {
  const { lightTheme, darkTheme } = await loadApp(async () => ({
    ok: true,
    json: async () => [],
  }));

  assert.equal(document.documentElement.dataset.theme, "light");
  assert.equal(lightTheme.attributes["aria-pressed"], "true");
  assert.equal(darkTheme.attributes["aria-pressed"], "false");

  darkTheme.dispatch("click");
  assert.equal(document.documentElement.dataset.theme, "dark");
  assert.equal(lightTheme.attributes["aria-pressed"], "false");
  assert.equal(darkTheme.attributes["aria-pressed"], "true");

  lightTheme.dispatch("click");
  assert.equal(document.documentElement.dataset.theme, "light");
  assert.equal(lightTheme.attributes["aria-pressed"], "true");
  assert.equal(darkTheme.attributes["aria-pressed"], "false");
});

test("adds products, validates quantity changes, and removes cart items", async () => {
  const { products, message, cart, summary, storage } = await loadApp(async () => ({
    ok: true,
    json: async () => [
      { id: "P01", name: "머그컵", price: 12000 },
      { id: "P02", name: "에코백", price: 18000 },
    ],
  }));

  assert.equal(cart.children[0].textContent, "장바구니가 비어 있습니다.");
  assert.equal(summary.textContent, "소계 0원 · 배송비 0원 · 합계 0원");
  products.children[0].children[1].children[2].dispatch("click");
  assert.deepEqual(JSON.parse(storage.value), [
    { productId: "P01", quantity: 1 },
  ]);
  assert.equal(cart.children.length, 1);
  assert.equal(cart.children[0].textContent.includes("머그컵"), true);
  assert.equal(cart.children[0].textContent.includes("12,000원"), true);
  assert.equal(summary.textContent, "소계 12,000원 · 배송비 3,000원 · 합계 15,000원");

  let quantityInput = cart.children[0].children[1].children[1];
  assert.equal(quantityInput.value, "1");
  quantityInput.value = "-1";
  quantityInput.dispatch("change");
  assert.deepEqual(JSON.parse(storage.value), [
    { productId: "P01", quantity: 1 },
  ]);
  assert.equal(
    message.textContent,
    "허용되지 않는 수량: -1 (1~99 사이의 정수만 입력할 수 있습니다)",
  );
  assert.equal(cart.children[0].children[1].children[1].value, "1");
  assert.equal(summary.textContent, "소계 12,000원 · 배송비 3,000원 · 합계 15,000원");

  cart.children[0].children[1].children[2].dispatch("click");
  assert.deepEqual(JSON.parse(storage.value), []);
  assert.equal(cart.children[0].textContent, "장바구니가 비어 있습니다.");
  assert.equal(message.textContent, "");
  assert.equal(summary.textContent, "소계 0원 · 배송비 0원 · 합계 0원");
});

test("restores valid saved cart entries after loading products and warns on exclusions", async () => {
  const { message, cart, summary } = await loadApp(
    async () => ({
      ok: true,
      json: async () => [
        { id: "P01", name: "머그컵", price: 12000 },
        { id: "P02", name: "에코백", price: 18000 },
      ],
    }),
    JSON.stringify([
      { productId: "P01", quantity: 2 },
      { productId: "P99", quantity: 1 },
      { productId: "P02", quantity: 0 },
    ]),
  );

  assert.equal(cart.children.length, 1);
  assert.equal(cart.children[0].textContent.includes("머그컵"), true);
  assert.equal(cart.children[0].children[1].children[1].value, "2");
  assert.equal(
    message.textContent,
    "일부 항목이 올바르지 않아 제외했습니다.",
  );
  assert.equal(summary.textContent, "소계 24,000원 · 배송비 3,000원 · 합계 27,000원");
});

test("uses free shipping when the cart subtotal reaches the threshold", async () => {
  const { products, cart, summary } = await loadApp(async () => ({
    ok: true,
    json: async () => [
      { id: "P01", name: "머그컵", price: 12000 },
      { id: "P02", name: "에코백", price: 18000 },
    ],
  }));

  products.children[0].children[1].children[2].dispatch("click");
  products.children[1].children[1].children[2].dispatch("click");

  assert.equal(cart.children.length, 2);
  assert.equal(summary.textContent, "소계 30,000원 · 배송비 0원 · 합계 30,000원");
});
