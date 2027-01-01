"use strict";

// La Provincia Misteriosa — Letterando
// La rotta sulla mappa: 6 tentativi, a ogni tentativo un pin sulla mappa
// d'Italia, distanza in km dal capoluogo, direzione e termometro.

const provinceList =
  (typeof window !== "undefined" && window.provinceList) ||
  (typeof module !== "undefined" && typeof require === "function"
    ? require("./province.js")
    : []);

const MAX_ATTEMPTS = 6;
const HINT_AFTER_WRONG = 4; // dopo il 4° tentativo sbagliato: indizio regione
const SHARE_URL = "https://provincia-misteriosa.letterando.it/";

// ---------- Funzioni pure (provabili anche fuori dal browser) ----------

function normalizeName(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function findProvince(text, list) {
  const query = normalizeName(text);
  if (!query) return null;
  for (const p of list) {
    if (normalizeName(p.nome) === query) return p;
    for (const alias of p.alias || []) {
      if (normalizeName(alias) === query) return p;
    }
  }
  return null;
}

function searchProvinces(text, list, limit) {
  const query = normalizeName(text);
  if (!query) return [];
  const starts = [];
  const contains = [];
  for (const p of list) {
    const names = [p.nome].concat(p.alias || []).map(normalizeName);
    if (names.some((n) => n.startsWith(query))) starts.push(p);
    else if (names.some((n) => n.includes(query))) contains.push(p);
  }
  const byName = (a, b) => a.nome.localeCompare(b.nome, "it");
  return starts.sort(byName).concat(contains.sort(byName)).slice(0, limit || 8);
}

function distanceKm(a, b) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

const DIRECTIONS = [
  { label: "nord", arrow: "↑" },
  { label: "nord-est", arrow: "↗" },
  { label: "est", arrow: "→" },
  { label: "sud-est", arrow: "↘" },
  { label: "sud", arrow: "↓" },
  { label: "sud-ovest", arrow: "↙" },
  { label: "ovest", arrow: "←" },
  { label: "nord-ovest", arrow: "↖" }
];

function directionTo(from, to) {
  const dx = (to.lon - from.lon) * Math.cos((from.lat * Math.PI) / 180);
  const dy = to.lat - from.lat;
  let angle = (Math.atan2(dx, dy) * 180) / Math.PI; // 0 = nord, senso orario
  if (angle < 0) angle += 360;
  return DIRECTIONS[Math.round(angle / 45) % 8];
}

function heatInfo(km) {
  if (km <= 25) return { label: "Bollente", emoji: "🔥", color: "#d32f2f" };
  if (km <= 75) return { label: "Molto caldo", emoji: "♨️", color: "#e65100" };
  if (km <= 175) return { label: "Caldo", emoji: "🌡️", color: "#e6a100" };
  if (km <= 350) return { label: "Tiepido", emoji: "🌤️", color: "#7fb069" };
  if (km <= 600) return { label: "Freddo", emoji: "❄️", color: "#4a90c4" };
  return { label: "Gelido", emoji: "🧊", color: "#2f6690" };
}

function heatPercent(km) {
  if (km === 0) return 100;
  return Math.max(4, Math.min(96, Math.round(100 * Math.exp(-km / 320))));
}

function formatKm(km) {
  if (km < 50) return "circa " + Math.max(1, Math.round(km)) + " km";
  return "circa " + Math.round(km / 5) * 5 + " km";
}

// Generatore deterministico per mescolare la giornaliera a cicli:
// in ogni ciclo di N giorni ogni provincia esce una sola volta,
// in ordine non prevedibile e senza ripetizioni ravvicinate.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffledIndices(count, seed) {
  const rand = mulberry32(seed);
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  return order;
}

// Ordine di un ciclo, corretto rispetto al ciclo precedente in modo che
// nessuna provincia si ripeta a meno di 61 giorni dalla volta prima,
// nemmeno a cavallo tra due cicli.
function cycleOrder(cycle, count) {
  const order = shuffledIndices(count, cycle * 1000003 + 20270101);
  if (cycle <= 0) return order;
  const prevOrder = cycleOrder(cycle - 1, count);
  const prevPosition = new Array(count);
  prevOrder.forEach((item, i) => {
    prevPosition[item] = i;
  });
  const tooSoon = (item, position) =>
    count - prevPosition[item] + position <= 60;
  for (let i = 0; i < count; i++) {
    if (!tooSoon(order[i], i)) continue;
    for (let j = i + 1; j < count; j++) {
      if (!tooSoon(order[j], i) && !tooSoon(order[i], j)) {
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
        break;
      }
    }
  }
  return order;
}

