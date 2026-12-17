import {
  MAX_QTY,
  MIN_QTY,
  removeItem,
  setQuantity,
  summarize,
} from "./cart.js";
import { loadCart, saveCart } from "./storage.js";

const cartList = document.querySelector("#cart");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const priceFormatter = new Intl.NumberFormat("ko-KR");
const state = { cart: [], products: [] };

function showError(error, fallback) {
  message.textContent =
    error instanceof RangeError
      ? `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`
      : error instanceof Error
        ? error.message
        : fallback;
  message.classList.add("status-message--error");
}

function renderCart() {
  summary.textContent = "";
  cartList.replaceChildren();

  if (state.cart.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "cart-list__empty";
    emptyMessage.textContent = "장바구니가 비어 있습니다.";
    cartList.append(emptyMessage);
  } else {
    const rows = state.cart.map((item) => {
      const product = state.products.find(
        (candidate) => candidate.id === item.productId,
      );
      const row = document.createElement("li");
      row.className = "cart-item";

      const details = document.createElement("div");
      details.className = "cart-item__details";

      const name = document.createElement("h2");
      name.className = "cart-item__name";
      name.textContent = product.name;

      const price = document.createElement("p");
      price.className = "cart-item__price";
      price.textContent = `${priceFormatter.format(product.price)}원`;
      details.append(name, price);

      const controls = document.createElement("div");
      controls.className = "cart-item__controls";

      const quantityId = `cart-quantity-${product.id}`;
      const quantityLabel = document.createElement("label");
      quantityLabel.htmlFor = quantityId;
      quantityLabel.textContent = "수량";

      const quantityInput = document.createElement("input");
      quantityInput.className = "cart-item__quantity";
      quantityInput.id = quantityId;
      quantityInput.type = "number";
      quantityInput.min = String(MIN_QTY);
      quantityInput.max = String(MAX_QTY);
      quantityInput.step = "1";
      quantityInput.value = String(item.quantity);
      quantityInput.addEventListener("change", () => {
        updateCart(() =>
          setQuantity(state.cart, item.productId, Number(quantityInput.value)),
        );
      });

      const removeButton = document.createElement("button");
      removeButton.className = "cart-item__remove";
      removeButton.type = "button";
      removeButton.textContent = "삭제";
      removeButton.setAttribute("aria-label", `${product.name} 삭제`);
      removeButton.addEventListener("click", () => {
        updateCart(() => removeItem(state.cart, item.productId));
      });

      controls.append(quantityLabel, quantityInput, removeButton);
      row.append(details, controls);
      return row;
    });
    cartList.replaceChildren(...rows);
  }

  const totals = summarize(state.cart, state.products);
  summary.textContent = `소계 ${priceFormatter.format(totals.subtotal)}원 · 배송비 ${priceFormatter.format(totals.shipping)}원 · 합계 ${priceFormatter.format(totals.payable)}원`;
}

function updateCart(change) {
  try {
    const nextCart = change();
    saveCart(localStorage, nextCart);
    state.cart = nextCart;
    message.textContent = "";
    message.classList.remove("status-message--error");
  } catch (error) {
    showError(error, "장바구니를 변경하지 못했습니다.");
  }
  renderCart();
}

async function loadCartPage() {
  message.textContent = "";
  message.classList.remove("status-message--error");

  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      showError(
        new Error(`상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`),
        "상품 데이터를 불러오지 못했습니다.",
      );
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      showError(new Error("상품 데이터 형식이 올바르지 않습니다."));
      return;
    }

    state.products = products.filter(
      (product) =>
        product &&
        Number.isInteger(product.price) &&
        product.price >= 0,
    );
    const restoredCart = loadCart(localStorage, state.products);
    state.cart = restoredCart.cart;
    message.textContent = restoredCart.warning || "";
    renderCart();
  } catch (error) {
    showError(error, "장바구니를 불러오지 못했습니다.");
  }
}

export const cartLoaded = loadCartPage();
