const API_KEY = "puIQvCLRFem5twrAFHL4t5enMsUWpyaE";
const GIPHY_BASE = "https://api.giphy.com/v1/gifs";
const PAGE_SIZE = 12;

const state = {
  query: "",
  offset: 0,
  totalCount: 0,
  currentGifs: [],
  lightboxGifs: [],
  lightboxIndex: 0,
  favorites: JSON.parse(localStorage.getItem("gifinder-favorites") || "[]"),
  history: JSON.parse(localStorage.getItem("gifinder-history") || "[]"),
  activeTab: "results",
};

// ── DOM refs ──────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const searchInput       = document.querySelector("#search");
const submitBtn         = $("submit");
const imageHolder       = $("imageholder");
const loadMoreWrapper   = $("load-more-wrapper");
const loadMoreBtn       = $("load-more");
const loadingEl         = $("loading");
const emptyState        = $("empty-state");
const errorState        = $("error-state");
const errorMsg          = $("error-message");
const themeToggle       = $("theme-toggle");
const toastEl           = $("toast");
const lightbox          = $("lightbox");
const lightboxImg       = $("lightbox-img");
const lightboxTitle     = $("lightbox-title");
const lightboxFavBtn    = $("lightbox-fav");
const lightboxCopyBtn   = $("lightbox-copy");
const lightboxOpenLink  = $("lightbox-open");
const favCount          = $("fav-count");
const historyEl         = $("search-history");
const tabResults        = $("tab-results");
const tabFavorites      = $("tab-favorites");
const resultsSection    = $("results-section");
const favoritesSection  = $("favorites-section");
const favoritesHolder   = $("favorites-holder");
const emptyFavorites    = $("empty-favorites");
const clearFavsWrapper  = $("clear-favorites-wrapper");
const clearFavsBtn      = $("clear-favorites");
const resultsLabel      = $("results-label");

// ── Boot ──────────────────────────────────────────────────────────
initTheme();
renderHistory();
renderFavCount();
fetchTrending();

// ── Network ───────────────────────────────────────────────────────
async function search(query, append = false) {
  const q = query.trim();
  if (!q) { showToast("Please enter a search term!"); return; }

  if (!append) {
    state.query = q;
    state.offset = 0;
    state.currentGifs = [];
    addHistory(q);
    renderHistory();
  }

  setLoading(true);
  hideError();

  try {
    const url = `${GIPHY_BASE}/search?api_key=${API_KEY}&q=${encodeURIComponent(state.query)}&limit=${PAGE_SIZE}&offset=${state.offset}&rating=g`;
    const data = await fetchJSON(url);

    if (!data.data.length && !append) {
      showEmpty(`No GIFs found for "${q}". Try something else!`);
      loadMoreWrapper.style.display = "none";
      return;
    }

    state.totalCount = data.pagination.total_count;
    state.offset += data.data.length;

    if (append) {
      state.currentGifs = [...state.currentGifs, ...data.data];
    } else {
      state.currentGifs = data.data;
      imageHolder.innerHTML = "";
    }

    appendCards(data.data, state.currentGifs, imageHolder, !append ? 0 : state.currentGifs.length - data.data.length);

    emptyState.style.display = "none";
    resultsLabel.style.display = "block";
    resultsLabel.textContent = `Showing ${state.currentGifs.length} of ${Math.min(state.totalCount, 100)} results for "${state.query}"`;

    const hasMore = state.offset < state.totalCount && state.offset < 100;
    loadMoreWrapper.style.display = hasMore ? "block" : "none";

  } catch (err) {
    showError(err.message.includes("fetch") ? "Network error — check your connection." : "Oops! Something went wrong.");
  } finally {
    setLoading(false);
    if (!append) searchInput.value = "";
  }
}

async function fetchTrending() {
  setLoading(true);
  emptyState.style.display = "none";
  try {
    const data = await fetchJSON(`${GIPHY_BASE}/trending?api_key=${API_KEY}&limit=${PAGE_SIZE}&rating=g`);
    state.currentGifs = data.data;
    state.query = "";
    imageHolder.innerHTML = "";
    appendCards(data.data, state.currentGifs, imageHolder, 0);
    loadMoreWrapper.style.display = "none";
    resultsLabel.style.display = "block";
    resultsLabel.textContent = "🔥 Trending GIFs right now";
  } catch {
    showError("Couldn't load trending GIFs.");
  } finally {
    setLoading(false);
  }
}

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ── Card Rendering ────────────────────────────────────────────────
function appendCards(gifs, gifsArray, container, startIndex) {
  gifs.forEach((gif, i) => {
    const card = createCard(gif, gifsArray, startIndex + i);
    container.appendChild(card);
  });
}

