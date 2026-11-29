const settings = document.querySelector("#display-settings");
const workspace = document.querySelector(".display-workspace");
const menu = document.querySelector("#display-menu");
const status = document.querySelector("#display-status");
const share = document.querySelector("#display-share");
const savedLink = document.querySelector("#display-saved-link");
const shareInput = document.querySelector("#display-url");
const dialog = document.querySelector("#display-dialog");
const dialogProduct = document.querySelector("#dialog-product");
const menuSource = new URL("../", location.href);
const storageKey = "jam-menu-display";
const defaults = {
  layout: "grid", columns: "2", description: "hidden", action: "modal",
  images: "1", prices: "1", density: "regular", style: "visual",
};
const allowed = {
  layout: ["list", "scroll", "grid", "accordion", "tabs"],
  columns: ["1", "2", "3"],
  description: ["hidden", "always", "click", "detail"],
  action: ["modal", "page", "inline", "none"],
  images: ["0", "1"],
  prices: ["0", "1"],
  density: ["compact", "regular", "roomy"],
  style: ["simple", "visual"],
};
const params = new URLSearchParams(location.search);
const customerView = params.get("view") === "menu";
const productId = params.get("item");
const numberFormat = new Intl.NumberFormat("fa-IR");
let groups = [];
let activeGroup = 0;
let saved = null;

function cleanOptions(options) {
  return Object.fromEntries(Object.entries(defaults).map(([key, value]) => [
    key, allowed[key].includes(options?.[key]) ? options[key] : value,
  ]));
}

try {
  const stored = localStorage.getItem(storageKey);
  if (stored) saved = cleanOptions(JSON.parse(stored));
} catch {
  // Links carry their own settings when browser storage is unavailable.
}

const hasOptions = Object.keys(defaults).some((key) => params.has(key));
let options = hasOptions || customerView || productId
  ? cleanOptions(Object.fromEntries(params))
  : { ...(saved ?? defaults) };

function displayURL(config, item = null) {
  const url = new URL("./", location.href);
  url.search = new URLSearchParams(config);
  if (customerView || item === null) url.searchParams.set("view", "menu");
  if (item !== null) {
    url.searchParams.set("item", item);
    url.searchParams.set("category", String(activeGroup));
  }
  return url;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function readOptions() {
  const values = Object.fromEntries(new FormData(settings));
  for (const key of ["images", "prices"]) values[key] ??= "0";
  return cleanOptions(values);
}

function fillSettings() {
  for (const [key, value] of Object.entries(options)) {
    const control = settings.elements.namedItem(key);
    if (control.type === "checkbox") {
      control.value = "1";
      control.checked = value === "1";
    } else {
      control.value = value;
    }
  }
}

function showSavedLink(config) {
  const url = displayURL(config);
  savedLink.href = url;
  shareInput.value = url.href;
  share.hidden = false;
}

settings.addEventListener("change", () => {
  options = readOptions();
  status.textContent = "تغییرات جدید هنوز ذخیره نشده‌اند.";
  renderMenu();
});

settings.addEventListener("submit", (event) => {
  event.preventDefault();
  showSavedLink(options);
  try {
    localStorage.setItem(storageKey, JSON.stringify(options));
    status.textContent = "تنظیمات در این مرورگر ذخیره شد.";
  } catch {
    status.textContent = "ذخیره در مرورگر ممکن نیست. لینک منو آمادهٔ اشتراک‌گذاری است.";
  }
});

document.querySelector("#display-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(shareInput.value);
    status.textContent = "لینک کپی شد.";
  } catch {
    shareInput.focus();
    shareInput.select();
    status.textContent = "لینک را از کادر انتخاب‌شده کپی کنید.";
  }
});

function productImage(product) {
  const image = element("img");
  image.src = product.image;
  image.alt = "";
  image.loading = "lazy";
  image.decoding = "async";
  return image;
}

