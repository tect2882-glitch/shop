import {
  addItem,
  MAX_QTY,
  MIN_QTY,
  removeItem,
  setQuantity,
  summarize,
} from "./cart.js";
import { filterProducts } from "./search.js";
import { loadCart, saveCart } from "./storage.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const lightThemeButton = document.querySelector("#theme-light");
const darkThemeButton = document.querySelector("#theme-dark");
const cartList = document.querySelector("#cart");
const summary = document.querySelector("#summary");
const productImages = {
  P01: "./images/mug_photo.png",
  P02: "./images/pouch_photo.png",
  P03: "./images/desk_scene.png",
};
const priceFormatter = new Intl.NumberFormat("ko-KR");
const state = { cart: [] };
const productById = new Map();

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  lightThemeButton.setAttribute("aria-pressed", String(theme === "light"));
  darkThemeButton.setAttribute("aria-pressed", String(theme === "dark"));
}

if (lightThemeButton && darkThemeButton) {
  lightThemeButton.addEventListener("click", () => setTheme("light"));
  darkThemeButton.addEventListener("click", () => setTheme("dark"));
  setTheme("light");
}

function renderCart() {
  cartList.replaceChildren();
  const totals = summarize(state.cart, [...productById.values()]);
  summary.textContent = `소계 ${priceFormatter.format(totals.subtotal)}원 · 배송비 ${priceFormatter.format(totals.shipping)}원 · 합계 ${priceFormatter.format(totals.payable)}원`;

  if (state.cart.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.textContent = "장바구니가 비어 있습니다.";
    cartList.append(emptyMessage);
    return;
  }

  const rows = state.cart.map((item) => {
    const product = productById.get(item.productId);
    const row = document.createElement("li");
    const details = document.createElement("div");

    const name = document.createElement("span");
    name.textContent = product.name;

    const price = document.createElement("span");
    price.textContent = `${priceFormatter.format(product.price)}원`;
    details.append(name, price);

    const controls = document.createElement("div");
    const quantityId = `cart-quantity-${product.id}`;

    const quantityLabel = document.createElement("label");
    quantityLabel.htmlFor = quantityId;
    quantityLabel.textContent = `${product.name} 수량`;

    const quantityInput = document.createElement("input");
    quantityInput.id = quantityId;
    quantityInput.type = "number";
    quantityInput.min = String(MIN_QTY);
    quantityInput.max = String(MAX_QTY);
    quantityInput.step = "1";
    quantityInput.value = String(item.quantity);
    quantityInput.addEventListener("change", () => {
      update(() =>
        setQuantity(state.cart, item.productId, Number(quantityInput.value)),
      );
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = `${product.name} 삭제`;
    removeButton.addEventListener("click", () => {
      update(() => removeItem(state.cart, item.productId));
    });

    controls.append(quantityLabel, quantityInput, removeButton);
    row.append(details, controls);
    return row;
  });

  cartList.replaceChildren(...rows);
}

function update(change) {
  try {
    state.cart = change();
    saveCart(localStorage, state.cart);
  } catch (error) {
    message.textContent =
      error instanceof RangeError
        ? `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`
        : error instanceof Error
          ? error.message
          : "장바구니를 변경하지 못했습니다.";
    message.classList.add("status-message--error");
    renderCart();
    return;
  }

  message.textContent = "";
  message.classList.remove("status-message--error");
  renderCart();
}

function createProductCard(product) {
  const imageSource = productImages[product.id];
  const card = document.createElement("li");
  card.className = "product-card";

  const visual = document.createElement("div");
  visual.className = "product-card__visual";

  if (imageSource) {
    const image = document.createElement("img");
    image.className = "product-card__image";
    image.src = imageSource;
    image.alt = `${product.name} 사진`;
    image.loading = "lazy";
    visual.append(image);
  }

  const label = document.createElement("span");
  label.className = "product-card__label";
  label.textContent = "BARAME SELECT";
  visual.append(label);

  const details = document.createElement("div");
  details.className = "product-card__details";

  const name = document.createElement("h3");
  name.className = "product-card__name";
  name.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-card__price";
  price.textContent = `${priceFormatter.format(product.price)}원`;

  const addButton = document.createElement("button");
  addButton.className = "product-card__button";
  addButton.type = "button";
  addButton.textContent = "담기";
  addButton.setAttribute("aria-label", `${product.name} 담기`);
  addButton.addEventListener("click", () => {
    update(() => addItem(state.cart, product.id));
  });

  details.append(name, price);
  details.append(addButton);
  card.append(visual, details);

  return card;
}

function renderProducts(products) {
  productList.replaceChildren(...products.map(createProductCard));
  if (count) {
    count.textContent = `상품 ${products.length}개`;
  }
}

async function showProducts() {
  productList.replaceChildren();
  message.textContent = "";
  message.classList.remove("status-message--error");

  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      message.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      message.classList.add("status-message--error");
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      message.textContent = "상품 데이터 형식이 올바르지 않습니다.";
      message.classList.add("status-message--error");
      return;
    }

    const validProducts = products.filter(
      (product) =>
        product &&
        Number.isInteger(product.price) &&
        product.price >= 0,
    );

    validProducts.forEach((product) => {
      productById.set(product.id, product);
    });

    const restoredCart = loadCart(localStorage, validProducts);
    state.cart = restoredCart.cart;
    renderCart();

    const originalProducts = validProducts;
    searchInput.addEventListener("input", () => {
      const matchingProducts = filterProducts(originalProducts, searchInput.value);
      renderProducts(matchingProducts);
      message.textContent =
        matchingProducts.length === 0
          ? "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요."
          : "";
      message.classList.remove("status-message--error");
    });

    resetButton.addEventListener("click", () => {
      searchInput.value = "";
      message.textContent = "";
      message.classList.remove("status-message--error");
      renderProducts(originalProducts);
    });

    if (validProducts.length === 0) {
      message.textContent = restoredCart.warning || "등록된 상품이 없습니다.";
      renderProducts(validProducts);
      return;
    }

    if (restoredCart.warning) {
      message.textContent = restoredCart.warning;
    }

    renderProducts(originalProducts);
  } catch {
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
    message.classList.add("status-message--error");
  }
}

renderCart();
export const productsLoaded = showProducts();
