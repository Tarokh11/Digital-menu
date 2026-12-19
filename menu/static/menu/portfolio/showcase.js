const grid = document.querySelector(".grid");
const params = new URLSearchParams(location.search);
const number = new Intl.NumberFormat("fa-IR");

if (grid) {
  const modes = document.querySelector(".modes");
  const filters = document.querySelector(".filters");
  const cards = [...grid.children];
  const count = document.querySelector(".heading sup");

  function update() {
    const group = params.get("group") || "all";
    const mode = params.get("mode") || "both";
    grid.dataset.mode = mode;
    for (const card of cards) {
      card.hidden = group !== "all" && group !== card.dataset.kind;
      card.search = params.toString();
    }
    count.textContent = number.format(cards.filter(card => !card.hidden).length);
    for (const button of modes.children) {
      button.setAttribute("aria-pressed", button.dataset.mode === mode);
    }
    for (const button of filters.children) {
      button.setAttribute("aria-pressed", button.dataset.group === group);
    }
  }

  for (const [controls, key] of [[modes, "mode"], [filters, "group"]]) {
    controls.hidden = false;
    const buttons = [...controls.children];
    if (!buttons.some(button => button.dataset[key] === params.get(key))) params.delete(key);
    for (const button of buttons) {
      button.onclick = () => {
        params.set(key, button.dataset[key]);
        const url = new URL(location.href);
        url.search = params.toString();
        url.hash = "work";
        history.replaceState(null, "", url);
        update();
      };
    }
  }
  update();
}

const viewer = document.querySelector(".viewer");
if (viewer) {
  const dialog = document.querySelector("dialog");
  const zoom = viewer.querySelector(".zoom");
  const back = document.querySelector(".back");
  const steps = document.querySelectorAll(".step a");
  const state = new URLSearchParams();
  for (const key of ["mode", "group"]) {
    if (params.has(key)) state.set(key, params.get(key));
  }
  for (const link of [back, ...steps]) link.search = state.toString();
  zoom.hidden = false;
  viewer.querySelectorAll(".stage a").forEach((link, index) => {
    function enlarge() {
      const image = dialog.querySelector("img");
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      dialog.showModal();
    }
    link.onclick = event => {
      event.preventDefault();
      enlarge();
    };
    zoom.children[index].onclick = enlarge;
  });
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };
  document.addEventListener("keydown", event => {
    if (!steps.length || dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") steps[1].click();
    if (event.key === "ArrowRight") steps[0].click();
  });
}
