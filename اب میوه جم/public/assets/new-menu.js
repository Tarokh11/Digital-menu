const novaSearch = document.querySelector("#nova-search");
const novaForm = document.querySelector("#nova-search-form");
const novaCards = [...document.querySelectorAll("[data-nova-card]")];
const novaSections = [...document.querySelectorAll("[data-nova-section]")];
const novaLinks = [...document.querySelectorAll(".nova-tabs [data-menu-jump]")];
const novaClear = document.querySelector("#nova-clear-search");
const novaEmpty = document.querySelector("#nova-empty");
const novaStatus = document.querySelector("#nova-search-status");
const novaControls = document.querySelector("#nova-controls");
const novaHeroPicker = document.querySelector(".nova-hero-picker");
const novaHeroStage = document.querySelector(".nova-hero-stage");
const novaHeroButtons = [...novaHeroPicker.querySelectorAll("button[aria-controls]")];
const novaHeroPanels = novaHeroButtons.map((button) => document.getElementById(button.getAttribute("aria-controls")));

novaHeroPicker.hidden = false;
novaHeroButtons.forEach((button, activeIndex) => {
  button.addEventListener("click", () => {
    novaHeroButtons.forEach((option, index) => {
      const active = index === activeIndex;
      option.setAttribute("aria-pressed", String(active));
      novaHeroPanels[index].hidden = !active;
    });
    novaHeroStage.setAttribute("data-switched", "");
  });
});

const normalizeNovaText = (value) => value.normalize("NFKC").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").replace(/\s+/g, " ").trim().toLocaleLowerCase("fa");
const novaMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

const novaCatalog = document.querySelector("#menu-catalog");
const novaGridPicker = document.querySelector(".nova-grid-picker");
const novaGridButtons = [...novaGridPicker.querySelectorAll("button[data-columns]")];
const novaCompactGrid = window.matchMedia("(max-width: 700px)");
const updateNovaGridButtons = () => {
  const columns = novaCatalog.dataset.columns ?? (novaCompactGrid.matches ? "2" : "4");
  novaGridButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.columns === columns));
  });
};

novaGridButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const controlsBottom = novaControls.getBoundingClientRect().bottom;
    const visibleCard = novaCards.find((card) => {
      if (card.hidden) return false;
      const bounds = card.getBoundingClientRect();
      return bounds.bottom > controlsBottom && bounds.top < window.innerHeight;
    });
    const previousTop = visibleCard?.getBoundingClientRect().top;
    novaCatalog.dataset.columns = button.dataset.columns;
    updateNovaGridButtons();
    if (visibleCard) {
      window.scrollBy(0, visibleCard.getBoundingClientRect().top - previousTop);
    }
  });
});
novaCompactGrid.addEventListener("change", updateNovaGridButtons);
updateNovaGridButtons();
novaGridPicker.hidden = false;

const novaTopLink = document.querySelector(".nova-to-top");
const novaBrand = document.querySelector(".nova-brand");
const novaHeader = document.querySelector(".nova-header");
new IntersectionObserver(([header]) => {
  novaTopLink.hidden = header.isIntersecting;
}).observe(novaHeader);
novaTopLink.addEventListener("click", (event) => {
  event.preventDefault();
  novaBrand.focus({ preventScroll: true });
  history.replaceState(null, "", novaTopLink.hash);
  window.scrollTo({ top: 0, behavior: novaMotion() });
});

const setNovaActive = (target) => {
  novaLinks.forEach((link) => {
    if (link.getAttribute("href") === target) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
};
const filterNovaProducts = () => {
  const query = normalizeNovaText(novaSearch.value);
  let count = 0;
  novaCards.forEach((card) => {
    card.hidden = !normalizeNovaText(card.dataset.search).includes(query);
    if (!card.hidden) count += 1;
  });
  novaSections.forEach((section) => {
    section.hidden = ![...section.querySelectorAll("[data-nova-card]")].some((card) => !card.hidden);
  });
  novaClear.hidden = !query;
  novaEmpty.hidden = count !== 0;
  novaStatus.textContent = query ? `${new Intl.NumberFormat("fa-IR").format(count)} محصول پیدا شد` : "";
  if (query) setNovaActive("#menu-catalog");
};
const resetNovaSearch = () => {
  novaSearch.value = "";
  filterNovaProducts();
};
novaSearch.addEventListener("input", filterNovaProducts);
novaForm.addEventListener("submit", (event) => { event.preventDefault(); filterNovaProducts(); });
novaClear.addEventListener("click", () => { resetNovaSearch(); novaSearch.focus(); });
document.querySelector("#nova-show-all").addEventListener("click", () => { resetNovaSearch(); novaSearch.focus(); });

const updateNovaNavHeight = () => {
  document.body.style.setProperty("--nova-nav-height", `${novaControls.getBoundingClientRect().height}px`);
};
updateNovaNavHeight();
if ("ResizeObserver" in window) new ResizeObserver(updateNovaNavHeight).observe(novaControls);
else window.addEventListener("resize", updateNovaNavHeight);

document.querySelectorAll("[data-menu-jump]").forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    resetNovaSearch();
    setNovaActive(href);
    history.replaceState(null, "", href);
    target.scrollIntoView({ behavior: novaMotion(), block: "start" });
  });
});
