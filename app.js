const productList = document.querySelector("#product-list");
const productsStatus = document.querySelector("#products-status");
const productImages = {
  P01: "./images/mug_photo.jpg.png",
  P02: "./images/pouch_photo.png",
  P03: "./images/desk_scene.png",
};
const priceFormatter = new Intl.NumberFormat("ko-KR");

function createProductCard(product) {
  const imageSource = productImages[product.id];
  if (!imageSource) {
    throw new Error(`${product.name} 상품 사진을 찾을 수 없어요.`);
  }

  const card = document.createElement("article");
  card.className = "product-card";

  const visual = document.createElement("div");
  visual.className = "product-card__visual";

  const image = document.createElement("img");
  image.className = "product-card__image";
  image.src = imageSource;
  image.alt = `${product.name} 사진`;
  image.loading = "lazy";

  const label = document.createElement("span");
  label.className = "product-card__label";
  label.textContent = "BARAME SELECT";

  const details = document.createElement("div");
  details.className = "product-card__details";

  const name = document.createElement("h3");
  name.className = "product-card__name";
  name.textContent = product.name;

  const price = document.createElement("p");
  price.className = "product-card__price";
  price.textContent = `${priceFormatter.format(product.price)}원`;

  visual.append(image, label);
  details.append(name, price);
  card.append(visual, details);

  return card;
}

async function showProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      throw new Error(`상품 정보를 불러오지 못했어요. (${response.status})`);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      throw new Error("상품 정보 형식이 올바르지 않아요.");
    }

    productList.replaceChildren(...products.map(createProductCard));
    productsStatus.textContent = "";
  } catch (error) {
    productsStatus.textContent =
      error instanceof Error ? error.message : "상품을 불러오지 못했어요.";
    productsStatus.classList.add("status-message--error");
  }
}

showProducts();
