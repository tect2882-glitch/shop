const productImages = {
  P01: "./images/mug_photo.png",
  P02: "./images/pouch_photo.png",
  P03: "./images/desk_scene.png",
  P04: "./images/soy_candle.jpg",
  P05: "./images/ceramic_vase.jpg",
  P06: "./images/glass_cup.jpg",
  P07: "./images/hand_sanitizer.jpg",
  P08: "./images/coffee_tray.jpg",
  P09: "./images/reed_diffuser.jpg",
  P10: "./images/hand_towels.jpg",
};
const priceFormatter = new Intl.NumberFormat("ko-KR");

export function createProductCard(
  product,
  { isFavorite, onFavoriteToggle, onAddToCart },
) {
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

  const favoriteButton = document.createElement("button");
  favoriteButton.className = "product-card__favorite";
  favoriteButton.type = "button";
  favoriteButton.textContent = isFavorite ? "♥" : "♡";
  favoriteButton.setAttribute(
    "aria-label",
    `${product.name} ${isFavorite ? "찜 취소" : "찜하기"}`,
  );
  favoriteButton.setAttribute("aria-pressed", String(isFavorite));
  favoriteButton.addEventListener("click", onFavoriteToggle);
  visual.append(favoriteButton);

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
  addButton.textContent = "장바구니";
  addButton.setAttribute("aria-label", `${product.name} 장바구니에 담기`);
  addButton.addEventListener("click", onAddToCart);

  const descriptionId = `product-description-${product.id}`;
  const descriptionButton = document.createElement("button");
  descriptionButton.className = "product-card__details-button";
  descriptionButton.type = "button";
  descriptionButton.textContent = "상세설명";
  descriptionButton.setAttribute("aria-expanded", "false");
  descriptionButton.setAttribute("aria-controls", descriptionId);

  const description = document.createElement("p");
  description.className = "product-card__description";
  description.id = descriptionId;
  description.textContent = product.description ?? "";
  description.hidden = true;

  descriptionButton.addEventListener("click", () => {
    const expanded = description.hidden;
    description.hidden = !expanded;
    descriptionButton.setAttribute("aria-expanded", String(expanded));
  });

  details.append(name, descriptionButton, addButton, price);
  card.append(visual, details, description);

  return card;
}
