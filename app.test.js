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
    this.rect = { left: 100, top: 200, width: 42, height: 42 };
    this.style = {
      setProperty: (name, value) => {
        this.style[name] = value;
      },
    };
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
      toggle: (className, force) => {
        const hasClass = this.className.split(/\s+/).includes(className);
        const shouldAdd = force === undefined ? !hasClass : force;
        if (shouldAdd && !hasClass) {
          this.className = `${this.className} ${className}`.trim();
        } else if (!shouldAdd && hasClass) {
          this.className = this.className
            .split(/\s+/)
            .filter((name) => name !== className)
            .join(" ");
        }
        return shouldAdd;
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

  getAttribute(name) {
    return this.attributes[name] ?? null;
  }

  getBoundingClientRect() {
    return this.rect;
  }

  dispatch(eventName) {
    this.listeners.get(eventName)?.({ currentTarget: this });
  }
}

async function loadApp(fetchImplementation, initialStorage = {}) {
  const elements = new Map([
    ["#products", new TestElement("ul")],
    ["#message", new TestElement("p")],
    ["#count", new TestElement("p")],
    ["#search", new TestElement("input")],
    ["#reset", new TestElement("button")],
    ["#sort-korean", new TestElement("button")],
    ["#sort-price-asc", new TestElement("button")],
    ["#sort-price-desc", new TestElement("button")],
    ["#view-grid", new TestElement("button")],
    ["#view-list", new TestElement("button")],
    ["#theme-light", new TestElement("button")],
    ["#theme-dark", new TestElement("button")],
    ["#favorites-nav-link", new TestElement("a")],
    ["#cart-nav-link", new TestElement("a")],
  ]);
  elements.get("#favorites-nav-link").rect = {
    left: 400,
    top: 12,
    width: 40,
    height: 30,
  };
  elements.get("#cart-nav-link").rect = {
    left: 450,
    top: 12,
    width: 70,
    height: 30,
  };
  const body = new TestElement("body");
  globalThis.document = {
    documentElement: { dataset: {} },
    body,
    createElement: (tagName) => new TestElement(tagName),
    querySelector: (selector) => elements.get(selector),
  };
  globalThis.fetch = fetchImplementation;
  const storage = {
    values: new Map(Object.entries(initialStorage)),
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

  await import(`./site.js?test=${Math.random()}`);
  const app = await import(`./app.js?test=${Math.random()}`);
  await app.productsLoaded;

  return {
    products: elements.get("#products"),
    message: elements.get("#message"),
    count: elements.get("#count"),
    search: elements.get("#search"),
    reset: elements.get("#reset"),
    sortKorean: elements.get("#sort-korean"),
    sortPriceAsc: elements.get("#sort-price-asc"),
    sortPriceDesc: elements.get("#sort-price-desc"),
    viewGrid: elements.get("#view-grid"),
    viewList: elements.get("#view-list"),
    lightTheme: elements.get("#theme-light"),
    darkTheme: elements.get("#theme-dark"),
    flights: body.children,
    storage,
  };
}

function responseWith(products) {
  return async () => ({ ok: true, json: async () => products });
}

const catalogProducts = [
  { id: "P01", name: "머그컵", price: 12000 },
  { id: "P02", name: "파우치", price: 9000 },
  { id: "P03", name: "노트", price: 5000 },
  { id: "P04", name: "소이 캔들", price: 14000 },
  { id: "P05", name: "미니 화병", price: 18000 },
  { id: "P06", name: "유리 커피 서버", price: 17000 },
  { id: "P07", name: "손 세정제", price: 5000 },
  { id: "P08", name: "원목 커피 트레이", price: 15000 },
  { id: "P09", name: "리드 디퓨저", price: 19000 },
  { id: "P10", name: "핸드 타월", price: 8000 },
];

test("shows valid products, skips invalid prices, and names add buttons", async () => {
  const { products, message } = await loadApp(
    responseWith([
      {
        id: "P01",
        name: "머그컵",
        price: 12000,
        description: "따뜻한 음료를 담기 좋은 머그컵입니다.",
      },
      { id: "P02", name: "잘못된 상품", price: 1.5 },
      { id: "P03", name: "무료 노트", price: 0 },
      { id: "P04", name: "음수 상품", price: -1 },
    ]),
  );

  assert.equal(products.children.length, 2);
  assert.equal(products.children[0].textContent.includes("12,000원"), true);
  assert.equal(products.children[0].textContent.includes("BARAME SELECT"), false);
  assert.deepEqual(
    products.children[0].children[1].children.map((child) => child.className),
    [
      "product-card__name",
      "product-card__details-button",
      "product-card__button",
      "product-card__price",
    ],
  );
  assert.equal(products.children[0].children[1].children[2].textContent, "장바구니");
  assert.equal(
    products.children[0].children[1].children[2].attributes["aria-label"],
    "머그컵 장바구니에 담기",
  );
  const detailsButton = products.children[0].children[1].children[1];
  const description = products.children[0].children[2];
  assert.equal(detailsButton.textContent, "상세설명");
  assert.equal(description.hidden, true);
  detailsButton.dispatch("click");
  assert.equal(description.hidden, false);
  assert.equal(detailsButton.attributes["aria-expanded"], "true");
  assert.equal(description.textContent, "따뜻한 음료를 담기 좋은 머그컵입니다.");
  detailsButton.dispatch("click");
  assert.equal(description.hidden, true);
  assert.equal(detailsButton.attributes["aria-expanded"], "false");
  assert.equal(products.children[1].textContent.includes("0원"), true);
  assert.equal(message.textContent, "");
});

test("reports product loading and response errors", async () => {
  const failed = await loadApp(async () => ({ ok: false, status: 404 }));
  assert.equal(failed.products.children.length, 0);
  assert.equal(
    failed.message.textContent,
    "상품 데이터를 불러오지 못했습니다. (HTTP 404)",
  );

  const invalid = await loadApp(responseWith({ id: "P01" }));
  assert.equal(invalid.message.textContent, "상품 데이터 형식이 올바르지 않습니다.");

  const noProducts = await loadApp(responseWith([{ id: "P01", price: 2.5 }]));
  assert.equal(noProducts.products.children.length, 0);
  assert.equal(noProducts.message.textContent, "등록된 상품이 없습니다.");
});

test("filters from original products and reset restores all products", async () => {
  const { products, message, search, reset } = await loadApp(
    responseWith(catalogProducts),
  );

  search.value = "파우치";
  search.dispatch("input");
  assert.equal(products.children.length, 1);
  assert.equal(products.children[0].textContent.includes("파우치"), true);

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
  assert.equal(message.textContent, "");

  reset.dispatch("click");
  assert.equal(search.value, "");
  assert.equal(products.children.length, 10);
  assert.equal(products.children[0].children[0].children[0].src, "./images/mug_photo.png");
  assert.equal(products.children[1].children[0].children[0].src, "./images/pouch_photo.png");
  assert.equal(products.children[2].children[0].children[0].src, "./images/desk_scene.png");
  assert.equal(products.children[3].children[0].children[0].src, "./images/soy_candle.jpg");
  assert.equal(products.children[4].children[0].children[0].src, "./images/ceramic_vase.jpg");
  assert.equal(products.children[5].children[0].children[0].src, "./images/glass_cup.jpg");
  assert.equal(products.children[6].children[0].children[0].src, "./images/hand_sanitizer.jpg");
  assert.equal(products.children[7].children[0].children[0].src, "./images/coffee_tray.jpg");
  assert.equal(products.children[8].children[0].children[0].src, "./images/reed_diffuser.jpg");
  assert.equal(products.children[9].children[0].children[0].src, "./images/hand_towels.jpg");
});

test("sorts products and switches between grid and compact list views", async () => {
  const {
    products,
    sortKorean,
    sortPriceAsc,
    sortPriceDesc,
    viewGrid,
    viewList,
  } = await loadApp(responseWith(catalogProducts));
  const names = () =>
    products.children.map((card) => card.children[1].children[0].textContent);
  const prices = () =>
    products.children.map((card) =>
      Number(card.children[1].children[3].textContent.replace(/[^\d]/g, "")),
    );

  sortKorean.dispatch("click");
  assert.deepEqual(names(), [...names()].sort((a, b) => a.localeCompare(b, "ko")));
  assert.equal(sortKorean.attributes["aria-pressed"], "true");
  sortKorean.dispatch("click");
  assert.deepEqual(names(), catalogProducts.map((product) => product.name));
  assert.equal(sortKorean.attributes["aria-pressed"], "false");

  sortPriceAsc.dispatch("click");
  assert.deepEqual(prices(), [...prices()].sort((a, b) => a - b));
  assert.equal(sortPriceAsc.attributes["aria-pressed"], "true");
  sortPriceAsc.dispatch("click");
  assert.deepEqual(names(), catalogProducts.map((product) => product.name));
  assert.equal(sortPriceAsc.attributes["aria-pressed"], "false");

  sortPriceDesc.dispatch("click");
  assert.deepEqual(prices(), [...prices()].sort((a, b) => b - a));
  assert.equal(sortPriceAsc.attributes["aria-pressed"], "false");
  assert.equal(sortPriceDesc.attributes["aria-pressed"], "true");
  sortPriceDesc.dispatch("click");
  assert.deepEqual(names(), catalogProducts.map((product) => product.name));
  assert.equal(sortPriceDesc.attributes["aria-pressed"], "false");

  assert.equal(viewGrid.attributes["aria-pressed"], "true");
  viewGrid.dispatch("click");
  assert.equal(viewGrid.attributes["aria-pressed"], "false");
  assert.equal(products.className.includes("products--list"), false);
  viewGrid.dispatch("click");
  assert.equal(viewGrid.attributes["aria-pressed"], "true");
  viewList.dispatch("click");
  assert.equal(products.className.includes("products--list"), true);
  assert.equal(viewList.attributes["aria-pressed"], "true");
  viewList.dispatch("click");
  assert.equal(products.className.includes("products--list"), false);
  assert.equal(viewList.attributes["aria-pressed"], "false");
  assert.equal(viewGrid.attributes["aria-pressed"], "false");
});

test("switches between white and dark display modes", async () => {
  const { lightTheme, darkTheme } = await loadApp(responseWith([]));

  assert.equal(document.documentElement.dataset.theme, "light");
  assert.equal(lightTheme.attributes["aria-pressed"], "true");
  assert.equal(darkTheme.attributes["aria-pressed"], "false");

  darkTheme.dispatch("click");
  assert.equal(document.documentElement.dataset.theme, "dark");
  assert.equal(lightTheme.attributes["aria-pressed"], "false");
  assert.equal(darkTheme.attributes["aria-pressed"], "true");

  lightTheme.dispatch("click");
  assert.equal(document.documentElement.dataset.theme, "light");
});

test("persists favorites and flies a heart to the favorites link", async () => {
  const { products, storage, flights } = await loadApp(
    responseWith([
      { id: "P01", name: "머그컵", price: 12000 },
      { id: "P02", name: "에코백", price: 18000 },
    ]),
  );

  products.children[0].children[0].children[1].dispatch("click");
  assert.equal(
    products.children[0].children[0].children[1].attributes["aria-pressed"],
    "true",
  );
  assert.deepEqual(
    JSON.parse(storage.getItem("baram-favorites")),
    ["P01"],
  );
  assert.equal(flights[0].className, "action-flight action-flight--favorite");
  assert.equal(flights[0].textContent, "♥");
  assert.equal(flights[0].style["--flight-target-x"], "420px");
  assert.equal(flights[0].style["--flight-target-y"], "27px");

  products.children[0].children[0].children[1].dispatch("click");
  assert.equal(
    products.children[0].children[0].children[1].attributes["aria-pressed"],
    "false",
  );
  assert.deepEqual(
    JSON.parse(storage.getItem("baram-favorites")),
    [],
  );
  assert.equal(flights.length, 1);
});

test("restores favorites and flies added products to the cart link", async () => {
  const { products, storage, flights } = await loadApp(
    responseWith([{ id: "P01", name: "머그컵", price: 12000 }]),
    {
      "baram-cart": "[]",
      "baram-favorites": '["P01"]',
    },
  );

  assert.equal(
    products.children[0].children[0].children[1].attributes["aria-pressed"],
    "true",
  );
  products.children[0].children[1].children[2].dispatch("click");
  assert.deepEqual(
    JSON.parse(storage.getItem("baram-cart")),
    [{ productId: "P01", quantity: 1 }],
  );
  assert.equal(flights[0].className, "action-flight action-flight--cart");
  assert.equal(flights[0].textContent, "장바구니");
  assert.equal(flights[0].style["--flight-target-x"], "485px");
  assert.equal(flights[0].style["--flight-target-y"], "27px");
});