function dailyIndexForDate(date, count) {
  const ordinal = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  const cycle = Math.floor(ordinal / count);
  const position = ordinal - cycle * count;
  return cycleOrder(cycle, count)[position];
}

function localDateKey(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
}

function previousDateKey(dateKey) {
  const parts = dateKey.split("-").map(Number);
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() - 1);
  return localDateKey(d);
}

// Statistiche della sola Giornaliera: una registrazione al giorno,
// serie azzerata da sconfitta/resa o da un giorno saltato.
function recordDailyResult(stats, dateKey, won, attemptsUsed) {
  if (stats.lastRecordedDate === dateKey) return stats;
  stats.played += 1;
  if (won) {
    stats.wins += 1;
    stats.currentStreak =
      stats.lastWinDate === previousDateKey(dateKey) ? stats.currentStreak + 1 : 1;
    stats.lastWinDate = dateKey;
    if (stats.currentStreak > stats.maxStreak) stats.maxStreak = stats.currentStreak;
    if (attemptsUsed >= 1 && attemptsUsed <= MAX_ATTEMPTS) {
      stats.distribution[attemptsUsed - 1] += 1;
    }
  } else {
    stats.currentStreak = 0;
  }
  stats.lastRecordedDate = dateKey;
  return stats;
}

function defaultStats() {
  return {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    distribution: [0, 0, 0, 0, 0, 0],
    lastRecordedDate: null,
    lastWinDate: null
  };
}

// ---------- Mappa: contorni stilizzati in coordinate geografiche ----------
// I pin usano la stessa proiezione, quindi cadono nel punto giusto.

const MAP_LAND = [
  // Italia continentale e peninsulare
  [[7.61, 43.79], [8.03, 43.89], [8.48, 44.31], [8.93, 44.41], [9.82, 44.11],
   [10.25, 43.68], [10.31, 43.55], [11.0, 42.75], [11.8, 42.09], [12.3, 41.73],
   [12.62, 41.45], [13.57, 41.21], [14.27, 40.85], [14.77, 40.68], [14.99, 40.35],
   [15.28, 40.03], [15.63, 40.07], [15.79, 39.81], [16.04, 39.36], [16.1, 38.7],
   [15.9, 38.45], [15.65, 38.11], [15.78, 37.92], [16.6, 38.82], [17.12, 39.08],
   [16.5, 39.72], [16.8, 40.37], [17.24, 40.47], [18.0, 40.05], [18.36, 39.79],
   [17.94, 40.63], [16.87, 41.12], [15.92, 41.63], [16.18, 41.88], [15.9, 41.95],
   [15.0, 41.99], [14.21, 42.46], [13.5, 43.62], [12.57, 44.06], [12.2, 44.4],
   [12.3, 44.95], [12.34, 45.44], [13.77, 45.65], [13.7, 46.4], [13.0, 46.6],
   [12.2, 46.8], [11.5, 47.0], [11.0, 47.0], [10.4, 46.7], [9.5, 46.5],
   [8.9, 46.35], [8.0, 46.4], [7.6, 45.97], [6.86, 45.83], [7.0, 45.8],
   [6.8, 45.0], [7.0, 44.2]],
  // Sicilia
  [[15.55, 38.19], [15.29, 37.85], [15.09, 37.5], [15.29, 37.07], [14.75, 36.78],
   [14.25, 37.07], [13.58, 37.27], [12.43, 37.8], [12.51, 38.02], [13.36, 38.12]],
  // Sardegna
  [[9.5, 40.92], [9.7, 40.38], [9.71, 39.93], [9.52, 39.14], [9.11, 39.22],
   [8.45, 39.9], [8.32, 40.56], [8.4, 40.84], [9.19, 41.24]]
];

function project(lon, lat) {
  return {
    x: (lon - 6.2) * 26.5,
    y: (47.35 - lat) * 35
  };
}

