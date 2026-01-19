const LOCATIONS = [
  {
    order: 0,
    slug: "nashville",
    name: "Party Fowl Nashville",
    city: "Nashville, TN",
    neighborhood: "Downtown",
    address: "501 Demonbreun St",
    zip: "37203",
    phone: "(615) 555-0112",
    hours: { monThu: "11am – 11pm", friSat: "11am – 1:30am", sun: "11am – 10pm" },
    tags: ["Late Night", "Pickup", "Private Events"],
    coords: { x: 24, y: 48 },
    lat: 36.1598,
    lng: -86.7784,
    distance: 6,
    detailUrl: "./location-details.html?loc=nashville",
    doordashUrl: "https://www.doordash.com/store/party-fowl-nashville",
    orderUrl: "./ordersnow.html"
  },
  {
    order: 1,
    slug: "atlanta",
    name: "Party Fowl Atlanta",
    city: "Atlanta, GA",
    neighborhood: "Midtown",
    address: "1421 Peachtree St",
    zip: "30309",
    phone: "(404) 555-0194",
    hours: { monThu: "12pm – 12am", friSat: "12pm – 1:30am", sun: "12pm – 10pm" },
    tags: ["Pickup", "Private Events", "Sunday Brunch"],
    coords: { x: 56, y: 36 },
    lat: 33.7868,
    lng: -84.3847,
    distance: 12,
    detailUrl: "./location-details.html?loc=atlanta",
    doordashUrl: "https://www.doordash.com/store/party-fowl-atlanta",
    orderUrl: "./ordersnow.html"
  },
  {
    order: 2,
    slug: "austin",
    name: "Party Fowl Austin",
    city: "Austin, TX",
    neighborhood: "2nd Street District",
    address: "207 W 5th St",
    zip: "78701",
    phone: "(512) 555-0163",
    hours: { monThu: "11am – Midnight", friSat: "11am – 1am", sun: "11am – 10pm" },
    tags: ["Late Night", "Pickup", "Sunday Brunch"],
    coords: { x: 64, y: 58 },
    lat: 30.2694,
    lng: -97.7431,
    distance: 18,
    detailUrl: "./location-details.html?loc=austin",
    doordashUrl: "https://www.doordash.com/store/party-fowl-austin",
    orderUrl: "./ordersnow.html"
  },
  {
    order: 3,
    slug: "chicago",
    name: "Party Fowl Chicago",
    city: "Chicago, IL",
    neighborhood: "River North",
    address: "85 W Hubbard St",
    zip: "60654",
    phone: "(312) 555-0137",
    hours: { monThu: "11am – 11pm", friSat: "11am – Midnight", sun: "11am – 10pm" },
    tags: ["Late Night", "Private Events"],
    coords: { x: 42, y: 22 },
    lat: 41.8898,
    lng: -87.6368,
    distance: 24,
    detailUrl: "./location-details.html?loc=chicago",
    doordashUrl: "https://www.doordash.com/store/party-fowl-chicago",
    orderUrl: "./ordersnow.html"
  },
  {
    order: 4,
    slug: "dallas",
    name: "Party Fowl Dallas",
    city: "Dallas, TX",
    neighborhood: "West End",
    address: "300 W 7th St",
    zip: "75208",
    phone: "(214) 555-0150",
    hours: { monThu: "11am – Midnight", friSat: "11am – 1am", sun: "11am – 10pm" },
    tags: ["Pickup", "Sunday Brunch"],
    coords: { x: 72, y: 70 },
    lat: 32.7781,
    lng: -96.7991,
    distance: 20,
    detailUrl: "./location-details.html?loc=dallas",
    doordashUrl: "https://www.doordash.com/store/party-fowl-dallas",
    orderUrl: "./ordersnow.html"
  },
  {
    order: 5,
    slug: "los-angeles",
    name: "Party Fowl Los Angeles",
    city: "Los Angeles, CA",
    neighborhood: "Hollywood",
    address: "626 Santa Monica Blvd",
    zip: "90038",
    phone: "(323) 555-0181",
    hours: { monThu: "11am – Midnight", friSat: "11am – 1:30am", sun: "11am – 10pm" },
    tags: ["Late Night", "Private Events", "Pickup"],
    coords: { x: 20, y: 72 },
    lat: 34.1016,
    lng: -118.3333,
    distance: 30,
    detailUrl: "./location-details.html?loc=los-angeles",
    doordashUrl: "https://www.doordash.com/store/party-fowl-los-angeles",
    orderUrl: "./ordersnow.html"
  },
  {
    order: 6,
    slug: "denver",
    name: "Party Fowl Denver",
    city: "Denver, CO",
    neighborhood: "Santa Fe",
    address: "1550 Wewatta St",
    zip: "80202",
    phone: "(720) 555-0145",
    hours: { monThu: "11am – 11pm", friSat: "11am – Midnight", sun: "11am – 10pm" },
    tags: ["Pickup", "Private Events"],
    coords: { x: 32, y: 58 },
    lat: 39.7580,
    lng: -105.0075,
    distance: 36,
    detailUrl: "./location-details.html?loc=denver",
    doordashUrl: "https://www.doordash.com/store/party-fowl-denver",
    orderUrl: "./ordersnow.html"
  }
];