function createCard(gif, gifsArray, index) {
  const isFav  = isFavorited(gif.id);
  const imgUrl = gif.images.fixed_height.url;
  const title  = gif.title || "Untitled GIF";

  const card = document.createElement("div");
  card.className = "gif-card";
  card.style.animationDelay = `${(index % PAGE_SIZE) * 0.04}s`;

  const img = document.createElement("img");
  img.src = imgUrl;
  img.alt = title;
  img.loading = "lazy";

  const overlay = document.createElement("div");
  overlay.className = "gif-overlay";

  const titleEl = document.createElement("div");
  titleEl.className = "gif-card-title";
  titleEl.textContent = title;

  const actions = document.createElement("div");
  actions.className = "gif-overlay-actions";

  const favBtn  = makeIconBtn("fas fa-heart", isFav ? "Remove from favorites" : "Add to favorites");
  if (isFav) favBtn.classList.add("is-favorited");
  favBtn.dataset.gifId = gif.id;
  favBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleFavorite(gif); });

  const copyBtn = makeIconBtn("fas fa-link", "Copy link");
  copyBtn.addEventListener("click", (e) => { e.stopPropagation(); copyToClipboard(imgUrl); });

  const openLink = document.createElement("a");
  openLink.className = "gif-action-btn";
  openLink.href = gif.url;
  openLink.target = "_blank";
  openLink.rel = "noopener noreferrer";
  openLink.title = "Open on Giphy";
  openLink.innerHTML = '<i class="fas fa-external-link-alt"></i>';
  openLink.addEventListener("click", (e) => e.stopPropagation());

  actions.append(favBtn, copyBtn, openLink);
  overlay.append(titleEl, actions);
  card.append(img, overlay);

  img.addEventListener("click", () => openLightbox(gifsArray, index));

  return card;
}

function makeIconBtn(iconClass, title) {
  const btn = document.createElement("button");
  btn.className = "gif-action-btn";
  btn.title = title;
  btn.innerHTML = `<i class="${iconClass}"></i>`;
  return btn;
}

// ── Lightbox ──────────────────────────────────────────────────────
function openLightbox(gifsArray, index) {
  state.lightboxGifs = gifsArray;
  state.lightboxIndex = index;
  refreshLightbox();
  lightbox.style.display = "flex";
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.style.display = "none";
  document.body.style.overflow = "";
}

function refreshLightbox() {
  const gif = state.lightboxGifs[state.lightboxIndex];
  if (!gif) return;

  lightboxImg.src = gif.images.original.url;
  lightboxTitle.textContent = gif.title || "Untitled GIF";
  lightboxOpenLink.href = gif.url;

  const fav = isFavorited(gif.id);
  lightboxFavBtn.innerHTML = fav
    ? '<i class="fas fa-heart"></i> Unfavorite'
    : '<i class="fas fa-heart"></i> Favorite';
  lightboxFavBtn.classList.toggle("is-favorited", fav);

  document.querySelector(".lightbox-prev").style.display =
    state.lightboxIndex > 0 ? "flex" : "none";
  document.querySelector(".lightbox-next").style.display =
    state.lightboxIndex < state.lightboxGifs.length - 1 ? "flex" : "none";
}

document.querySelector(".lightbox-backdrop").addEventListener("click", closeLightbox);
document.querySelector(".lightbox-close").addEventListener("click", closeLightbox);

document.querySelector(".lightbox-prev").addEventListener("click", () => {
  if (state.lightboxIndex > 0) { state.lightboxIndex--; refreshLightbox(); }
});

document.querySelector(".lightbox-next").addEventListener("click", () => {
  if (state.lightboxIndex < state.lightboxGifs.length - 1) {
    state.lightboxIndex++;
    refreshLightbox();
  }
});

lightboxFavBtn.addEventListener("click", () => {
  const gif = state.lightboxGifs[state.lightboxIndex];
  if (gif) toggleFavorite(gif);
});

lightboxCopyBtn.addEventListener("click", () => {
  const gif = state.lightboxGifs[state.lightboxIndex];
  if (gif) copyToClipboard(gif.images.original.url);
});

// ── Favorites ─────────────────────────────────────────────────────
function isFavorited(id) {
  return state.favorites.some((f) => f.id === id);
}

function toggleFavorite(gif) {
  if (isFavorited(gif.id)) {
    state.favorites = state.favorites.filter((f) => f.id !== gif.id);
    showToast("Removed from favorites");
  } else {
    state.favorites.push(gif);
    showToast("Added to favorites! ❤️");
  }
  localStorage.setItem("gifinder-favorites", JSON.stringify(state.favorites));
  renderFavCount();

  // Update every fav button for this gif in the DOM
  document.querySelectorAll(`.gif-action-btn[data-gif-id="${gif.id}"]`).forEach((btn) => {
    const fav = isFavorited(gif.id);
    btn.classList.toggle("is-favorited", fav);
    btn.title = fav ? "Remove from favorites" : "Add to favorites";
  });

  if (lightbox.style.display !== "none") refreshLightbox();
  if (state.activeTab === "favorites") renderFavoritesTab();
}

