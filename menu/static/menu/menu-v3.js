const search = document.querySelector(".finder input");
const tabs = document.querySelector(".tabs");
const collections = [...document.querySelectorAll(".collection")];
const empty = document.querySelector(".empty");
const basket = document.querySelector(".basket");
const summary = document.querySelector(".summary");
const dialog = document.querySelector("dialog");
const quantities = new Map();
const number = new Intl.NumberFormat("fa-IR");
const money = value => number.format(value) + " هزار تومان";
const normalize = text => text.replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\s\u200c،]/g, "");

function select(section, option) {
  const product = option.dataset;
  section.querySelector(".flavors [aria-pressed=true]").setAttribute("aria-pressed", false);
  option.setAttribute("aria-pressed", true);
  section.querySelector("h3").textContent = product.name;
  const badge = section.querySelector(".title-row span");
  badge.hidden = !product.badge;
  badge.textContent = product.badge;
  section.querySelector(".details p").textContent = product.description;
  section.querySelector(".cost strong").textContent = product.price;
  const image = option.querySelector("img").cloneNode();
  image.loading = "eager";
  section.querySelector(".drink").replaceChildren(image);
}

function filterMenu() {
  const category = tabs.querySelector("[aria-pressed=true]").dataset.group;
  const query = normalize(search.value);
  for (const section of collections) {
    const choices = [...section.querySelectorAll(".flavors button")];
    const visible = choices.filter(option => {
      const { name, description, badge } = option.dataset;
      option.hidden = !normalize([name, description, badge, section.dataset.name].join(" ")).includes(query);
      return !option.hidden;
    });
    section.hidden = !visible.length || Boolean(category && category !== section.dataset.name);
    if (section.hidden) continue;
    section.querySelector("header small").textContent = number.format(visible.length) + " طعم";
    section.querySelector(".arrows").hidden = visible.length < 2;
    if (!visible.some(option => option.matches("[aria-pressed=true]"))) select(section, visible[0]);
  }
  empty.hidden = collections.some(section => !section.hidden);
}

for (const tab of tabs.children) {
  tab.addEventListener("click", () => {
    const pinned = tabs.getBoundingClientRect().top <= 1;
    tabs.querySelector("[aria-pressed=true]").setAttribute("aria-pressed", false);
    tab.setAttribute("aria-pressed", true);
    filterMenu();
    tab.scrollIntoView({block: "nearest", inline: "center"});
    if (pinned) (collections.find(section => !section.hidden) || empty).scrollIntoView();
  });
}
search.addEventListener("input", filterMenu);
search.form.addEventListener("submit", event => {
  event.preventDefault();
  search.blur();
  document.querySelector(".finder").scrollIntoView();
});
empty.querySelector("button").onclick = () => {
  search.value = "";
  tabs.firstElementChild.click();
};

for (const section of collections) {
  const current = () => section.querySelector(".flavors [aria-pressed=true]");
  function move(step) {
    const choices = [...section.querySelectorAll(".flavors button:not([hidden])")];
    const index = (choices.indexOf(current()) + step + choices.length) % choices.length;
    select(section, choices[index]);
  }
  for (const option of section.querySelectorAll(".flavors button")) {
    option.onclick = () => select(section, option);
  }
  for (const arrow of section.querySelectorAll("[data-step]")) {
    arrow.onclick = () => move(Number(arrow.dataset.step));
  }
  const panel = section.querySelector("article");
  let start;
  panel.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  panel.addEventListener("touchend", event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(42, Math.abs(end.clientY - start.clientY))) move(Math.sign(dx));
  });
  section.querySelector(".add").onclick = () => adjust(current(), 1);
}

function adjust(option, delta) {
  const quantity = (quantities.get(option) || 0) + delta;
  if (quantity) quantities.set(option, quantity);
  else quantities.delete(option);
  renderBasket();
}

function renderBasket() {
  const lines = dialog.querySelector(".lines");
  const previous = document.activeElement;
  const focusIndex = [...lines.querySelectorAll("button")].indexOf(previous);
  lines.replaceChildren();
  let total = 0;
  let count = 0;
  for (const [option, quantity] of quantities) {
    const {name, price} = option.dataset;
    const unit = Number(price.replace(/[۰-۹]/g, digit => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
    total += unit * quantity;
    count += quantity;
    const row = document.createElement("div");
    row.className = "line";
    const label = document.createElement("span");
    label.textContent = name;
    const subtotal = document.createElement("small");
    subtotal.textContent = money(unit * quantity);
    label.append(subtotal);
    row.append(label);
    for (const step of [1, -1]) {
      const button = document.createElement("button");
      button.textContent = step === 1 ? "+" : "−";
      button.setAttribute("aria-label", (step === 1 ? "افزایش " : "کاهش ") + name);
      button.onclick = () => adjust(option, step);
      row.append(button);
      if (step === 1) row.append(number.format(quantity));
    }
    lines.append(row);
  }
  if (focusIndex >= 0) {
    const buttons = lines.querySelectorAll("button");
    (buttons[Math.min(focusIndex, buttons.length - 1)] || dialog.querySelector("header button")).focus();
  }
  basket.querySelector("span").hidden = !count;
  basket.querySelector("span").textContent = number.format(count);
  summary.hidden = !count;
  summary.textContent = `مشاهده سبد (${number.format(count)}) · ${money(total)}`;
  dialog.querySelector(".total").textContent = count ? "جمع کل " + money(total) : "سبد شما خالی است.";
  dialog.querySelector(".hint").hidden = !count;
}

basket.onclick = summary.onclick = () => dialog.showModal();
const back = document.querySelector(".return");
function updateBackLink() {
  back.hidden = window.scrollY < window.innerHeight;
}
window.addEventListener("scroll", updateBackLink, {passive: true});
updateBackLink();
dialog.querySelector("header button").onclick = () => dialog.close();
filterMenu();
renderBasket();
