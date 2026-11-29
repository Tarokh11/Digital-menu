const productDialog = document.querySelector("#jam-product-dialog");
const dialogTitle = document.querySelector("#jam-product-title");
const dialogImage = document.querySelector("#jam-product-image");
const dialogCategory = document.querySelector("#jam-product-category");
const dialogDescription = document.querySelector("#jam-product-description");
const dialogPrice = document.querySelector("#jam-product-price");
const dialogClose = productDialog.querySelector(".jam-dialog-close");

document.querySelectorAll("[data-nova-card]").forEach((card) => {
  const title = card.querySelector("h3").textContent.trim();
  const trigger = document.createElement("button");
  trigger.className = "jam-product-trigger";
  trigger.type = "button";
  trigger.setAttribute("aria-label", `نمایش جزئیات ${title}`);
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.addEventListener("click", () => {
    const image = card.querySelector("img");
    dialogTitle.textContent = title;
    dialogImage.src = image.currentSrc || image.src;
    dialogImage.alt = title;
    dialogCategory.textContent = card.closest("[data-nova-section]").querySelector("h2").textContent.trim();
    dialogDescription.textContent = card.dataset.description || "";
    dialogDescription.hidden = !card.dataset.description;
    dialogPrice.textContent = [...card.querySelector(".nova-product-price").children]
      .map((part) => part.textContent.trim()).join(" ");
    productDialog.showModal();
  });
  card.append(trigger);
});

dialogClose.addEventListener("click", () => productDialog.close());
productDialog.addEventListener("click", (event) => {
  if (event.target !== productDialog) return;
  const bounds = productDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) {
    productDialog.close();
  }
});
