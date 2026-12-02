const productDialog = document.querySelector("#jam-product-dialog");
const dialogTitle = document.querySelector("#jam-product-title");
const dialogImage = document.querySelector("#jam-product-image");
const dialogCategory = document.querySelector("#jam-product-category");
const dialogDescription = document.querySelector("#jam-product-description");
const dialogPrice = document.querySelector("#jam-product-price");
const dialogVolumes = document.querySelector("#jam-popup-volumes");
const dialogPriceValue = document.querySelector("#jam-popup-price-value");
const dialogClose = productDialog.querySelector(".jam-dialog-close");

document.querySelectorAll("[data-nova-card]").forEach((card) => {
  const title = card.querySelector("h3").textContent.trim();
  const variants = window.jamPopupVolumes[card.dataset.search] || [];
  if (variants.length) {
    const indicator = document.createElement("span");
    indicator.className = "jam-popup-size-indicator";
    indicator.textContent = "اندازه‌ها";
    card.querySelector(".nova-product-price").append(indicator);
  }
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
    dialogVolumes.hidden = variants.length === 0;
    dialogVolumes.open = false;
    const list = dialogVolumes.querySelector("ul");
    list.replaceChildren();
    if (variants.length) {
      const format = new Intl.NumberFormat("fa-IR");
      dialogPriceValue.textContent = `از ${format.format(Math.min(...variants.map((item) => item.price)))} تومان`;
      for (const variant of variants) {
        const row = document.createElement("li");
        const label = document.createElement("span");
        const price = document.createElement("span");
        label.textContent = variant.label;
        price.textContent = `${format.format(variant.price)} تومان`;
        row.append(label, price);
        list.append(row);
      }
    } else {
      dialogPriceValue.textContent = [...card.querySelector(".nova-product-price").children]
        .map((part) => part.textContent.trim()).join(" ");
    }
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
