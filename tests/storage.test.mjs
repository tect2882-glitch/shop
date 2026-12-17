import assert from "node:assert/strict";
import test from "node:test";
import {
  FAVORITES_STORAGE_KEY,
  loadCart,
  loadFavorites,
  saveCart,
  saveFavorites,
  STORAGE_KEY,
} from "../storage.js";

const products = [
  { id: "P01", name: "머그컵", price: 12000 },
  { id: "P02", name: "에코백", price: 18000 },
  { id: "P03", name: "노트", price: 5000 },
];

function fakeStorage(initialValue = null) {
  const values = new Map([[STORAGE_KEY, initialValue]]);

  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, nextValue) {
      assert.equal(typeof nextValue, "string");
      values.set(key, nextValue);
    },
  };
}

test("저장한 장바구니를 그대로 복원", () => {
  const storage = fakeStorage();
  saveCart(storage, [{ productId: "P01", quantity: 2 }]);

  assert.deepEqual(loadCart(storage, products), {
    cart: [{ productId: "P01", quantity: 2 }],
    warning: null,
  });
});

test("저장값이 없으면 빈 장바구니", () => {
  assert.deepEqual(loadCart(fakeStorage(), products), {
    cart: [],
    warning: null,
  });
});

test("깨진 JSON은 빈 장바구니로 복구", () => {
  const result = loadCart(fakeStorage('[{"productId":'), products);

  assert.deepEqual(result.cart, []);
});

test("배열이 아니면 빈 장바구니로 복구", () => {
  const result = loadCart(fakeStorage('{"total":1}'), products);

  assert.deepEqual(result.cart, []);
});

test("없는 상품 ID와 잘못된 수량만 빼고 복원", () => {
  const storage = fakeStorage();
  saveCart(storage, [
    { productId: "P01", quantity: 2 },
    { productId: "P99", quantity: 1 },
    { productId: "P02", quantity: -5 },
  ]);

  assert.deepEqual(loadCart(storage, products), {
    cart: [{ productId: "P01", quantity: 2 }],
    warning: "일부 항목이 올바르지 않아 제외했습니다.",
  });
});

test("찜한 상품을 저장하고 복원", () => {
  const storage = fakeStorage();
  saveFavorites(storage, new Set(["P01", "P03"]));

  assert.equal(storage.getItem(FAVORITES_STORAGE_KEY), '["P01","P03"]');
  assert.deepEqual(loadFavorites(storage, products), {
    favorites: new Set(["P01", "P03"]),
    warning: null,
  });
});

test("없는 상품 ID는 찜 목록에서 제외", () => {
  const storage = fakeStorage();
  saveFavorites(storage, new Set(["P01", "P99"]));

  assert.deepEqual(loadFavorites(storage, products), {
    favorites: new Set(["P01"]),
    warning: "일부 찜한 상품이 올바르지 않아 제외했습니다.",
  });
});
