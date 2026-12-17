import { addItem } from "./cart.js";
import { createProductCard } from "./product-card.js";
import {
  loadCart,
  loadFavorites,
  saveCart,
  saveFavorites,
} from "./storage.js";

const favoritesList = document.querySelector("#favorites");
const favoritesEmpty = document.querySelector("#favorites-empty");
const message = document.querySelector("#message");
const state = { cart: [], favorites: new Set(), products: [] };

function showError(error, fallback) {
  message.textContent = error instanceof Error ? error.message : fallback;
  message.classList.add("status-message--error");
}

function renderFavorites() {
  const favoriteProducts = state.products.filter((product) =>
    state.favorites.has(product.id),
  );
  favoritesList.replaceChildren(
    ...favoriteProducts.map((product) =>
      createProductCard(product, {
        isFavorite: true,
        onFavoriteToggle: () => toggleFavorite(product),
        onAddToCart: () => addProductToCart(product),
      }),
    ),
  );
  favoritesEmpty.hidden = favoriteProducts.length > 0;
}

function toggleFavorite(product) {
  const nextFavorites = new Set(state.favorites);
  nextFavorites.delete(product.id);

  try {
    saveFavorites(localStorage, nextFavorites);
  } catch (error) {
    showError(error, "찜 목록을 변경하지 못했습니다.");
    return;
  }

  state.favorites = nextFavorites;
  message.textContent = "";
  message.classList.remove("status-message--error");
  renderFavorites();
}

function addProductToCart(product) {
  try {
    const nextCart = addItem(state.cart, product.id);
    saveCart(localStorage, nextCart);
    state.cart = nextCart;
    message.textContent = `${product.name}을(를) 장바구니에 담았습니다.`;
    message.classList.remove("status-message--error");
  } catch (error) {
    showError(error, "장바구니를 변경하지 못했습니다.");
  }
}

async function loadFavoritesPage() {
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
    const restoredFavorites = loadFavorites(localStorage, state.products);
    state.cart = restoredCart.cart;
    state.favorites = restoredFavorites.favorites;
    message.textContent =
      restoredFavorites.warning || restoredCart.warning || "";
    renderFavorites();
  } catch (error) {
    showError(error, "찜 목록을 불러오지 못했습니다.");
  }
}

export const favoritesLoaded = loadFavoritesPage();
