const novaSearch = document.querySelector("#nova-search");
const novaForm = document.querySelector("#nova-search-form");
const novaCards = [...document.querySelectorAll("[data-nova-card]")];
const novaSections = [...document.querySelectorAll("[data-nova-section]")];
const novaLinks = [...document.querySelectorAll(".nova-tabs [data-menu-jump]")];
const novaClear = document.querySelector("#nova-clear-search");
const novaEmpty = document.querySelector("#nova-empty");
const novaStatus = document.querySelector("#nova-search-status");
const novaControls = document.querySelector("#nova-controls");
const novaHeader = document.querySelector(".nova-header");
const novaHeroPicker = document.querySelector(".nova-hero-picker");
const novaHeroStage = document.querySelector(".nova-hero-stage");
const novaHeroButtons = [...novaHeroPicker.querySelectorAll("button[aria-controls]")];
const novaHeroPanels = novaHeroButtons.map((button) => document.getElementById(button.getAttribute("aria-controls")));

const setNovaHero = (activeIndex) => {
  novaHeroButtons.forEach((option, index) => {
    const active = index === activeIndex;
    option.setAttribute("aria-pressed", String(active));
    novaHeroPanels[index].hidden = !active;
  });
};

novaHeroButtons.forEach((button, activeIndex) => {
  button.addEventListener("click", () => {
    setNovaHero(activeIndex);
    novaHeroStage.setAttribute("data-switched", "");
  });
});

const normalizeNovaText = (value) => value.normalize("NFKC").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").replace(/\s+/g, " ").trim().toLocaleLowerCase("fa");
const novaReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const novaMotion = () => novaReducedMotion.matches ? "auto" : "smooth";

const novaCatalog = document.querySelector("#menu-catalog");
const novaGridPicker = document.querySelector(".nova-grid-picker");
const novaGridButtons = [...(novaGridPicker?.querySelectorAll("button[data-columns]") ?? [])];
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
const updateNovaControlsPosition = () => {
  const headerHeight = novaHeader.getBoundingClientRect().height;
  novaHeader.toggleAttribute("data-past-hero", novaHeroStage.getBoundingClientRect().bottom <= headerHeight);
  novaControls.toggleAttribute("data-stuck", !novaCompactGrid.matches && novaControls.getBoundingClientRect().top <= headerHeight);
};

const updateNovaResponsiveControls = () => {
  if (novaCompactGrid.matches) novaControls.before(novaForm);
  else if (novaForm.parentElement !== novaControls) novaControls.prepend(novaForm);
  updateNovaGridButtons();
  updateNovaControlsPosition();
};
if (novaGridPicker) novaGridPicker.hidden = false;
novaCompactGrid.addEventListener("change", updateNovaResponsiveControls);
updateNovaResponsiveControls();

const novaThemeToggle = document.querySelector("#nova-theme-toggle");
const novaThemePanel = document.querySelector("#nova-theme-panel");
const novaThemeOptions = [...novaThemePanel.querySelectorAll("[data-nova-theme]")];
const novaThemeColor = document.querySelector('meta[name="theme-color"]');
const novaThemeStorageKey = "jam-menu-theme";

const setNovaTheme = (theme) => {
  document.body.dataset.theme = theme;
  novaThemeOptions.forEach((option) => {
    option.setAttribute("aria-pressed", String(option.dataset.novaTheme === theme));
  });
  novaThemeColor.content = getComputedStyle(document.body).getPropertyValue("--nova-paper").trim();
};

const setNovaThemePanelOpen = (open) => {
  novaThemeToggle.setAttribute("aria-expanded", String(open));
  novaThemePanel.hidden = !open;
};

try {
  const savedTheme = localStorage.getItem(novaThemeStorageKey);
  if (novaThemeOptions.some((option) => option.dataset.novaTheme === savedTheme)) setNovaTheme(savedTheme);
} catch {
  // The default palette also works when browser storage is unavailable.
}

