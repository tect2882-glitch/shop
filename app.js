import { addItem } from "./cart.js";
import { createProductCard } from "./product-card.js";
import { filterProducts } from "./search.js";
import {
  loadCart,
  loadFavorites,
  saveCart,
  saveFavorites,
} from "./storage.js";

const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const count = document.querySelector("#count");
const searchInput = document.querySelector("#search");
const resetButton = document.querySelector("#reset");
const sortButtons = [
  { button: document.querySelector("#sort-korean"), mode: "korean" },
  { button: document.querySelector("#sort-price-asc"), mode: "price-asc" },
  { button: document.querySelector("#sort-price-desc"), mode: "price-desc" },
];
const gridViewButton = document.querySelector("#view-grid");
const listViewButton = document.querySelector("#view-list");
const koreanCollator = new Intl.Collator("ko-KR");
const state = { cart: [], favorites: new Set() };
let visibleProducts = [];
let filteredProducts = [];
let sortMode = "original";
let viewMode = "grid";

function showError(error, fallback) {
  message.textContent =
    error instanceof Error ? error.message : fallback;
  message.classList.add("status-message--error");
}

function getFlightCoordinates(source, targetSelector) {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return null;
  }

  const destination = document.querySelector(targetSelector);
  if (
    !source ||
    typeof source.getBoundingClientRect !== "function" ||
    !destination ||
    typeof destination.getBoundingClientRect !== "function" ||
    !document.body
  ) {
    return null;
  }

  const sourceRect = source.getBoundingClientRect();
  const destinationRect = destination.getBoundingClientRect();
  return {
    startX: sourceRect.left + sourceRect.width / 2,
    startY: sourceRect.top + sourceRect.height / 2,
    targetX: destinationRect.left + destinationRect.width / 2,
    targetY: destinationRect.top + destinationRect.height / 2,
  };
}

function animateActionFlight(coordinates, action) {
  if (!coordinates) {
    return;
  }

  const flight = document.createElement("span");
  flight.className = `action-flight action-flight--${action}`;
  flight.textContent = action === "favorite" ? "♥" : "장바구니";
  flight.setAttribute("aria-hidden", "true");
  flight.style.left = `${coordinates.startX}px`;
  flight.style.top = `${coordinates.startY}px`;
  flight.style.setProperty("--flight-target-x", `${coordinates.targetX}px`);
  flight.style.setProperty("--flight-target-y", `${coordinates.targetY}px`);
  flight.addEventListener("animationend", () => flight.remove(), { once: true });
  document.body.append(flight);
}

function updateCart(change) {
  try {
    const nextCart = change();
    saveCart(localStorage, nextCart);
    state.cart = nextCart;
    message.textContent = "";
    message.classList.remove("status-message--error");
    return true;
  } catch (error) {
    showError(
      error instanceof RangeError
        ? new Error(`${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`)
        : error,
      "장바구니를 변경하지 못했습니다.",
    );
    return false;
  }
}

function toggleFavorite(product) {
  const nextFavorites = new Set(state.favorites);
  if (nextFavorites.has(product.id)) {
    nextFavorites.delete(product.id);
  } else {
    nextFavorites.add(product.id);
  }

  try {
    saveFavorites(localStorage, nextFavorites);
  } catch (error) {
    showError(error, "찜 목록을 변경하지 못했습니다.");
    return false;
  }

  state.favorites = nextFavorites;
  message.textContent = "";
  message.classList.remove("status-message--error");
  renderVisibleProducts();
  return true;
}

function renderProducts(products) {
  filteredProducts = products;
  renderVisibleProducts();
}

function renderVisibleProducts() {
  visibleProducts = sortProducts(filteredProducts);
  productList.classList.toggle("products--list", viewMode === "list");
  productList.replaceChildren(
    ...visibleProducts.map((product) =>
      createProductCard(product, {
        isFavorite: state.favorites.has(product.id),
        onFavoriteToggle: (event) => {
          const button = event.currentTarget;
          const isAddingFavorite = button.getAttribute("aria-pressed") !== "true";
          const coordinates = isAddingFavorite
            ? getFlightCoordinates(button, "#favorites-nav-link")
            : null;
          if (toggleFavorite(product) && coordinates) {
            animateActionFlight(coordinates, "favorite");
          }
        },
        onAddToCart: (event) => {
          const coordinates = getFlightCoordinates(
            event.currentTarget,
            "#cart-nav-link",
          );
          if (
            updateCart(() => addItem(state.cart, product.id)) &&
            coordinates
          ) {
            animateActionFlight(coordinates, "cart");
          }
        },
      }),
    ),
  );
  if (count) {
    count.textContent = `상품 ${visibleProducts.length}개`;
  }
}

function sortProducts(products) {
  if (sortMode === "korean") {
    return [...products].sort((a, b) => koreanCollator.compare(a.name, b.name));
  }
  if (sortMode === "price-asc") {
    return [...products].sort(
      (a, b) => a.price - b.price || koreanCollator.compare(a.name, b.name),
    );
  }
  if (sortMode === "price-desc") {
    return [...products].sort(
      (a, b) => b.price - a.price || koreanCollator.compare(a.name, b.name),
    );
  }
  return [...products];
}

function setViewMode(mode) {
  viewMode = mode;
  gridViewButton.setAttribute("aria-pressed", String(mode === "grid"));
  listViewButton.setAttribute("aria-pressed", String(mode === "list"));
  productList.classList.toggle("products--list", mode === "list");
}

function toggleViewMode(mode) {
  setViewMode(viewMode === mode ? "default" : mode);
  renderVisibleProducts();
}

async function showProducts() {
  productList.replaceChildren();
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

    const validProducts = products.filter(
      (product) =>
        product &&
        Number.isInteger(product.price) &&
        product.price >= 0,
    );
    const restoredCart = loadCart(localStorage, validProducts);
    const restoredFavorites = loadFavorites(localStorage, validProducts);
    state.cart = restoredCart.cart;
    state.favorites = restoredFavorites.favorites;

    sortButtons.forEach(({ button, mode }) => {
      button.addEventListener("click", () => {
        sortMode = sortMode === mode ? "original" : mode;
        sortButtons.forEach(({ button: sortButton, mode: buttonMode }) => {
          sortButton.setAttribute(
            "aria-pressed",
            String(buttonMode === sortMode),
          );
        });
        renderVisibleProducts();
      });
    });

    gridViewButton.addEventListener("click", () => {
      toggleViewMode("grid");
    });
    listViewButton.addEventListener("click", () => {
      toggleViewMode("list");
    });

    searchInput.addEventListener("input", () => {
      const matchingProducts = filterProducts(validProducts, searchInput.value);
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
      renderProducts(validProducts);
    });

    if (validProducts.length === 0) {
      message.textContent =
        restoredCart.warning ||
        restoredFavorites.warning ||
        "등록된 상품이 없습니다.";
      renderProducts(validProducts);
      return;
    }

    message.textContent = restoredCart.warning || restoredFavorites.warning || "";
    setViewMode("grid");
    renderProducts(validProducts);
  } catch (error) {
    showError(error, "상품 데이터를 불러오지 못했습니다.");
  }
}

export const productsLoaded = showProducts();
