const productList = document.querySelector("#products");
const message = document.querySelector("#message");
const productImages = {
  P01: "./images/mug_photo.jpg.png",
  P02: "./images/pouch_photo.png",
  P03: "./images/desk_scene.png",
};
const priceFormatter = new Intl.NumberFormat("ko-KR");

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
  addButton.textContent = `${product.name} 담기`;

  details.append(name, price);
  details.append(addButton);
  card.append(visual, details);

  return card;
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

    if (validProducts.length === 0) {
      message.textContent = "등록된 상품이 없습니다.";
      return;
    }

    productList.replaceChildren(...validProducts.map(createProductCard));
  } catch {
    message.textContent = "상품 데이터를 불러오지 못했습니다.";
    message.classList.add("status-message--error");
  }
}

export const productsLoaded = showProducts();
