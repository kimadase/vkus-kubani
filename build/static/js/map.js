const CATEGORY_COLORS = {
  wine: "#7A1C2C",
  sea: "#1E5F74",
  tradition: "#C0731C",
  tea: "#2E6F40",
  restaurants: "#8C3B2B"
};

let yandexMap = null;
let currentCategory = "all";

function normalizeCategory(value) {
  return String(value || "all").trim().toLowerCase();
}

function filterCards(category = "all") {
  const targetCategory = normalizeCategory(category);
  const cards = document.querySelectorAll("#spots-grid .spot-card");

  cards.forEach((card) => {
    const cardCategory = normalizeCategory(card.dataset.category);
    const matches = targetCategory === "all" || cardCategory === targetCategory;
    card.style.display = matches ? "flex" : "none";
  });
}

function renderMapMarkers(category = "all") {
  if (!yandexMap || typeof SPOTS_DATA === "undefined") return;

  const targetCategory = normalizeCategory(category);

  yandexMap.geoObjects.removeAll();

  const filtered = targetCategory === "all"
    ? SPOTS_DATA
    : SPOTS_DATA.filter((spot) => normalizeCategory(spot.category) === targetCategory);

  console.log("[Map] Фильтр:", targetCategory, "| Найдено спотов:", filtered.length);

  filtered.forEach((spot) => {
    const spotCat = normalizeCategory(spot.category);
    const placemark = new ymaps.Placemark(
      spot.coords,
      {
        hintContent: `<strong>${spot.title}</strong><br>${spot.location} · <em>Нажмите, чтобы открыть</em>`
      },
      {
        preset: "islands#circleDotIcon",
        iconColor: CATEGORY_COLORS[spotCat] || "#7A1C2C"
      }
    );

    placemark.events.add("click", () => {
      window.location.href = spot.url;
    });

    yandexMap.geoObjects.add(placemark);
  });
}

function initYandexMap() {
  const fallbackEl = document.getElementById("map-fallback");

  if (typeof ymaps === "undefined") {
    if (fallbackEl) fallbackEl.hidden = false;
    return;
  }

  ymaps.ready(() => {
    yandexMap = new ymaps.Map("kuban-map", {
      center: [44.75, 38.45],
      zoom: 7,
      controls: ["zoomControl", "fullscreenControl"]
    });

    renderMapMarkers(currentCategory);
  });
}

function initFilters() {
  const filtersContainer = document.querySelector(".map-filters");
  const buttons = document.querySelectorAll(".filter-btn");

  if (!filtersContainer || !buttons.length) return;

  filtersContainer.addEventListener("click", (event) => {
    const btn = event.target.closest(".filter-btn");
    if (!btn) return;

    buttons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    currentCategory = normalizeCategory(btn.dataset.category);
    filterCards(currentCategory);
    renderMapMarkers(currentCategory);
  });
}

function initAccordion() {
  const triggers = document.querySelectorAll(".accordion-trigger");

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const isExpanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId
        ? document.getElementById(panelId)
        : trigger.nextElementSibling;

      trigger.setAttribute("aria-expanded", String(!isExpanded));
      if (panel) {
        panel.hidden = isExpanded;
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initFilters();
  initYandexMap();
  initAccordion();
});