function detailContent(product, surface) {
  const content = element("div", surface === "inline" ? "display-expanded" : "display-detail");
  if (surface !== "inline") {
    if (options.images === "1" && product.image) content.append(productImage(product));
    if (surface === "modal") {
      const title = element("h2", "", product.name);
      title.id = "dialog-title";
      content.append(title);
    }
    if (options.prices === "1") content.append(element("p", "display-price", product.price));
  }
  if (options.description === "click" || (options.description === "always" && surface !== "inline") ||
      (options.description === "detail" && surface === "page")) {
    content.append(element("p", "", product.description));
  }
  if (options.description === "detail" && surface !== "page") {
    const link = element("a", "", "دیدن توضیحات در صفحهٔ محصول");
    link.href = displayURL(options, product.id);
    content.append(link);
  } else if (surface === "inline" && !content.childElementCount) {
    content.append(element("p", "", "دسته‌بندی: " + product.category));
  }
  return content;
}

function productCard(product) {
  const card = element("article", "display-card");
  const tag = { page: "a", none: "div" }[options.action] ?? "button";
  const summary = element(tag, "display-product-summary");
  if (tag === "button") summary.type = "button";
  if (options.action === "page") summary.href = displayURL(options, product.id);
  if (options.images === "1" && product.image) summary.append(productImage(product));

  const copy = element("span");
  copy.append(element("span", "display-product-name", product.name));
  if (options.prices === "1") copy.append(element("span", "display-price", product.price));
  summary.append(copy);
  card.append(summary);

  if (options.description === "always") {
    card.append(element("p", "display-description", product.description));
  }
  if (options.action === "modal") {
    summary.setAttribute("aria-haspopup", "dialog");
    summary.addEventListener("click", () => {
      dialogProduct.replaceChildren(detailContent(product, "modal"));
      dialog.showModal();
    });
  }
  if (options.action === "inline" || (options.action === "none" && options.description === "click")) {
    const inlineAction = options.action === "inline";
    const panel = inlineAction ? detailContent(product, "inline")
      : element("p", "display-description", product.description);
    const trigger = inlineAction ? summary : element("button", "display-description-toggle", "نمایش توضیحات");
    trigger.type = "button";
    trigger.setAttribute("aria-expanded", "false");
    panel.hidden = true;
    trigger.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      trigger.setAttribute("aria-expanded", String(!panel.hidden));
      if (!inlineAction) trigger.textContent = panel.hidden ? "نمایش توضیحات" : "بستن توضیحات";
    });
    if (!inlineAction) {
      trigger.setAttribute("aria-label", "توضیحات " + product.name);
      card.append(trigger);
    }
    card.append(panel);
  }
  return card;
}

function groupSection(group, index) {
  const accordion = options.layout === "accordion";
  const tabs = options.layout === "tabs";
  const section = element(accordion ? "details" : "section", "display-section");
  const products = element("div", "display-products");
  if (accordion) {
    section.open = index === 0;
    section.append(element("summary", "", group.name));
  } else if (!tabs) {
    section.append(element("h3", "", group.name));
  }
  if (options.layout === "scroll") {
    products.tabIndex = 0;
    products.setAttribute("role", "region");
    products.setAttribute("aria-label", group.name);
  }
  products.append(...group.products.map(productCard));
  section.append(products);
  return section;
}