function renderFavCount() {
  favCount.textContent = state.favorites.length;
}

function renderFavoritesTab() {
  favoritesHolder.innerHTML = "";
  const hasFavs = state.favorites.length > 0;
  emptyFavorites.style.display = hasFavs ? "none" : "block";
  clearFavsWrapper.style.display = hasFavs ? "block" : "none";
  if (hasFavs) {
    appendCards(state.favorites, state.favorites, favoritesHolder, 0);
  }
}

// ── Search History ────────────────────────────────────────────────
function addHistory(query) {
  state.history = [
    query,
    ...state.history.filter((h) => h.toLowerCase() !== query.toLowerCase()),
  ].slice(0, 8);
  localStorage.setItem("gifinder-history", JSON.stringify(state.history));
}

function renderHistory() {
  historyEl.innerHTML = "";
  state.history.forEach((term) => {
    const chip = document.createElement("button");
    chip.className = "history-chip";

    const icon = document.createElement("i");
    icon.className = "fas fa-history";
    icon.style.cssText = "font-size:0.7rem;opacity:0.45;";

    const label = document.createElement("span");
    label.textContent = term;

    const rm = document.createElement("span");
    rm.className = "remove-history";
    rm.textContent = "✕";
    rm.title = "Remove";

    chip.append(icon, label, rm);

    chip.addEventListener("click", (e) => {
      if (e.target === rm) {
        e.stopPropagation();
        state.history = state.history.filter((h) => h !== term);
        localStorage.setItem("gifinder-history", JSON.stringify(state.history));
        renderHistory();
        return;
      }
      searchInput.value = term;
      search(term);
    });

    historyEl.appendChild(chip);
  });
}

// ── Theme ─────────────────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem("gifinder-theme") || "light";
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.querySelector("i").className =
    theme === "dark" ? "fas fa-sun" : "fas fa-moon";
}

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  localStorage.setItem("gifinder-theme", next);
});

// ── Clipboard ─────────────────────────────────────────────────────
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("Link copied!");
  } catch {
    showToast("Copy failed — try right-clicking the image.");
  }
}

// ── Toast ─────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

// ── UI helpers ────────────────────────────────────────────────────
function setLoading(on) {
  loadingEl.style.display = on ? "block" : "none";
}

function showEmpty(msg) {
  emptyState.style.display = "block";
  emptyState.querySelector("p").textContent = msg;
  imageHolder.innerHTML = "";
  loadMoreWrapper.style.display = "none";
  resultsLabel.style.display = "none";
}

function hideError() {
  errorState.style.display = "none";
}

function showError(msg) {
  errorState.style.display = "block";
  errorMsg.textContent = msg;
  imageHolder.innerHTML = "";
  emptyState.style.display = "none";
  loadMoreWrapper.style.display = "none";
  resultsLabel.style.display = "none";
}

// ── Event Listeners ───────────────────────────────────────────────
submitBtn.addEventListener("click", () => search(searchInput.value));

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") search(searchInput.value);
});

loadMoreBtn.addEventListener("click", () => search(state.query, true));

document.querySelectorAll(".quick-tag").forEach((btn) => {
  btn.addEventListener("click", () => {
    searchInput.value = btn.dataset.tag;
    search(btn.dataset.tag);
  });
});

document.addEventListener("keydown", (e) => {
  if (lightbox.style.display === "none") return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft" && state.lightboxIndex > 0) {
    state.lightboxIndex--;
    refreshLightbox();
  }
  if (e.key === "ArrowRight" && state.lightboxIndex < state.lightboxGifs.length - 1) {
    state.lightboxIndex++;
    refreshLightbox();
  }
});

tabResults.addEventListener("click", () => {
  state.activeTab = "results";
  tabResults.classList.add("is-active");
  tabFavorites.classList.remove("is-active");
  resultsSection.style.display = "block";
  favoritesSection.style.display = "none";
});

tabFavorites.addEventListener("click", () => {
  state.activeTab = "favorites";
  tabFavorites.classList.add("is-active");
  tabResults.classList.remove("is-active");
  favoritesSection.style.display = "block";
  resultsSection.style.display = "none";
  renderFavoritesTab();
});

clearFavsBtn.addEventListener("click", () => {
  if (!confirm("Clear all saved favorites?")) return;
  state.favorites = [];
  localStorage.removeItem("gifinder-favorites");
  renderFavCount();
  renderFavoritesTab();
  showToast("Favorites cleared!");
});