novaThemeToggle.hidden = false;
novaThemeToggle.addEventListener("click", () => setNovaThemePanelOpen(novaThemePanel.hidden));
novaThemeOptions.forEach((option) => {
  option.addEventListener("click", () => {
    const theme = option.dataset.novaTheme;
    setNovaTheme(theme);
    setNovaThemePanelOpen(false);
    novaThemeToggle.focus();
    try {
      localStorage.setItem(novaThemeStorageKey, theme);
    } catch {
      // The selected palette remains active for this visit.
    }
  });
});
if (novaThemePanel.contains(novaHeroPicker)) {
  const heroStorageKey = "jam-menu-category-hero";
  try {
    const selectedHero = localStorage.getItem(heroStorageKey);
    const savedIndex = novaHeroPanels.findIndex((panel) => panel.id === selectedHero);
    if (savedIndex >= 0) setNovaHero(savedIndex);
  } catch {
    // The initial hero stays available when browser storage is disabled.
  }

  novaHeroButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      setNovaThemePanelOpen(false);
      novaThemeToggle.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: novaMotion() });
      try {
        localStorage.setItem(heroStorageKey, novaHeroPanels[index].id);
      } catch {
        // The selected hero remains active for this visit.
      }
    });
  });
}
const dismissNovaThemePanel = ({ target }) => {
  if (!novaThemePanel.hidden && !novaThemeToggle.contains(target) && !novaThemePanel.contains(target)) {
    setNovaThemePanelOpen(false);
  }
};
document.addEventListener("click", dismissNovaThemePanel);
document.addEventListener("focusin", dismissNovaThemePanel);
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || novaThemePanel.hidden) return;
  setNovaThemePanelOpen(false);
  novaThemeToggle.focus();
});

if ("IntersectionObserver" in window) {
  let readyToReveal = false;
  const productObserver = new IntersectionObserver((entries) => {
    const canAnimate = readyToReveal && !novaReducedMotion.matches && !novaSearch.value.trim();
    const controlsBottom = novaControls.getBoundingClientRect().bottom;
    let revealed = 0;
    entries.forEach((entry) => {
      if (!entry.isIntersecting || !entry.intersectionRect.height) return;
      const card = entry.target;
      productObserver.unobserve(card);
      if (!canAnimate || entry.intersectionRect.bottom <= controlsBottom) return;

      card.style.setProperty("--nova-reveal-delay", `${Math.min(revealed, 3) * 20}ms`);
      card.setAttribute("data-revealing", "");
      revealed += 1;
    });
    readyToReveal = true;
  }, { threshold: [0, 0.01] });
  novaCards.forEach((card) => productObserver.observe(card));

  const clearProductReveal = ({ animationName, target }) => {
    if (animationName !== "nova-product-enter") return;
    target.removeAttribute("data-revealing");
    target.style.removeProperty("--nova-reveal-delay");
  };
  novaCatalog.addEventListener("animationend", clearProductReveal);
  novaCatalog.addEventListener("animationcancel", clearProductReveal);
}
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
  const headerHeight = novaHeader.getBoundingClientRect().height;
  const controlsHeight = novaControls.getBoundingClientRect().height;
  document.body.style.setProperty("--nova-nav-height", `${headerHeight + controlsHeight}px`);
};
updateNovaNavHeight();
window.addEventListener("scroll", updateNovaControlsPosition, { passive: true });
window.addEventListener("resize", updateNovaControlsPosition);
if ("ResizeObserver" in window) {
  const novaNavObserver = new ResizeObserver(updateNovaNavHeight);
  novaNavObserver.observe(novaHeader);
  novaNavObserver.observe(novaControls);
} else window.addEventListener("resize", updateNovaNavHeight);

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

const openedDescriptions = () => document.querySelectorAll(".jam-grid-description[open]");

function positionDescription(details) {
  const bubble = details.querySelector('.nova-product-description');
  details.style.removeProperty('--jam-description-shift');
  details.removeAttribute('data-bubble-above');
  const bounds = bubble.getBoundingClientRect();
  const gutter = 12;
  const catalog = details.closest('.nova-catalog').getBoundingClientRect();
  const shift = Math.max(0, catalog.left + 2 - bounds.left) - Math.max(0, bounds.right - catalog.right + 2);
  if (shift) details.style.setProperty('--jam-description-shift', `${shift}px`);
  if (bounds.bottom > innerHeight - gutter && details.getBoundingClientRect().top > bounds.height + gutter) {
    details.setAttribute('data-bubble-above', '');
  }
}

document.addEventListener('toggle', event => {
  const details = event.target;
  if (!details.matches('.jam-grid-description[open]')) return;

  for (const other of openedDescriptions()) {
    if (other !== details) other.open = false;
  }
  positionDescription(details);
}, true);

document.addEventListener('click', event => {
  for (const details of openedDescriptions()) {
    if (!details.contains(event.target)) details.open = false;
  }
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const details of openedDescriptions()) {
    details.open = false;
    details.querySelector('summary').focus({preventScroll: true});
  }
});

window.addEventListener('resize', () => {
  for (const details of openedDescriptions()) positionDescription(details);
});