function renderTabs() {
  const tabList = element("div", "display-tabs");
  tabList.setAttribute("role", "tablist");
  tabList.setAttribute("aria-label", "دسته‌بندی‌های منو");
  const panel = element("div");
  panel.id = "display-tab-panel";
  panel.tabIndex = 0;
  panel.setAttribute("role", "tabpanel");
  const tabs = groups.map((group, index) => {
    const tab = element("button", "", group.name);
    tab.id = "display-tab-" + index;
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    tab.addEventListener("click", () => selectTab(index));
    return tab;
  });

  function selectTab(index, focus = false) {
    activeGroup = index;
    tabs.forEach((tab, tabIndex) => {
      tab.tabIndex = tabIndex === index ? 0 : -1;
      tab.setAttribute("aria-selected", String(tabIndex === index));
    });
    panel.setAttribute("aria-labelledby", tabs[index].id);
    panel.replaceChildren(groupSection(groups[index], index));
    if (focus) tabs[index].focus();
  }

  tabList.addEventListener("keydown", (event) => {
    const destinations = {
      ArrowLeft: (activeGroup + 1) % tabs.length,
      ArrowRight: (activeGroup + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    selectTab(destinations[event.key], true);
  });
  tabList.append(...tabs);
  selectTab(activeGroup);
  menu.append(tabList, panel);
}

function renderMenu() {
  if (!groups.length) return;
  menu.replaceChildren();
  for (const key of ["layout", "columns", "density", "style"]) menu.dataset[key] = options[key];

  if (productId) {
    const product = groups.flatMap((group) => group.products).find((entry) => entry.id === productId);
    const back = element("a", "display-detail-back", customerView ? "بازگشت به منو" : "بازگشت به پیش‌نمایش");
    const backURL = displayURL(options);
    if (!customerView) backURL.searchParams.delete("view");
    backURL.searchParams.set("category", String(activeGroup));
    back.href = backURL;
    const title = document.querySelector("#display-title");
    title.textContent = product?.name ?? "محصول پیدا نشد";
    document.title = title.textContent + " | آب میوه جم";
    menu.append(back);
    if (product) menu.append(detailContent(product, "page"));
    return;
  }
  if (options.layout === "tabs") {
    renderTabs();
  } else {
    menu.append(...groups.map(groupSection));
  }
}

async function loadMenu() {
  menu.setAttribute("aria-busy", "true");
  menu.replaceChildren(element("p", "", "در حال دریافت منوی جم…"));
  try {
    const response = await fetch(menuSource);
    if (!response.ok) throw new Error("Unable to load the Jam menu");
    // Read the existing static catalog without executing or inserting its markup.
    const catalog = document.createElement("template");
    catalog.innerHTML = await response.text();
    groups = [...catalog.content.querySelectorAll("[data-nova-section]")].map((section) => {
      const name = section.querySelector("h2").textContent.trim();
      const products = [...section.querySelectorAll("[data-nova-card]")].map((card) => {
        const productName = card.querySelector("h3").textContent.trim();
        const imagePath = card.querySelector("img")?.getAttribute("src");
        const priceParts = card.querySelector(".nova-product-price").children;
        return {
          id: section.id + "/" + productName,
          name: productName,
          category: name,
          price: [...priceParts].map((part) => part.textContent.trim()).join(" "),
          image: imagePath && new URL(imagePath, menuSource).href,
          description: card.querySelector(".nova-product-description")?.textContent.trim() ||
            "دسته‌بندی: " + name,
        };
      });
      return { name, products };
    });
    if (!groups.length) throw new Error("Jam menu catalog is empty");
    const requestedGroup = Number(params.get("category"));
    if (groups[requestedGroup]) activeGroup = requestedGroup;
    document.querySelector("#preview-count").textContent =
      numberFormat.format(groups.reduce((count, group) => count + group.products.length, 0)) + " محصول";
    renderMenu();
  } catch {
    const retry = element("button", "display-retry", "تلاش دوباره");
    retry.type = "button";
    retry.addEventListener("click", loadMenu);
    menu.replaceChildren(element("p", "", "بارگیری منوی جم ممکن نشد."), retry);
  } finally {
    menu.setAttribute("aria-busy", "false");
  }
}

if (productId || customerView) {
  workspace.dataset.view = productId ? "item" : "menu";
  document.querySelector("#display-title").textContent = "منوی آب میوه جم";
  document.querySelector("#display-intro").hidden = true;
  document.querySelector("#preview-title").textContent = "محصولات";
  document.title = "منوی آب میوه جم";
} else {
  fillSettings();
  settings.hidden = false;
  if (saved) showSavedLink(saved);
}

loadMenu();