document.addEventListener("DOMContentLoaded", () => {
  const locationLookup = new Map(LOCATIONS.map((loc) => [loc.slug, loc]));
  const searchInput = document.getElementById("locationSearch");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter-tag]"));
  const locationGrid = document.getElementById("locationGrid");
  const mapPins = document.getElementById("mapPins");
  const mapCanvas = document.getElementById("mapCanvas");
  const mapTooltip = document.getElementById("mapTooltip");
  const geoNotice = document.getElementById("geoNotice");
  const searchFeedback = document.getElementById("searchFeedback");
  const resultLabel = document.getElementById("resultLabel");
  const visibleCount = document.getElementById("visibleCount");
  const emptyStatePanel = document.getElementById("emptyStatePanel");
  const clearFiltersBtn = document.getElementById("clearFilters");
  const useLocationBtn = document.getElementById("useMyLocation");

  let activeFilters = new Set();
  let sortByDistance = false;
  let selectedSlug = null;
  let toastTimer = null;
  const cardRegistry = new Map();
  const mapPinRegistry = new Map();

  const cleanQuery = (value) => (value || "").trim().toLowerCase();
  const filterSuffix = () => (activeFilters.size ? ` • ${Array.from(activeFilters).join(" • ")}` : "");

  const getFilteredItems = () => {
    const query = cleanQuery(searchInput.value);
    return LOCATIONS.filter((loc) => {
      const haystack = `${loc.name} ${loc.city} ${loc.neighborhood} ${loc.address} ${loc.zip}`.toLowerCase();
      const matchesQuery = !query || haystack.includes(query);
      const matchesFilters =
        !activeFilters.size ||
        Array.from(activeFilters).every((tag) => loc.tags.includes(tag));
      return matchesQuery && matchesFilters;
    });
  };

  const getSortedItems = (items) => {
    const sorted = [...items];
    if (sortByDistance) {
      sorted.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    } else {
      sorted.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
    return sorted;
  };

  const updateIndicators = (items) => {
    const total = items.length;
    resultLabel.textContent = `Showing ${total} location${total === 1 ? "" : "s"}`;
    visibleCount.textContent = `${total}`;
    emptyStatePanel.hidden = total > 0;
    if (total === 0) {
      mapTooltip.hidden = true;
    }
  };

  const updateFeedback = (items) => {
    const query = cleanQuery(searchInput.value);
    const suffix = filterSuffix();
    if (query) {
      searchFeedback.textContent = `Results for “${query}”${suffix}: ${items.length} location${
        items.length === 1 ? "" : "s"
      }`;
    } else if (activeFilters.size) {
      searchFeedback.textContent = `Filters engaged${suffix}: ${items.length} location${
        items.length === 1 ? "" : "s"
      }`;
    } else {
      searchFeedback.textContent = `Filters reset—${items.length} location${
        items.length === 1 ? "" : "s"
      } in view.`;
    }
  };

  const highlightCard = (slug) => {
    cardRegistry.forEach((card, key) => {
      card.classList.toggle("is-highlighted", key === slug);
    });
  };

  const highlightPin = (slug) => {
    mapPinRegistry.forEach((pin, key) => {
      pin.classList.toggle("is-selected", key === slug);
    });
  };

  const hideTooltip = () => {
    mapTooltip.classList.remove("is-visible");
    mapTooltip.hidden = true;
    mapTooltip.style.left = "";
    mapTooltip.style.top = "";
    highlightCard(null);
    highlightPin(null);
    selectedSlug = null;
  };

  const showTooltip = (loc, pin) => {
    mapTooltip.innerHTML = `
      <p class="map-tooltip__title">${loc.name}</p>
      <div class="map-tooltip__hours">
        <span>Mon–Thu ${loc.hours.monThu}</span>
        <span>Fri–Sat ${loc.hours.friSat}</span>
        <span>Sun ${loc.hours.sun}</span>
      </div>
      <div class="map-tooltip__actions">
        <a class="map-tooltip__link" href="${loc.detailUrl}">Details</a>
        <a class="map-tooltip__link" href="${loc.orderUrl}">Order</a>
        <a class="map-tooltip__link map-tooltip__link--ghost" href="${loc.doordashUrl}" target="_blank" rel="noreferrer">DoorDash</a>
      </div>
    `;
    mapTooltip.hidden = false;
    mapTooltip.classList.add("is-visible");
    const tooltipRect = mapTooltip.getBoundingClientRect();
    const canvasRect = mapCanvas.getBoundingClientRect();
    const left = Math.min(
      canvasRect.width - tooltipRect.width - 12,
      Math.max(12, pin.offsetLeft)
    );
    const top = pin.offsetTop - tooltipRect.height - 14;
    mapTooltip.style.left = `${left}px`;
    if (top < 12) {
      mapTooltip.style.top = `${pin.offsetTop + pin.offsetHeight + 12}px`;
    } else {
      mapTooltip.style.top = `${top}px`;
    }
    selectedSlug = loc.slug;
    highlightPin(loc.slug);
    highlightCard(loc.slug);
    mapTooltip.focus();
  };

  const renderMapPins = (items) => {
    mapPins.innerHTML = "";
    mapPinRegistry.clear();
    if (!items.length) {
      return;
    }
    items.forEach((loc) => {
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "map-pin";
      pin.style.left = `${loc.coords.x}%`;
      pin.style.top = `${loc.coords.y}%`;
      pin.setAttribute("aria-label", `${loc.name} — ${loc.city}. View details.`);
      pin.dataset.slug = loc.slug;
      pin.addEventListener("click", () => showTooltip(loc, pin));
      pin.addEventListener("focus", () => showTooltip(loc, pin));
      pin.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          showTooltip(loc, pin);
        }
      });
      mapPins.appendChild(pin);
      mapPinRegistry.set(loc.slug, pin);
    });
  };

  const maybeScrollMap = () => {
    if (window.innerWidth < 960) {
      mapCanvas.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleCardSelect = (slug) => {
    const loc = locationLookup.get(slug);
    if (!loc) return;
    const pin = mapPinRegistry.get(slug);
    if (pin) {
      showTooltip(loc, pin);
    }
    highlightCard(slug);
    highlightPin(slug);
    selectedSlug = slug;
    maybeScrollMap();
  };

  const renderLocationCards = (items) => {
    cardRegistry.clear();
    locationGrid.innerHTML = "";
    if (!items.length) {
      return;
    }
    items.forEach((loc) => {
      const article = document.createElement("article");
      article.className = "location-card";
      article.tabIndex = 0;
      article.dataset.slug = loc.slug;
      const hoursMarkup = `
        <div class="hours-grid">
          <div><span>Mon–Thu</span><strong>${loc.hours.monThu}</strong></div>
          <div><span>Fri–Sat</span><strong>${loc.hours.friSat}</strong></div>
          <div><span>Sun</span><strong>${loc.hours.sun}</strong></div>
        </div>
      `;
      const tagsMarkup = loc.tags.map((tag) => `<span>${tag}</span>`).join("");
      article.innerHTML = `
        <div class="card-head">
          <p class="card-city">${loc.city} — ${loc.neighborhood}</p>
          <h3>${loc.name}</h3>
        </div>
        ${hoursMarkup}
        <p class="card-address">${loc.address}, ${loc.zip}</p>
        <p class="card-contact">${loc.phone}</p>
        <div class="card-tags">${tagsMarkup}</div>
        <div class="card-actions">
          <a class="btn btn-card" href="${loc.detailUrl}">View Details</a>
          <a class="btn btn-card btn-card--ghost" href="${loc.orderUrl}">Order</a>
          <a class="btn btn-secondary" href="${loc.doordashUrl}" target="_blank" rel="noreferrer">DoorDash</a>
        </div>
      `;
      article.addEventListener("click", () => handleCardSelect(loc.slug));
      article.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleCardSelect(loc.slug);
        }
      });
      locationGrid.appendChild(article);
      cardRegistry.set(loc.slug, article);
    });
  };

  const applyGeoStatus = (message, tone, duration = 4500) => {
    geoNotice.textContent = message;
    geoNotice.dataset.tone = tone;
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    if (duration) {
      toastTimer = setTimeout(() => {
        geoNotice.textContent = "";
        geoNotice.dataset.tone = "";
      }, duration);
    }
  };

  const applyFilters = () => {
    const filtered = getSortedItems(getFilteredItems());
    updateIndicators(filtered);
    updateFeedback(filtered);
    renderMapPins(filtered);
    renderLocationCards(filtered);
    highlightCard(selectedSlug);
    highlightPin(selectedSlug);
    if (!filtered.length) {
      clearFiltersBtn.focus();
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const tag = button.dataset.filterTag;
      if (activeFilters.has(tag)) {
        activeFilters.delete(tag);
      } else {
        activeFilters.add(tag);
      }
      button.classList.toggle("is-active", activeFilters.has(tag));
      button.setAttribute("aria-pressed", activeFilters.has(tag));
      sortByDistance = false;
      applyFilters();
    });
  });

  searchInput.addEventListener("input", () => {
    if (!searchInput.value.trim()) {
      sortByDistance = false;
    }
    applyFilters();
  });

  useLocationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      applyGeoStatus("Geolocation is unsupported in this browser.", "warning");
      return;
    }
    useLocationBtn.disabled = true;
    useLocationBtn.setAttribute("aria-busy", "true");
    applyGeoStatus("Pinpointing your crew…", "info");
    navigator.geolocation.getCurrentPosition(
      () => {
        sortByDistance = true;
        applyFilters();
        applyGeoStatus("Using your location to prioritize the closest roosts.", "success");
        useLocationBtn.disabled = false;
        useLocationBtn.removeAttribute("aria-busy");
      },
      () => {
        applyGeoStatus("Location access denied. Showing every roost in the vault.", "warning");
        useLocationBtn.disabled = false;
        useLocationBtn.removeAttribute("aria-busy");
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  });

  clearFiltersBtn.addEventListener("click", () => {
    activeFilters.clear();
    filterButtons.forEach((button) => {
      button.classList.remove("is-active");
      button.setAttribute("aria-pressed", "false");
    });
    searchInput.value = "";
    sortByDistance = false;
    applyFilters();
    applyGeoStatus("Filters cleared. Showing every roost.", "success");
  });

  document.addEventListener("click", (event) => {
    if (
      !mapTooltip.hidden &&
      !mapTooltip.contains(event.target) &&
      !event.target.closest(".map-pin")
    ) {
      hideTooltip();
    }
  });

  mapTooltip.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      hideTooltip();
    }
  });

  applyFilters();
});