// ---------- Interfaccia ----------

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const input = $("guess-input");
  const suggestionsEl = $("suggestions");
  const attemptsListEl = $("attempts-list");
  const attemptsLeftEl = $("attempts-left");
  const hintBox = $("hint-box");
  const modalRules = $("modal-rules");
  const modalStats = $("modal-stats");
  const toastContainer = $("toast-container");
  const btnDaily = $("btn-daily");
  const btnInfinite = $("btn-infinite");
  const btnSurrender = $("btn-surrender");
  const gameOverBox = $("game-over-box");
  const gameOverMsg = $("game-over-msg");
  const btnNewGame = $("btn-new-game");
  const btnGoInfinite = $("btn-go-infinite");
  const inGameActionBox = $("in-game-action-box");

  let mode = "daily";
  let state = null; // { target: nome, guesses: [nomi], over, won, surrendered }
  let activeSuggestion = -1;
  let currentSuggestions = [];
  let surrenderArmed = false;
  let surrenderTimer = null;

  const byName = new Map(provinceList.map((p) => [p.nome, p]));

  function storageKey(forMode) {
    return forMode === "daily"
      ? "provincia_misteriosa_stato_v2_daily_" + localDateKey(new Date())
      : "provincia_misteriosa_stato_v2_infinita";
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey(mode), JSON.stringify(state));
    } catch (e) { /* storage non disponibile: la partita continua comunque */ }
  }

  function loadState(forMode) {
    try {
      const raw = localStorage.getItem(storageKey(forMode));
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (!saved || !byName.has(saved.target) || !Array.isArray(saved.guesses)) return null;
      if (forMode === "daily" && saved.target !== dailyProvince().nome) return null;
      saved.guesses = saved.guesses.filter((name) => byName.has(name));
      return saved;
    } catch (e) {
      return null;
    }
  }

  function dailyProvince() {
    return provinceList[dailyIndexForDate(new Date(), provinceList.length)];
  }

  function randomProvince(exceptName) {
    let candidate = provinceList[Math.floor(Math.random() * provinceList.length)];
    while (provinceList.length > 1 && candidate.nome === exceptName) {
      candidate = provinceList[Math.floor(Math.random() * provinceList.length)];
    }
    return candidate;
  }

  function newState(target) {
    return { target: target.nome, guesses: [], over: false, won: false, surrendered: false };
  }

  function getStats() {
    try {
      const raw = localStorage.getItem("provincia_misteriosa_stats_v2");
      if (!raw) return defaultStats();
      return Object.assign(defaultStats(), JSON.parse(raw));
    } catch (e) {
      return defaultStats();
    }
  }

  function saveStats(stats) {
    try {
      localStorage.setItem("provincia_misteriosa_stats_v2", JSON.stringify(stats));
    } catch (e) { /* ignora */ }
  }

  function target() {
    return byName.get(state.target);
  }

  function wrongCount() {
    return state.guesses.filter((name) => name !== state.target).length;
  }

  function showToast(msg) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = msg;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 2400);
  }

  // ----- Mappa -----

  function drawLand() {
    const land = $("map-land");
    land.innerHTML = MAP_LAND.map((polygon) => {
      const points = polygon
        .map(([lon, lat]) => {
          const p = project(lon, lat);
          return p.x.toFixed(1) + "," + p.y.toFixed(1);
        })
        .join(" ");
      return '<polygon class="map-land" points="' + points + '"></polygon>';
    }).join("");
  }

  function drawRoute() {
    const pins = $("map-pins");
    const route = $("map-route");
    const points = state.guesses.map((name) => {
      const p = byName.get(name);
      return project(p.lon, p.lat);
    });
    route.setAttribute(
      "points",
      points.map((p) => p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ")
    );
    let html = points
      .map((p, i) => {
        const isWinner = state.guesses[i] === state.target;
        return (
          '<circle class="map-pin' + (isWinner ? " final" : "") + '" cx="' + p.x.toFixed(1) +
          '" cy="' + p.y.toFixed(1) + '" r="9"></circle>' +
          '<text class="map-pin-number" x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) +
          '">' + (i + 1) + "</text>"
        );
      })
      .join("");
    if (state.over && !state.won) {
      const t = target();
      const p = project(t.lon, t.lat);
      html +=
        '<circle class="map-pin final" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) +
        '" r="10"></circle>' +
        '<text class="map-pin-number" x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) +
        '">★</text>';
    }
    pins.innerHTML = html;
  }

  // ----- Rendering -----

  function attemptFeedback(name) {
    const guess = byName.get(name);
    const km = distanceKm(guess, target());
    return { guess, km, direction: directionTo(guess, target()), heat: heatInfo(km) };
  }

  function render() {
    drawRoute();

    attemptsListEl.innerHTML = state.guesses
      .map((name, i) => {
        const f = attemptFeedback(name);
        const isWinner = name === state.target;
        const meta = isWinner
          ? "🎯 Trovata! Era proprio " + name + "."
          : f.heat.emoji + " <strong>" + f.heat.label + "</strong> · " + formatKm(f.km) +
            ' · vai a <span class="arrow">' + f.direction.arrow + "</span> " + f.direction.label;
        return (
          '<article class="attempt-card' + (isWinner ? " winner" : "") + '">' +
          '<div class="attempt-head"><span class="attempt-name">' +
          '<span class="attempt-number">' + (i + 1) + ".</span>" + name + "</span>" +
          '<span class="attempt-region">' + f.guess.regione + "</span></div>" +
          '<p class="attempt-meta">' + meta + "</p>" +
          '<div class="heat-bar"><div class="heat-fill" style="width:' +
          heatPercent(f.km) + "%;background:" + f.heat.color + '"></div></div>' +
          "</article>"
        );
      })
      .join("");

    const caption = $("map-caption");
    if (state.over) {
      caption.textContent = state.won
        ? "🎉 Rotta completata: " + state.target + " (" + target().regione + ")"
        : "La provincia segreta era " + state.target + " (" + target().regione + "), segnata con ★";
    } else if (state.guesses.length) {
      const last = attemptFeedback(state.guesses[state.guesses.length - 1]);
      caption.textContent =
        "Ultimo pin: " + last.guess.nome + " · " + formatKm(last.km) +
        " · " + last.direction.arrow + " " + last.direction.label;
    } else {
      caption.textContent = "La rotta apparirà qui, tentativo dopo tentativo.";
    }

    if (!state.over && wrongCount() >= HINT_AFTER_WRONG) {
      hintBox.textContent = "💡 Indizio: la provincia segreta è in " + target().regione + ".";
      hintBox.classList.remove("hidden");
    } else {
      hintBox.classList.add("hidden");
    }

    const left = MAX_ATTEMPTS - state.guesses.length;
    attemptsLeftEl.textContent = state.over
      ? ""
      : left === 1
        ? "Ultimo tentativo: pensaci bene!"
        : "Tentativi rimasti: " + left + " su " + MAX_ATTEMPTS;

    input.disabled = state.over;
    $("btn-guess").disabled = state.over;
    btnSurrender.disabled = state.over;
    inGameActionBox.classList.toggle("hidden", !(state.over && mode === "infinite"));
  }

  function updateStatsUI() {
    const stats = getStats();
    $("stat-played").textContent = stats.played;
    $("stat-winrate").textContent =
      (stats.played > 0 ? Math.round((stats.wins / stats.played) * 100) : 0) + "%";
    $("stat-streak").textContent = stats.currentStreak;
    $("stat-max-streak").textContent = stats.maxStreak;
    const max = Math.max(1, ...stats.distribution);
    $("distribution").innerHTML = stats.distribution
      .map(
        (count, i) =>
          '<div class="dist-row"><span>' + (i + 1) + '</span>' +
          '<div class="dist-bar-wrap"><div class="dist-bar" style="width:' +
          Math.round((count / max) * 100) + '%"></div></div>' +
          "<span>" + count + "</span></div>"
      )
      .join("");
  }

  function showEndModal() {
    const t = target();
    $("stats-title").textContent = state.won ? "🎉 Trovata!" : "Partita finita";
    gameOverMsg.textContent = state.won
      ? "Complimenti! La provincia segreta era " + t.nome + " (" + t.regione +
        "), trovata in " + state.guesses.length +
        (state.guesses.length === 1 ? " tentativo." : " tentativi.")
      : state.surrendered
        ? "Ti sei arreso: la provincia segreta era " + t.nome + " (" + t.regione + ")."
        : "Peccato! La provincia segreta era " + t.nome + " (" + t.regione + ").";
    gameOverBox.classList.remove("hidden");
    btnNewGame.classList.toggle("hidden", mode !== "infinite");
    btnGoInfinite.classList.toggle("hidden", mode !== "daily");
    updateStatsUI();
    modalStats.classList.add("open");
  }

  function confetti() {
    const colors = ["#d96b27", "#f8be78", "#2e7d32", "#4a90c4", "#e6a100"];
    for (let i = 0; i < 60; i++) {
      const piece = document.createElement("div");
      const size = 6 + Math.random() * 6;
      piece.style.cssText =
        "position:fixed;top:-14px;left:" + Math.random() * 100 + "vw;width:" + size +
        "px;height:" + size * 0.6 + "px;background:" + colors[i % colors.length] +
        ";z-index:3000;pointer-events:none;border-radius:2px;transition:transform 2.2s ease-in,opacity 2.2s ease-in;";
      document.body.appendChild(piece);
      requestAnimationFrame(() => {
        piece.style.transform =
          "translateY(105vh) rotate(" + (Math.random() * 720 - 360) + "deg)";
        piece.style.opacity = "0";
      });
      setTimeout(() => piece.remove(), 2400);
    }
  }

  function endGame(won, surrendered) {
    state.over = true;
    state.won = won;
    state.surrendered = !!surrendered;
    saveState();
    render();
    if (mode === "daily") {
      const stats = recordDailyResult(
        getStats(),
        localDateKey(new Date()),
        won,
        state.guesses.length
      );
      saveStats(stats);
    }
    if (won) confetti();
    setTimeout(showEndModal, 700);
  }

  function submitGuess(province) {
    if (state.over || !province) return;
    if (state.guesses.includes(province.nome)) {
      showToast("Hai già provato " + province.nome + ": scegli un'altra provincia.");
      return;
    }
    state.guesses.push(province.nome);
    input.value = "";
    hideSuggestions();
    saveState();
    render();
    if (province.nome === state.target) {
      endGame(true, false);
    } else if (state.guesses.length >= MAX_ATTEMPTS) {
      endGame(false, false);
    } else {
      input.focus();
    }
  }

  // ----- Suggerimenti -----

  function hideSuggestions() {
    suggestionsEl.classList.add("hidden");
    suggestionsEl.innerHTML = "";
    currentSuggestions = [];
    activeSuggestion = -1;
    input.setAttribute("aria-expanded", "false");
  }

  function showSuggestions() {
    currentSuggestions = searchProvinces(input.value, provinceList, 8);
    activeSuggestion = currentSuggestions.length ? 0 : -1;
    if (!currentSuggestions.length) {
      hideSuggestions();
      return;
    }
    suggestionsEl.innerHTML = currentSuggestions
      .map(
        (p, i) =>
          '<li role="option" data-index="' + i + '"' +
          (i === activeSuggestion ? ' class="active"' : "") +
          (state.guesses.includes(p.nome) ? ' class="already-tried"' : "") +
          "><span>" + p.nome + '</span><span class="suggestion-region">' +
          p.regione + "</span></li>"
      )
      .join("");
    // Un tentativo già fatto resta visibile ma smorzato, anche se è quello attivo.
    suggestionsEl.querySelectorAll("li").forEach((li) => {
      const p = currentSuggestions[Number(li.dataset.index)];
      if (state.guesses.includes(p.nome)) li.classList.add("already-tried");
      li.addEventListener("mousedown", (e) => {
        e.preventDefault();
        submitGuess(p);
      });
    });
    suggestionsEl.classList.remove("hidden");
    input.setAttribute("aria-expanded", "true");
  }

  function moveSuggestion(delta) {
    if (!currentSuggestions.length) return;
    activeSuggestion =
      (activeSuggestion + delta + currentSuggestions.length) % currentSuggestions.length;
    suggestionsEl.querySelectorAll("li").forEach((li, i) => {
      li.classList.toggle("active", i === activeSuggestion);
    });
  }

  input.addEventListener("input", showSuggestions);
  input.addEventListener("focus", () => {
    if (input.value.trim()) showSuggestions();
  });
  input.addEventListener("blur", () => setTimeout(hideSuggestions, 120));
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveSuggestion(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveSuggestion(-1);
    } else if (e.key === "Escape") {
      hideSuggestions();
    }
  });

  $("guess-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.over) return;
    const exact = findProvince(input.value, provinceList);
    if (exact) {
      submitGuess(exact);
      return;
    }
    if (activeSuggestion >= 0 && currentSuggestions[activeSuggestion]) {
      submitGuess(currentSuggestions[activeSuggestion]);
      return;
    }
    const matches = searchProvinces(input.value, provinceList, 8);
    if (matches.length === 1) {
      submitGuess(matches[0]);
      return;
    }
    showToast(
      input.value.trim()
        ? "Provincia non trovata: scegli uno dei suggerimenti."
        : "Scrivi prima il nome di una provincia."
    );
  });

  // ----- Modalità, resa, condivisione -----

  function setMode(nextMode) {
    mode = nextMode;
    btnDaily.classList.toggle("active", mode === "daily");
    btnInfinite.classList.toggle("active", mode === "infinite");
    disarmSurrender();
    state =
      loadState(mode) ||
      newState(mode === "daily" ? dailyProvince() : randomProvince(null));
    saveState();
    input.value = "";
    hideSuggestions();
    render();
  }

  function disarmSurrender() {
    surrenderArmed = false;
    btnSurrender.classList.remove("confirming");
    btnSurrender.textContent = "🏳️ Arrenditi";
    if (surrenderTimer) clearTimeout(surrenderTimer);
  }

  btnSurrender.addEventListener("click", () => {
    if (state.over) return;
    if (!surrenderArmed) {
      surrenderArmed = true;
      btnSurrender.classList.add("confirming");
      btnSurrender.textContent = "Confermi la resa?";
      surrenderTimer = setTimeout(disarmSurrender, 3000);
      return;
    }
    disarmSurrender();
    endGame(false, true);
  });

  function shareText() {
    const trail = state.guesses
      .map((name) =>
        name === state.target ? "🎯" : attemptFeedback(name).heat.emoji
      )
      .join("");
    const result = state.won
      ? state.guesses.length + "/" + MAX_ATTEMPTS
      : "X/" + MAX_ATTEMPTS;
    const when =
      mode === "daily"
        ? "Giornaliera del " +
          new Date().toLocaleDateString("it-IT", {
            day: "numeric",
            month: "long",
            year: "numeric"
          })
        : "Modalità Infinita";
    return (
      "La Provincia Misteriosa — " + when + "\n" +
      trail + " " + result + "\n" +
      SHARE_URL
    );
  }

  $("btn-share").addEventListener("click", async () => {
    const text = shareText();
    try {
      if (navigator.share) {
        await navigator.share({ title: "La Provincia Misteriosa", text });
        return;
      }
      throw new Error("share non disponibile");
    } catch (e) {
      if (e && e.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(text);
        showToast("Risultato copiato! Incollalo dove vuoi.");
      } catch (err) {
        const area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
        showToast("Risultato copiato! Incollalo dove vuoi.");
      }
    }
  });

  function startNewInfinite() {
    modalStats.classList.remove("open");
    if (mode !== "infinite") {
      setMode("infinite");
      // setMode ripristina l'ultima infinita: se è già finita, ne inizia una nuova.
      if (state.over) {
        state = newState(randomProvince(state.target));
        saveState();
        render();
      }
      return;
    }
    state = newState(randomProvince(state.target));
    saveState();
    input.value = "";
    hideSuggestions();
    render();
    input.focus();
  }

  btnDaily.addEventListener("click", () => {
    if (mode !== "daily") setMode("daily");
  });
  btnInfinite.addEventListener("click", () => {
    if (mode !== "infinite") setMode("infinite");
  });
  btnNewGame.addEventListener("click", startNewInfinite);
  btnGoInfinite.addEventListener("click", startNewInfinite);
  $("btn-quick-new-game").addEventListener("click", startNewInfinite);

  // ----- Modali -----

  function closeRules() {
    modalRules.classList.remove("open");
    try {
      localStorage.setItem("provincia_misteriosa_rules_seen_v2", "1");
    } catch (e) { /* ignora */ }
  }

  $("btn-help").addEventListener("click", () => modalRules.classList.add("open"));
  $("close-rules").addEventListener("click", closeRules);
  $("btn-start").addEventListener("click", closeRules);
  $("btn-stats").addEventListener("click", () => {
    if (state.over) {
      showEndModal();
    } else {
      $("stats-title").textContent = "Statistiche 📊";
      gameOverBox.classList.add("hidden");
      updateStatsUI();
      modalStats.classList.add("open");
    }
  });
  $("close-stats").addEventListener("click", () => modalStats.classList.remove("open"));
  [modalRules, modalStats].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        if (modal === modalRules) closeRules();
        else modal.classList.remove("open");
      }
    });
  });

  // ----- Avvio -----

  drawLand();
  if (!provinceList.length) {
    showToast("Impossibile caricare l'elenco delle province: ricarica la pagina.");
    input.disabled = true;
    $("btn-guess").disabled = true;
  } else {
    setMode("daily");
    let rulesSeen = false;
    try {
      rulesSeen = !!localStorage.getItem("provincia_misteriosa_rules_seen_v2");
    } catch (e) { /* ignora */ }
    if (!rulesSeen) modalRules.classList.add("open");
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    normalizeName,
    findProvince,
    searchProvinces,
    distanceKm,
    directionTo,
    heatInfo,
    heatPercent,
    formatKm,
    dailyIndexForDate,
    localDateKey,
    previousDateKey,
    recordDailyResult,
    defaultStats,
    project,
    MAX_ATTEMPTS
  };
}