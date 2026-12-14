(function () {
  "use strict";

  const WEB3FORMS_KEY = "b7e1e262-42ee-417f-860c-a6cf78cc046b";

  const STORAGE_KEYS = {
    ARTICLES: "vartamandala_articles_v2",
    ADS: "vartamandala_ads_v3",
    SAVED: "vartamandala_saved_v1",
    THEME: "vartamandala_theme_v1"
  };

  // Application State
  const state = {
    articles: loadJSON(STORAGE_KEYS.ARTICLES, window.INITIAL_ARTICLES),
    ads: loadJSON(STORAGE_KEYS.ADS, window.DEFAULT_AD_CAMPAIGNS),
    savedIds: loadJSON(STORAGE_KEYS.SAVED, []),
    theme: localStorage.getItem(STORAGE_KEYS.THEME) || "light",
    category: "All",
    languageFilter: "All",
    sourceFilter: "All",
    regionFilter: "All",
    searchQuery: "",
    xrayMode: false,
    tickerIndex: 0,
    activeArticleId: null,
    readerFontSize: 17,
    epaperPage: "1",
    epaperScale: 1,
    selectedSlotId: window.AD_SLOTS[0].id,
    trendingTopics: [],
    syncMeta: {
      mode: "connecting",
      lastUpdated: null,
      syncIntervalMinutes: 15,
      activeSources: []
    }
  };

  // Helpers
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : structuredClone(fallback);
    } catch {
      return structuredClone(fallback);
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  async function submitToWeb3Forms(fields) {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        from_name: "The VartaMandala Website",
        ...fields
      })
    });
    return res.json();
  }

  function showToast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), 2800);
  }

  // Initialization
  function init() {
    applyTheme(state.theme);
    renderLiveDate();
    bindEvents();
    renderAll();
    startBreakingTicker();
    trackInitialImpressions();
    initAutoNewsSync();
    initAllIndiaWeather();
  }

  function renderLiveDate() {
    const now = new Date();
    const formatted = now.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
    document.getElementById("live-date").textContent = formatted;
  }

  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    document.getElementById("theme-icon").textContent = theme === "dark" ? "☀" : "☾";
  }

  function renderAll() {
    renderSavedCount();
    renderSyncStatus();
    renderTrendingTopics();
    renderHero();
    renderVoiceCarousel();
    renderFeed();
    renderOpinion();
    renderNewspaperDirectory();
    renderAllIndiaWeather();
    renderTrending();
    renderTickerHeadline();
    renderAllAdSlots();
  }

  // ========================================================
  // ALL-INDIA LIVE WEATHER (OPEN-METEO)
  // ========================================================
  const INDIA_WEATHER_CITIES = [
    { city: "New Delhi", region: "North", lat: 28.61, lon: 77.21, temp: 22, cond: "Clear" },
    { city: "Mumbai", region: "West", lat: 19.08, lon: 72.88, temp: 29, cond: "Sunny" },
    { city: "Bengaluru", region: "South", lat: 12.97, lon: 77.59, temp: 24, cond: "Partly Cloudy" },
    { city: "Chennai", region: "South", lat: 13.08, lon: 80.27, temp: 28, cond: "Breezy" },
    { city: "Kolkata", region: "East", lat: 22.57, lon: 88.36, temp: 25, cond: "Clear" },
    { city: "Hyderabad", region: "South", lat: 17.38, lon: 78.49, temp: 26, cond: "Clear" },
    { city: "Jaipur", region: "North", lat: 26.91, lon: 75.79, temp: 23, cond: "Sunny" },
    { city: "Lucknow", region: "North", lat: 26.85, lon: 80.95, temp: 21, cond: "Clear" },
    { city: "Ahmedabad", region: "West", lat: 23.02, lon: 72.57, temp: 27, cond: "Sunny" },
    { city: "Patna", region: "East", lat: 25.59, lon: 85.14, temp: 22, cond: "Clear" },
    { city: "Chandigarh", region: "North", lat: 30.73, lon: 76.78, temp: 19, cond: "Crisp" },
    { city: "Guwahati", region: "Northeast", lat: 26.14, lon: 91.74, temp: 23, cond: "Mild" }
  ];
  let weatherTickerIdx = 0;

  function wmoCodeLabel(code) {
    if (code === 0) return "Clear Sky";
    if (code <= 3) return "Partly Cloudy";
    if (code <= 48) return "Mist / Fog";
    if (code <= 67) return "Rain";
    if (code <= 77) return "Snow";
    if (code <= 82) return "Showers";
    return "Thunderstorm";
  }

  function renderAllIndiaWeather() {
    const grid = document.getElementById("all-india-weather-grid");
    if (grid) {
      grid.innerHTML = INDIA_WEATHER_CITIES.map(
        (c) => `
        <div class="weather-city-card">
          <div class="weather-city-info">
            <strong>${escapeHTML(c.city)}</strong>
            <span>${escapeHTML(c.region)} India</span>
          </div>
          <div class="weather-city-temp">
            <strong>${escapeHTML(String(c.temp))}°C</strong>
            <span>${escapeHTML(c.cond)}</span>
          </div>
        </div>
      `
      ).join("");
    }
    const mastEl = document.getElementById("masthead-weather-live");
    if (mastEl) {
      const c = INDIA_WEATHER_CITIES[weatherTickerIdx % INDIA_WEATHER_CITIES.length];
      mastEl.textContent = `${c.city} ${c.temp}°C · ${c.cond} · View All`;
    }
  }

  async function initAllIndiaWeather() {
    setInterval(() => {
      weatherTickerIdx = (weatherTickerIdx + 1) % INDIA_WEATHER_CITIES.length;
      const mastEl = document.getElementById("masthead-weather-live");
      if (mastEl) {
        const c = INDIA_WEATHER_CITIES[weatherTickerIdx];
        mastEl.textContent = `${c.city} ${c.temp}°C · ${c.cond} · View All`;
      }
    }, 3500);

    try {
      const lats = INDIA_WEATHER_CITIES.map((c) => c.lat).join(",");
      const lons = INDIA_WEATHER_CITIES.map((c) => c.lon).join(",");
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,weather_code&timezone=Asia%2FKolkata`
      );
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : [data];
      list.forEach((entry, i) => {
        if (entry?.current && INDIA_WEATHER_CITIES[i]) {
          INDIA_WEATHER_CITIES[i].temp = Math.round(entry.current.temperature_2m);
          INDIA_WEATHER_CITIES[i].cond = wmoCodeLabel(entry.current.weather_code);
        }
      });
      const meta = document.getElementById("weather-updated-meta");
      if (meta) {
        const nowStr = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
        meta.textContent = `Live IMD / Open-Meteo Telemetry · Updated ${nowStr} IST`;
      }
      renderAllIndiaWeather();
    } catch {
      // Keep fallback city readings cleanly
    }
  }

  // ========================================================
  // LIVE AUTO-SYNC (GOOGLE NEWS + INDEPENDENT INDIAN FEEDS)
  // ========================================================
  function isHttpOrigin() {
    return window.location.protocol === "http:" || window.location.protocol === "https:";
  }

  function initAutoNewsSync() {
    if (!isHttpOrigin()) {
      state.syncMeta.mode = "offline";
      renderSyncStatus();
      renderTrendingTopics();
      return;
    }

    fetchLiveNews(false);
    // Poll server every 60 seconds so new scheduled sync posts appear automatically
    setInterval(() => fetchLiveNews(false, true), 60 * 1000);
  }

  function applyLivePayload(payload, forceRefresh, sourceLabel = "feeds") {
    const userStories = state.articles.filter((a) => a.isUserSubmitted);
    const existingComments = new Map(state.articles.map((a) => [a.id, a.comments || []]));
    const liveList = payload.articles.map((art) => ({
      ...art,
      comments: existingComments.get(art.id) || art.comments || []
    }));

    const hasLiveOpinion = liveList.some((a) => a.category === "Opinion");
    const presentLangs = new Set(liveList.map((a) => a.language || (a.category === "Hindi" ? "Hindi" : "English")));
    const fallbackOpinions = hasLiveOpinion
      ? []
      : window.INITIAL_ARTICLES.filter((a) => a.category === "Opinion");
    const fallbackRegional = window.INITIAL_ARTICLES.filter((a) => {
      const lang = a.language || (a.category === "Hindi" ? "Hindi" : "English");
      return lang !== "English" && !presentLangs.has(lang);
    });

    state.articles = [...userStories, ...liveList, ...fallbackRegional, ...fallbackOpinions];
    saveJSON(STORAGE_KEYS.ARTICLES, state.articles);
    state.trendingTopics = payload.trendingTopics || [];
    state.syncMeta = {
      mode: "live",
      lastUpdated: payload.meta?.lastUpdated || payload.lastUpdated || new Date().toISOString(),
      syncIntervalMinutes: payload.meta?.syncIntervalMinutes || 15,
      activeSources: payload.meta?.activeSources || payload.activeSources || []
    };
    const intervalSelect = document.getElementById("sync-interval-select");
    if (intervalSelect) intervalSelect.value = String(state.syncMeta.syncIntervalMinutes);
    renderAll();
    if (forceRefresh) {
      const count = state.syncMeta.activeSources.length || 1;
      showToast(`Synced ${liveList.length} live stories from ${count} ${sourceLabel}`);
    }
  }

  function buildInHouseClientReport(title, cleanDesc, category, isHindi, language) {
    if (isHindi || language === "Hindi") {
      return [
        `नई दिल्ली / मुंबई — ${title}। ${cleanDesc}`,
        `द वार्तामंडला हिंदी डेस्क के अनुसार, इस घटनाक्रम का सीधा प्रभाव संबंधित नीतिगत, आर्थिक और क्षेत्रीय प्राथमिकताओं पर पड़ रहा है। स्थानीय प्रशासन और विशेषज्ञ स्थिति की लगातार समीक्षा कर रहे हैं।`,
        `इस विषय से जुड़े प्रमुख बिंदुओं में पारदर्शिता, समयबद्ध क्रियान्वयन और आम नागरिकों व बाजार पर पड़ने वाला प्रभाव शामिल है। आगे के चरणों पर हमारी संपादकीय टीम की नजर बनी हुई है।`
      ];
    }
    if (language && language !== "English") {
      return [
        `${title} — ${cleanDesc}`,
        `The VartaMandala ${language} Regional Desk is tracking this development across state and national channels, highlighting its regional policy, economic, and civic impact.`,
        `Verified updates and regional highlights from this ${language} edition are compiled directly on The VartaMandala so readers can follow all Indian languages in one place.`
      ];
    }
    return [
      `NEW DELHI — ${cleanDesc}`,
      `According to The VartaMandala editorial brief on "${title}", industry and policy observers across India are tracking key execution milestones and regional developments closely.`,
      `The VartaMandala News Desk continues to monitor verified official updates and brings complete, self-contained reporting directly to readers on this platform.`
    ];
  }

  async function fetchClientRssFallback() {
    const publicFeeds = [
      { name: "Google News India", type: "Google News", cat: "India", lang: "English", region: "All India", url: "https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en" },
      { name: "Google News Hindi", type: "Google News", cat: "Hindi", lang: "Hindi", region: "All India", isHindi: true, url: "https://news.google.com/rss?hl=hi&gl=IN&ceid=IN:hi" },
      { name: "Google News Bengali", type: "Google News", cat: "India", lang: "Bengali", region: "East & NE", url: "https://news.google.com/rss?hl=bn&gl=IN&ceid=IN:bn" },
      { name: "Google News Marathi", type: "Google News", cat: "India", lang: "Marathi", region: "West", url: "https://news.google.com/rss?hl=mr&gl=IN&ceid=IN:mr" },
      { name: "Google News Tamil", type: "Google News", cat: "India", lang: "Tamil", region: "South", url: "https://news.google.com/rss?hl=ta&gl=IN&ceid=IN:ta" },
      { name: "Google News Telugu", type: "Google News", cat: "India", lang: "Telugu", region: "South", url: "https://news.google.com/rss?hl=te&gl=IN&ceid=IN:te" },
      { name: "Google News Gujarati", type: "Google News", cat: "India", lang: "Gujarati", region: "West", url: "https://news.google.com/rss?hl=gu&gl=IN&ceid=IN:gu" },
      { name: "Google News Kannada", type: "Google News", cat: "India", lang: "Kannada", region: "South", url: "https://news.google.com/rss?hl=kn&gl=IN&ceid=IN:kn" },
      { name: "Google News Malayalam", type: "Google News", cat: "India", lang: "Malayalam", region: "South", url: "https://news.google.com/rss?hl=ml&gl=IN&ceid=IN:ml" },
      { name: "Google News Punjabi", type: "Google News", cat: "India", lang: "Punjabi", region: "North", url: "https://news.google.com/rss?hl=pa&gl=IN&ceid=IN:pa" },
      { name: "Google News Urdu", type: "Google News", cat: "India", lang: "Urdu", region: "All India", url: "https://news.google.com/rss?hl=ur&gl=IN&ceid=IN:ur" },
      { name: "BBC News Hindi", type: "Indian Press", cat: "Hindi", lang: "Hindi", region: "All India", isHindi: true, url: "https://feeds.bbci.co.uk/hindi/rss.xml" },
      { name: "The Hindu", type: "Indian Press", cat: "India", lang: "English", region: "South", url: "https://www.thehindu.com/news/national/feeder/default.rss" },
      { name: "Mint", type: "Indian Press", cat: "Business", lang: "English", region: "All India", url: "https://www.livemint.com/rss/news" }
    ];
    const results = await Promise.allSettled(
      publicFeeds.map(async (f) => {
        const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(f.url)}`);
        if (!res.ok) throw new Error("RSS2JSON error");
        const data = await res.json();
        if (data.status !== "ok" || !Array.isArray(data.items)) throw new Error("Empty feed");
        return { feed: f, items: data.items.slice(0, 6) };
      })
    );
    const articles = [];
    const activeSources = [];
    const seen = new Set();
    const palettes = {
      India: ["#0f172a", "#1e3a5f", "#f97316"],
      Hindi: ["#7c2d12", "#c2410c", "#fb923c"],
      Business: ["#14532d", "#166534", "#4ade80"],
      Technology: ["#1e1b4b", "#312e81", "#a78bfa"],
      Politics: ["#450a0a", "#7f1d1d", "#f87171"],
      Sports: ["#0c4a6e", "#0369a1", "#38bdf8"]
    };
    results.forEach((r) => {
      if (r.status !== "fulfilled") return;
      const { feed, items } = r.value;
      activeSources.push({ name: feed.name, sourceType: feed.type, count: items.length });
      items.forEach((item, idx) => {
        const cleanTitle = String(item.title || "").replace(/\s+-\s+[^-]+$/, "").trim();
        const key = cleanTitle.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim().slice(0, 52);
        if (!key || seen.has(key)) return;
        seen.add(key);
        const language = feed.lang || (Boolean(feed.isHindi) ? "Hindi" : "English");
        const isHindi = language === "Hindi";
        const cat = isHindi ? "Hindi" : feed.cat;
        let cleanDesc = String(item.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
        if (cleanDesc.startsWith(cleanTitle)) cleanDesc = cleanDesc.slice(cleanTitle.length).trim();
        if (!cleanDesc || cleanDesc.length < 20) {
          cleanDesc = isHindi
            ? `${cleanTitle} से जुड़ा ताज़ा समाचार विवरण द वार्तामंडला हिंदी डेस्क पर पढ़ें।`
            : `${cleanTitle} — All-India ${language} Desk report on The VartaMandala.`;
        }
        cleanDesc = cleanDesc.slice(0, 235);
        const ts = item.pubDate ? Date.parse(item.pubDate) : Date.now();
        articles.push({
          id: `web-${feed.type}-${language}-${articles.length}-${idx}`,
          category: cat,
          language,
          region: feed.region || "All India",
          title: cleanTitle || item.title,
          deck: cleanDesc,
          author: isHindi ? "द वार्तामंडला हिंदी डेस्क" : `The VartaMandala ${language} Desk`,
          role: `${feed.name} Reference · ${language} · ${feed.region || "All India"}`,
          sourceName: feed.name,
          sourceType: feed.type,
          refUrl: item.link || "",
          imageUrl: item.thumbnail || "",
          publishedAt: "Today",
          timestamp: Number.isFinite(ts) ? ts : Date.now(),
          readTime: "3 min read",
          isLiveFeed: true,
          isTrending: true,
          isBreaking: idx < 2,
          views: 35000 - articles.length * 350,
          palette: palettes[cat] || palettes.India,
          motif: "grid",
          paragraphs: buildInHouseClientReport(cleanTitle || item.title, cleanDesc, cat, isHindi, language),
          comments: []
        });
      });
    });
    if (!articles.length) return null;
    articles.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    const eng = articles.filter((a) => (a.language || "English") === "English");
    const hin = articles.filter((a) => a.language === "Hindi" || a.category === "Hindi");
    const reg = articles.filter((a) => a.language && a.language !== "English" && a.language !== "Hindi");
    const mixed = [];
    let ei = 0;
    let hi = 0;
    let ri = 0;
    while (ei < eng.length || hi < hin.length || ri < reg.length) {
      if (ei < eng.length) mixed.push(eng[ei++]);
      if (hi < hin.length) mixed.push(hin[hi++]);
      if (ri < reg.length) mixed.push(reg[ri++]);
      if (ei < eng.length) mixed.push(eng[ei++]);
    }
    const heroId = eng[0]?.id || mixed[0]?.id;
    const secIds = new Set([eng[1]?.id, hin[0]?.id, reg[0]?.id || eng[2]?.id].filter(Boolean));
    mixed.forEach((a, idx) => {
      a.trendRank = idx + 1;
      a.isHero = a.id === heroId;
      a.isSecondaryHero = secIds.has(a.id);
    });
    const stop = new Set(["India", "Indian", "Today", "After", "Report", "Says", "Over", "From", "With", "Amid", "News"]);
    const counts = new Map();
    articles.slice(0, 30).forEach((a) => {
      (a.title.match(/\b[A-Z][a-zA-Z0-9-]{2,}\b/g) || []).forEach((w) => {
        if (!stop.has(w)) counts.set(w, (counts.get(w) || 0) + 1);
      });
    });
    const trendingTopics = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([topic, count]) => ({ topic, count }));
    return {
      articles: mixed,
      trendingTopics,
      meta: { lastUpdated: new Date().toISOString(), syncIntervalMinutes: state.syncMeta.syncIntervalMinutes || 15, activeSources }
    };
  }

  async function fetchLiveNews(forceRefresh = false, silent = false) {
    if (!isHttpOrigin()) {
      showToast('Start "node server.js" or open the deployed GitHub Pages link for live Google & Indian RSS sync');
      return;
    }

    const statusLabel = document.getElementById("autosync-status-text");
    if (statusLabel && !silent) statusLabel.textContent = "Refreshing wires...";

    try {
      const endpoint = forceRefresh ? "/api/news/refresh" : "/api/news";
      const res = await fetch(endpoint, { method: forceRefresh ? "POST" : "GET" });
      if (res.ok) {
        const payload = await res.json();
        if (Array.isArray(payload.articles) && payload.articles.length > 0) {
          applyLivePayload(payload, forceRefresh, "feeds");
          return;
        }
      }
    } catch {
      // Static host (e.g., GitHub Pages) has no /api/news endpoint — fall through to static JSON / RSS2JSON
    }

    // Static Host Mode (GitHub Pages): load live-news.json immediately and also refresh live web feeds
    try {
      let loadedStatic = false;
      if (!forceRefresh) {
        const staticRes = await fetch(`./live-news.json?t=${Date.now()}`);
        if (staticRes.ok) {
          const staticPayload = await staticRes.json();
          if (Array.isArray(staticPayload.articles) && staticPayload.articles.length > 0) {
            applyLivePayload(staticPayload, false, "GitHub auto-sync feeds");
            loadedStatic = true;
          }
        }
      }
      const lastTs = state.syncMeta.lastUpdated ? Date.parse(state.syncMeta.lastUpdated) : 0;
      const intervalMs = (state.syncMeta.syncIntervalMinutes || 15) * 60 * 1000;
      if (forceRefresh || !lastTs || Date.now() - lastTs >= intervalMs) {
        const liveRss = await fetchClientRssFallback();
        if (liveRss) {
          applyLivePayload(liveRss, forceRefresh, "Google & Indian live feeds");
          return;
        }
      }
      if (loadedStatic) return;
    } catch {
      // Ignore static fetch errors
    }

    state.syncMeta.mode = "offline";
    renderSyncStatus();
    renderTrendingTopics();
    if (forceRefresh) {
      showToast("Upstream feeds unreachable right now — showing cached India edition");
    }
  }

  function renderSyncStatus() {
    const text = document.getElementById("autosync-status-text");
    if (!text) return;

    if (state.syncMeta.mode === "live") {
      const timeStr = state.syncMeta.lastUpdated
        ? new Date(state.syncMeta.lastUpdated).toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit"
          })
        : "just now";
      const srcCount = state.syncMeta.activeSources?.length || 0;
      text.textContent = `Updated ${timeStr} IST · ${srcCount} India feeds`;
    } else if (state.syncMeta.mode === "connecting") {
      text.textContent = "Updating India wire...";
    } else {
      text.textContent = isHttpOrigin()
        ? "Cached India edition"
        : 'Local preview · Run "node server.js" for live RSS';
    }
  }

  function renderTrendingTopics() {
    const container = document.getElementById("trending-topics-list");
    if (!container) return;

    let topics = state.trendingTopics;
    if (!topics || !topics.length) {
      topics = [
        { topic: "India" },
        { topic: "UPI" },
        { topic: "Bengaluru" },
        { topic: "RBI" },
        { topic: "ISRO" },
        { topic: "IPL" },
        { topic: "Parliament" },
        { topic: "Solar" }
      ];
    }

    const activeQ = state.searchQuery.trim().toLowerCase();
    container.innerHTML = topics
      .map((t) => {
        const isActive = activeQ === t.topic.toLowerCase();
        return `<button type="button" class="topic-chip ${isActive ? "active" : ""}" data-topic="${escapeHTML(t.topic)}">#${escapeHTML(t.topic)}</button>`;
      })
      .join("");
  }

  window.handleVisualFallback = function handleVisualFallback(img) {
    if (!img || !img.parentElement) return;
    const parent = img.parentElement;
    if (parent.classList.contains("card-left")) {
      const title = img.alt || "";
      const cat = img.dataset.cat || "India";
      img.outerHTML = `<div class="card-left-plate"><span class="plate-kicker">${escapeHTML(cat)}</span><div class="plate-headline">${escapeHTML(title)}</div></div>`;
      return;
    }
    if (parent.id === "reader-hero-visual") {
      parent.classList.add("hidden");
      return;
    }
    parent.remove();
  };

  function renderArticleVisual(art) {
    if (!art.imageUrl) return "";
    return `<img src="${escapeHTML(art.imageUrl)}" alt="${escapeHTML(art.title)}" loading="lazy" data-cat="${escapeHTML(art.category || "India")}" onerror="window.handleVisualFallback(this)" />`;
  }

  // ========================================================
  // NEWS RENDERING & FILTERING
  // ========================================================
  function getFilteredArticles() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.articles.filter((art) => {
      const artLang = art.language || (art.category === "Hindi" ? "Hindi" : "English");
      const matchesCat = state.category === "All" || art.category === state.category;
      const matchesLang = state.languageFilter === "All" || artLang === state.languageFilter;
      const matchesSource =
        state.sourceFilter === "All" ||
        art.sourceType === state.sourceFilter ||
        (!art.sourceType && state.sourceFilter === "All");
      const matchesRegion =
        state.regionFilter === "All" ||
        (art.region || "All India") === state.regionFilter;
      const matchesSearch =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.deck.toLowerCase().includes(q) ||
        art.author.toLowerCase().includes(q) ||
        artLang.toLowerCase().includes(q) ||
        (art.sourceName || "").toLowerCase().includes(q) ||
        (art.region || "").toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q);
      return matchesCat && matchesLang && matchesSource && matchesRegion && matchesSearch;
    });
  }

  function renderHero() {
    const heroSection = document.getElementById("hero-section");
    const filterBar = document.getElementById("filter-status-bar");
    const isDefaultFrontPage =
      state.category === "All" &&
      state.languageFilter === "All" &&
      state.sourceFilter === "All" &&
      state.regionFilter === "All" &&
      !state.searchQuery.trim();

    if (!isDefaultFrontPage) {
      heroSection.classList.add("hidden");
      filterBar.classList.remove("hidden");
      const count = getFilteredArticles().length;
      const parts = [];
      if (state.category !== "All") parts.push(`Section: ${state.category}`);
      if (state.languageFilter !== "All") parts.push(`Language: ${state.languageFilter}`);
      if (state.regionFilter !== "All") parts.push(`Region: ${state.regionFilter}`);
      if (state.sourceFilter !== "All") parts.push(`Wire: ${state.sourceFilter}`);
      if (state.searchQuery.trim()) parts.push(`Search: "${state.searchQuery.trim()}"`);
      document.getElementById("filter-status-text").textContent = `${parts.join(" · ")} (${count} ${count === 1 ? "story" : "stories"})`;
      return;
    }

    heroSection.classList.remove("hidden");
    filterBar.classList.add("hidden");

    const lead =
      state.articles.find((a) => a.isHero && a.imageUrl) ||
      state.articles.find((a) => a.imageUrl) ||
      state.articles.find((a) => a.isHero) ||
      state.articles[0];
    const secondaries = state.articles.filter((a) => a.id !== lead.id && a.isSecondaryHero).slice(0, 3);

    const leadSaved = state.savedIds.includes(lead.id);
    const leadVisualHtml = lead.imageUrl ? `<div class="hero-visual">${renderArticleVisual(lead)}</div>` : "";
    document.getElementById("hero-lead-container").innerHTML = `
      <article class="hero-lead-card" data-article-id="${lead.id}">
        ${leadVisualHtml}
        <div class="story-kicker">
          <span class="story-cat-label">${escapeHTML(lead.category)}</span>
          ${lead.sourceName ? `<span>· ${escapeHTML(lead.sourceName)}</span>` : ""}
        </div>
        <h1>${escapeHTML(lead.title)}</h1>
        <p class="story-deck">${escapeHTML(lead.deck)}</p>
        <div class="story-meta">
          <span>${escapeHTML(lead.author)} · ${escapeHTML(lead.publishedAt)}</span>
          <button type="button" class="save-mini-btn ${leadSaved ? "saved" : ""}" data-save-id="${lead.id}">
            ${leadSaved ? "Saved ✓" : "Save"}
          </button>
        </div>
      </article>
    `;

    document.getElementById("hero-secondary-container").innerHTML = secondaries
      .map((art) => {
        const isSaved = state.savedIds.includes(art.id);
        const artLang = art.language || (art.category === "Hindi" ? "Hindi" : "English");
        return `
          <article class="secondary-card" data-article-id="${art.id}">
            <div class="story-kicker">
              <span class="story-cat-label">${escapeHTML(art.category)}</span>
              ${artLang !== "English" ? `<span>· ${escapeHTML(artLang)}</span>` : ""}
              ${art.sourceName ? `<span>· ${escapeHTML(art.sourceName)}</span>` : ""}
            </div>
            <h3>${escapeHTML(art.title)}</h3>
            <p>${escapeHTML(art.deck)}</p>
            <div class="story-meta">
              <span>${escapeHTML(art.publishedAt)}</span>
              <button type="button" class="save-mini-btn ${isSaved ? "saved" : ""}" data-save-id="${art.id}">
                ${isSaved ? "Saved ✓" : "Save"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function updateVoiceCarouselControls() {
    const track = document.getElementById("voice-carousel-track");
    const dotsWrap = document.getElementById("voice-carousel-dots");
    const prevBtn = document.getElementById("voice-prev-btn");
    const nextBtn = document.getElementById("voice-next-btn");
    if (!track || !dotsWrap || !prevBtn || !nextBtn) return;

    const cards = track.querySelectorAll(".story-card");
    if (!cards.length) return;
    const cardWidth = cards[0].offsetWidth + 20;
    const activeIdx = Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / Math.max(1, cardWidth))));

    dotsWrap.querySelectorAll(".dot").forEach((d, idx) => {
      d.classList.toggle("active", idx === activeIdx);
    });
    prevBtn.classList.toggle("disabled", track.scrollLeft <= 8);
    nextBtn.classList.toggle("disabled", track.scrollLeft + track.clientWidth >= track.scrollWidth - 8);
  }

  function renderVoiceCarousel() {
    const section = document.getElementById("voice-carousel-section");
    const track = document.getElementById("voice-carousel-track");
    const dotsWrap = document.getElementById("voice-carousel-dots");
    if (!section || !track || !dotsWrap) return;

    const isDefaultFrontPage =
      state.category === "All" &&
      state.languageFilter === "All" &&
      state.sourceFilter === "All" &&
      state.regionFilter === "All" &&
      !state.searchQuery.trim();

    if (!isDefaultFrontPage) {
      section.classList.add("hidden");
      return;
    }

    const withPhotos = state.articles.filter((a) => a.imageUrl && !a.isHero);
    const opinionsAndCulture = state.articles.filter((a) => (a.category === "Opinion" || a.category === "Culture") && !a.isHero);
    const pool = [];
    const seen = new Set();
    [...withPhotos, ...opinionsAndCulture, ...state.articles].forEach((a) => {
      if (!seen.has(a.id) && pool.length < 6) {
        seen.add(a.id);
        pool.push(a);
      }
    });

    if (!pool.length) {
      section.classList.add("hidden");
      return;
    }

    section.classList.remove("hidden");
    track.innerHTML = pool
      .map((art) => {
        const mediaHtml = art.imageUrl
          ? `<img src="${escapeHTML(art.imageUrl)}" alt="${escapeHTML(art.title)}" loading="lazy" data-cat="${escapeHTML(art.category)}" onerror="window.handleVisualFallback(this)" />`
          : `<div class="card-left-plate"><span class="plate-kicker">${escapeHTML(art.category)}</span><div class="plate-headline">${escapeHTML(art.title)}</div></div>`;

        const subtitleRole = art.role && !art.role.includes("Reference") ? `<span>(${escapeHTML(art.role)})</span>` : "";
        const sourceTag = art.sourceName ? `${escapeHTML(art.sourceName)}:` : "TVM Desk:";
        const pubText = art.publishedAt === "Today" || !art.publishedAt ? new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : art.publishedAt;

        return `
          <article class="story-card" data-article-id="${art.id}">
            <div class="card-left">
              ${mediaHtml}
              <h3 class="card-title">${escapeHTML(art.title)}</h3>
              <p class="card-subtitle">${escapeHTML(art.author)} ${subtitleRole}</p>
            </div>
            <div class="card-right">
              <div class="card-meta">
                <span>${sourceTag}</span>
                <span>Published on: ${escapeHTML(pubText)}</span>
              </div>
              <p class="card-excerpt">${escapeHTML(art.deck)}</p>
            </div>
          </article>
        `;
      })
      .join("");

    dotsWrap.innerHTML = pool
      .map((_, idx) => `<button type="button" class="dot ${idx === 0 ? "active" : ""}" data-slide-idx="${idx}" aria-label="Slide ${idx + 1}"></button>`)
      .join("");

    track.scrollLeft = 0;
    updateVoiceCarouselControls();
  }

  function renderFeed() {
    const grid = document.getElementById("news-feed-grid");
    const isDefaultFrontPage =
      state.category === "All" &&
      state.languageFilter === "All" &&
      state.sourceFilter === "All" &&
      state.regionFilter === "All" &&
      !state.searchQuery.trim();
    let list = getFilteredArticles();

    if (isDefaultFrontPage) {
      const heroIds = new Set();
      const lead =
        state.articles.find((a) => a.isHero && a.imageUrl) ||
        state.articles.find((a) => a.imageUrl) ||
        state.articles.find((a) => a.isHero) ||
        state.articles[0];
      if (lead) heroIds.add(lead.id);
      state.articles.filter((a) => a.isSecondaryHero).slice(0, 3).forEach((a) => heroIds.add(a.id));
      list = list.filter((a) => !heroIds.has(a.id) && a.category !== "Opinion");
    }

    document.getElementById("feed-section-title").textContent =
      state.category === "All" ? "Latest Dispatches" : `${state.category} Dispatches`;
    document.getElementById("article-count-label").textContent = `${list.length} stories`;

    if (list.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 32px; text-align: center; border: 1px solid var(--border); border-radius: 12px; background: var(--card-bg);">
          <p style="margin: 0 0 10px;">No dispatches matched your current filter.</p>
          <button type="button" class="btn btn-outline btn-sm" id="inline-reset-filter">Show All Stories</button>
        </div>
      `;
      const btn = document.getElementById("inline-reset-filter");
      if (btn) btn.addEventListener("click", resetFilters);
      return;
    }

    const cells = [];
    list.forEach((art, idx) => {
      if (idx === 2 || (list.length <= 2 && idx === list.length - 1)) {
        cells.push(`
          <div class="native-ad-grid-cell">
            <div class="ad-slot ad-slot-native" data-slot-id="native-infeed"></div>
          </div>
        `);
      }

      const isSaved = state.savedIds.includes(art.id);
      const artLang = art.language || (art.category === "Hindi" ? "Hindi" : "English");
      const visualBlock = art.imageUrl ? `<div class="card-visual">${renderArticleVisual(art)}</div>` : "";
      cells.push(`
        <article class="feed-card" data-article-id="${art.id}">
          ${visualBlock}
          <div class="feed-card-body">
            <div class="story-kicker">
              <span class="story-cat-label">${escapeHTML(art.category)}</span>
              ${artLang !== "English" ? `<span>· ${escapeHTML(artLang)}</span>` : ""}
              ${art.sourceName ? `<span>· ${escapeHTML(art.sourceName)}</span>` : ""}
            </div>
            <h3>${escapeHTML(art.title)}</h3>
            <p>${escapeHTML(art.deck)}</p>
            <div class="story-meta">
              <span>${escapeHTML(art.author)} · ${escapeHTML(art.publishedAt)}</span>
              <button type="button" class="save-mini-btn ${isSaved ? "saved" : ""}" data-save-id="${art.id}">
                ${isSaved ? "Saved ✓" : "Save"}
              </button>
            </div>
          </div>
        </article>
      `);
    });

    grid.innerHTML = cells.join("");
  }

  function renderOpinion() {
    const strip = document.getElementById("opinion-strip");
    if (state.category !== "All" || state.searchQuery.trim()) {
      strip.classList.add("hidden");
      return;
    }
    strip.classList.remove("hidden");
    const opinions = state.articles.filter((a) => a.category === "Opinion").slice(0, 3);
    document.getElementById("opinion-grid").innerHTML = opinions
      .map(
        (art) => `
      <article class="opinion-card" data-article-id="${art.id}">
        <span class="opinion-author">${escapeHTML(art.author)} · ${escapeHTML(art.role || "Columnist")}</span>
        <h3>${escapeHTML(art.title)}</h3>
        <p>${escapeHTML(art.deck)}</p>
      </article>
    `
      )
      .join("");
  }

  function renderNewspaperDirectory() {
    const grid = document.getElementById("newspaper-directory-grid");
    if (!grid || !Array.isArray(window.INDIAN_NEWSPAPERS)) return;
    grid.innerHTML = window.INDIAN_NEWSPAPERS.map(
      (paper) => `
      <a class="directory-card" href="${escapeHTML(paper.url)}" target="_blank" rel="noopener noreferrer">
        <strong>${escapeHTML(paper.name)} ↗</strong>
        <span>${escapeHTML(paper.tag)}</span>
        <em>${escapeHTML(paper.region)}</em>
      </a>
    `
    ).join("");
  }

  function renderTrending() {
    const top = [...state.articles].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);
    document.getElementById("trending-list").innerHTML = top
      .map(
        (art, i) => `
      <li class="trending-item" data-article-id="${art.id}">
        <span class="trending-num">0${i + 1}</span>
        <div>
          <div class="trending-title">${escapeHTML(art.title)}</div>
          <div class="story-meta" style="margin-top:3px;"><span>${escapeHTML(art.category)} · ${Math.round((art.views || 1000) / 1000)}k reads</span></div>
        </div>
      </li>
    `
      )
      .join("");
  }

  // Breaking Ticker
  function getBreakingList() {
    const breaking = state.articles.filter((a) => a.isBreaking);
    return breaking.length ? breaking : state.articles.slice(0, 3);
  }

  function renderTickerHeadline() {
    const items = getBreakingList();
    const current = items[state.tickerIndex % items.length];
    const btn = document.getElementById("breaking-headline-btn");
    btn.textContent = `${current.category.toUpperCase()}: ${current.title}`;
    btn.dataset.articleId = current.id;
  }

  function startBreakingTicker() {
    setInterval(() => {
      state.tickerIndex = (state.tickerIndex + 1) % getBreakingList().length;
      renderTickerHeadline();
    }, 6500);
  }

  // ========================================================
  // ARTICLE READER MODAL
  // ========================================================
  function ensureFullArticleParagraphs(art) {
    const existing = Array.isArray(art.paragraphs) ? art.paragraphs.filter(Boolean) : [];
    if (existing.length >= 3) return existing;
    const isHindi = art.category === "Hindi" || /[\u0900-\u097F]/.test(art.title || "");
    const baseText = existing[0] || art.deck || art.title;
    return buildInHouseClientReport(art.title, baseText, art.category, isHindi);
  }

  function openArticle(articleId) {
    const art = state.articles.find((a) => a.id === articleId);
    if (!art) {
      showToast("Story is refreshing — please select a headline again.");
      return;
    }

    state.activeArticleId = art.id;
    art.views = (art.views || 0) + 1;
    saveJSON(STORAGE_KEYS.ARTICLES, state.articles);

    const catEl = document.getElementById("reader-category");
    const titleEl = document.getElementById("reader-title");
    const deckEl = document.getElementById("reader-deck");
    const metaEl = document.getElementById("reader-meta");
    const visualEl = document.getElementById("reader-hero-visual");
    const topEl = document.getElementById("reader-content-top");
    const bottomEl = document.getElementById("reader-content-bottom");

    if (catEl) catEl.textContent = art.category === "Hindi" ? "हिंदी न्यूज़ · Hindi" : art.category;
    if (titleEl) titleEl.textContent = art.title;
    if (deckEl) deckEl.textContent = art.deck || "";
    if (metaEl) {
      metaEl.innerHTML = `By <strong>${escapeHTML(art.author || "The VartaMandala Desk")}</strong> (${escapeHTML(art.role || "Staff Bureau")}) · ${escapeHTML(art.publishedAt || "Today")} · ${escapeHTML(art.readTime || "3 min read")}`;
    }
    if (visualEl) {
      if (art.imageUrl) {
        visualEl.classList.remove("hidden");
        visualEl.innerHTML = renderArticleVisual(art);
      } else {
        visualEl.classList.add("hidden");
        visualEl.innerHTML = "";
      }
    }

    const paragraphs = ensureFullArticleParagraphs(art);
    const splitIdx = Math.max(1, Math.ceil(paragraphs.length / 2));
    if (topEl) {
      topEl.innerHTML = paragraphs
        .slice(0, splitIdx)
        .map((p) => `<p>${escapeHTML(p)}</p>`)
        .join("");
    }
    if (bottomEl) {
      bottomEl.innerHTML = paragraphs
        .slice(splitIdx)
        .map((p) => `<p>${escapeHTML(p)}</p>`)
        .join("");
    }

    const refEl = document.getElementById("reader-reference-note");
    if (refEl) {
      const refName = art.sourceName || "VartaMandala Newsroom";
      const refRegion = art.region || "All India";
      if (art.refUrl && /^https?:\/\//i.test(art.refUrl)) {
        refEl.innerHTML = `
          <span><strong>Reference Attribution:</strong> Topic tracked across <strong>${escapeHTML(refName)}</strong> (${escapeHTML(refRegion)}) &amp; All-India wire.</span>
          <a href="${escapeHTML(art.refUrl)}" target="_blank" rel="noopener noreferrer" class="text-link">Reference Link (${escapeHTML(refName)}) ↗</a>
        `;
      } else {
        refEl.innerHTML = `<span><strong>Editorial Reference:</strong> ${escapeHTML(refName)} · Region: ${escapeHTML(refRegion)}</span>`;
      }
      refEl.classList.remove("hidden");
    }

    updateReaderFont();
    updateReaderSaveBtn();
    renderComments(art);
    renderAllAdSlots();
    trackSlotImpression("in-article");

    openModal("article-modal");
    const sheet = document.querySelector("#article-modal .modal-sheet");
    if (sheet) sheet.scrollTop = 0;
  }

  function updateReaderFont() {
    document.querySelectorAll(".reader-prose").forEach((el) => {
      el.style.setProperty("--reader-size", `${state.readerFontSize}px`);
    });
  }

  function updateReaderSaveBtn() {
    const btn = document.getElementById("reader-save-btn");
    const saved = state.savedIds.includes(state.activeArticleId);
    btn.textContent = saved ? "Saved ✓" : "Save";
  }

  function renderComments(art) {
    const comments = art.comments || [];
    document.getElementById("comment-count").textContent = comments.length;
    const listEl = document.getElementById("comments-list");
    if (!comments.length) {
      listEl.innerHTML = `<p style="color:var(--ink-muted); font-size:13px;">No reader comments yet. Be the first to weigh in.</p>`;
      return;
    }
    listEl.innerHTML = comments
      .map(
        (c) => `
      <div class="comment-item">
        <div class="comment-head"><strong>${escapeHTML(c.author)}</strong><span>${escapeHTML(c.time)}</span></div>
        <div>${escapeHTML(c.text)}</div>
      </div>
    `
      )
      .join("");
  }

  // Saved Stories
  function toggleSaveArticle(articleId) {
    const idx = state.savedIds.indexOf(articleId);
    if (idx === -1) {
      state.savedIds.push(articleId);
      showToast("Saved to your reading list");
    } else {
      state.savedIds.splice(idx, 1);
      showToast("Removed from saved list");
    }
    saveJSON(STORAGE_KEYS.SAVED, state.savedIds);
    renderSavedCount();
    renderHero();
    renderFeed();
    renderAllAdSlots();
    if (state.activeArticleId === articleId) updateReaderSaveBtn();
  }

  function renderSavedCount() {
    document.getElementById("saved-count").textContent = state.savedIds.length;
  }

  function openSavedDrawer() {
    const container = document.getElementById("saved-list-container");
    const items = state.articles.filter((a) => state.savedIds.includes(a.id));
    if (!items.length) {
      container.innerHTML = `<p style="color:var(--ink-muted);">You haven't saved any dispatches yet. Click "Save" on any story to keep it here.</p>`;
    } else {
      container.innerHTML = items
        .map(
          (art) => `
        <div class="saved-item">
          <div class="saved-item-info" data-open-saved="${art.id}">
            <span class="story-kicker">${escapeHTML(art.category)}</span>
            <h4>${escapeHTML(art.title)}</h4>
            <span>${escapeHTML(art.author)} · ${escapeHTML(art.readTime)}</span>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-remove-saved="${art.id}">Remove</button>
        </div>
      `
        )
        .join("");
    }
    openModal("saved-modal");
  }

  // ========================================================
  // AD SPACE SYSTEM
  // ========================================================
  function buildAdMarkup(slotSpec, campaign) {
    const isHorizontal = slotSpec.layout === "horizontal";

    if (isHorizontal) {
      return `
        <div class="ad-creative ad-layout-horizontal">
          <span class="ad-label-pill">${escapeHTML(campaign.badge || "ADVERTISEMENT")}</span>
          <div class="ad-h-left">
            <div class="ad-thumb-monogram" aria-hidden="true">TVM</div>
            <div class="ad-text-group">
              <div class="ad-sponsor-name">${escapeHTML(campaign.sponsor)}</div>
              <div class="ad-headline">${escapeHTML(campaign.headline)}</div>
              <p class="ad-copy">${escapeHTML(campaign.copy)}</p>
            </div>
          </div>
          <button type="button" class="ad-cta-btn" data-ad-click="${slotSpec.id}">${escapeHTML(campaign.cta)}</button>
        </div>
      `;
    }

    return `
      <div class="ad-creative ad-layout-vertical">
        <span class="ad-label-pill">${escapeHTML(campaign.badge || "SPONSORED")}</span>
        <div class="ad-v-body">
          <div class="ad-sponsor-name">${escapeHTML(campaign.sponsor)}</div>
          <div class="ad-headline">${escapeHTML(campaign.headline)}</div>
          <p class="ad-copy">${escapeHTML(campaign.copy)}</p>
          <button type="button" class="ad-cta-btn" data-ad-click="${slotSpec.id}">${escapeHTML(campaign.cta)}</button>
        </div>
      </div>
    `;
  }

  function renderAllAdSlots() {
    document.querySelectorAll(".ad-slot[data-slot-id]").forEach((container) => {
      const slotId = container.dataset.slotId;
      const spec = window.AD_SLOTS.find((s) => s.id === slotId);
      const campaign = state.ads[slotId] || window.DEFAULT_AD_CAMPAIGNS[slotId];
      if (!spec || !campaign) return;
      container.innerHTML = buildAdMarkup(spec, campaign);
    });
  }

  function trackInitialImpressions() {
    window.AD_SLOTS.forEach((slot) => {
      if (slot.id !== "in-article") {
        trackSlotImpression(slot.id);
      }
    });
  }

  function trackSlotImpression(slotId) {
    if (!state.ads[slotId]) return;
    state.ads[slotId].impressions = (state.ads[slotId].impressions || 0) + 1;
    saveJSON(STORAGE_KEYS.ADS, state.ads);
  }

  function handleAdClick(slotId) {
    const campaign = state.ads[slotId];
    if (!campaign) return;
    campaign.clicks = (campaign.clicks || 0) + 1;
    saveJSON(STORAGE_KEYS.ADS, state.ads);

    if (campaign.url && /^https?:\/\//i.test(campaign.url)) {
      window.open(campaign.url, "_blank", "noopener,noreferrer");
      return;
    }

    const topicEl = document.getElementById("contact-topic");
    if (topicEl) topicEl.value = "Advertisement / Sponsorship Booking";
    openModal("contact-modal");
  }

  // ========================================================
  // MODALS & EVENT BINDING
  // ========================================================
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
    if (!document.querySelector(".modal-backdrop:not(.hidden)")) {
      document.body.style.overflow = "";
    }
  }

  function resetFilters() {
    state.category = "All";
    state.languageFilter = "All";
    state.sourceFilter = "All";
    state.regionFilter = "All";
    state.searchQuery = "";
    document.getElementById("search-input").value = "";
    document.getElementById("clear-search-btn").classList.add("hidden");
    document.querySelectorAll(".cat-btn").forEach((b) => b.classList.toggle("active", b.dataset.category === "All"));
    const langSel = document.getElementById("language-filter-select");
    const regSel = document.getElementById("region-filter-select");
    const srcSel = document.getElementById("source-filter-select");
    if (langSel) langSel.value = "All";
    if (regSel) regSel.value = "All";
    if (srcSel) srcSel.value = "All";
    renderAll();
  }

  function bindEvents() {
    // Theme toggle
    document.getElementById("theme-toggle-btn").addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    // Home link
    document.getElementById("brand-home-link").addEventListener("click", (e) => {
      e.preventDefault();
      resetFilters();
    });

    // Category nav
    document.getElementById("category-list").addEventListener("click", (e) => {
      const btn = e.target.closest(".cat-btn");
      if (!btn) return;
      state.category = btn.dataset.category;
      document.querySelectorAll(".cat-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderAll();
    });

    // Footer section shortcuts
    document.getElementById("footer-sections").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-cat]");
      if (!btn) return;
      state.category = btn.dataset.cat;
      document.querySelectorAll(".cat-btn").forEach((b) => b.classList.toggle("active", b.dataset.category === state.category));
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Search
    const searchInput = document.getElementById("search-input");
    const clearSearchBtn = document.getElementById("clear-search-btn");
    searchInput.addEventListener("input", () => {
      state.searchQuery = searchInput.value;
      clearSearchBtn.classList.toggle("hidden", !state.searchQuery);
      renderAll();
    });
    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      state.searchQuery = "";
      clearSearchBtn.classList.add("hidden");
      renderAll();
    });
    document.getElementById("reset-filters-btn").addEventListener("click", resetFilters);

    // Breaking ticker controls
    document.getElementById("breaking-headline-btn").addEventListener("click", (e) => {
      if (e.currentTarget.dataset.articleId) openArticle(e.currentTarget.dataset.articleId);
    });
    document.getElementById("prev-ticker-btn").addEventListener("click", () => {
      const len = getBreakingList().length;
      state.tickerIndex = (state.tickerIndex - 1 + len) % len;
      renderTickerHeadline();
    });
    document.getElementById("next-ticker-btn").addEventListener("click", () => {
      state.tickerIndex = (state.tickerIndex + 1) % getBreakingList().length;
      renderTickerHeadline();
    });

    // Auto-Sync, Source Filter & Trending Topic Chips
    document.getElementById("sync-now-btn").addEventListener("click", () => fetchLiveNews(true));
    document.getElementById("sync-interval-select").addEventListener("change", async (e) => {
      const mins = Number(e.target.value);
      state.syncMeta.syncIntervalMinutes = mins;
      if (isHttpOrigin()) {
        try {
          await fetch("/api/news/config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ syncIntervalMinutes: mins })
          });
          showToast(`Auto-sync schedule updated to every ${mins} minutes`);
        } catch {
          // Ignore network error
        }
      }
    });
    const langSel = document.getElementById("language-filter-select");
    if (langSel) {
      langSel.addEventListener("change", (e) => {
        state.languageFilter = e.target.value;
        renderAll();
      });
    }
    const regionSel = document.getElementById("region-filter-select");
    if (regionSel) {
      regionSel.addEventListener("change", (e) => {
        state.regionFilter = e.target.value;
        renderAll();
      });
    }
    const sourceSel = document.getElementById("source-filter-select");
    if (sourceSel) {
      sourceSel.addEventListener("change", (e) => {
        state.sourceFilter = e.target.value;
        renderAll();
      });
    }

    // Voice of Conscience carousel controls
    const voiceTrack = document.getElementById("voice-carousel-track");
    const voicePrev = document.getElementById("voice-prev-btn");
    const voiceNext = document.getElementById("voice-next-btn");
    const voiceDots = document.getElementById("voice-carousel-dots");
    const voiceTrigger = document.getElementById("voice-section-trigger");

    if (voiceTrigger) {
      voiceTrigger.addEventListener("click", () => {
        state.category = "Opinion";
        document.querySelectorAll(".cat-btn").forEach((b) => b.classList.toggle("active", b.dataset.category === "Opinion"));
        renderAll();
      });
    }
    if (voiceTrack && voicePrev && voiceNext) {
      voicePrev.addEventListener("click", () => {
        const step = (voiceTrack.querySelector(".story-card")?.offsetWidth || 640) + 20;
        voiceTrack.scrollBy({ left: -step, behavior: "smooth" });
      });
      voiceNext.addEventListener("click", () => {
        const step = (voiceTrack.querySelector(".story-card")?.offsetWidth || 640) + 20;
        voiceTrack.scrollBy({ left: step, behavior: "smooth" });
      });
      voiceTrack.addEventListener("scroll", () => {
        clearTimeout(voiceTrack._st);
        voiceTrack._st = setTimeout(updateVoiceCarouselControls, 60);
      });
    }
    if (voiceTrack && voiceDots) {
      voiceDots.addEventListener("click", (e) => {
        const dot = e.target.closest(".dot");
        if (!dot) return;
        const idx = Number(dot.dataset.slideIdx || 0);
        const step = (voiceTrack.querySelector(".story-card")?.offsetWidth || 640) + 20;
        voiceTrack.scrollTo({ left: idx * step, behavior: "smooth" });
      });
    }
    document.getElementById("trending-topics-list").addEventListener("click", (e) => {
      const chip = e.target.closest(".topic-chip");
      if (!chip) return;
      const topic = chip.dataset.topic;
      if (state.searchQuery.trim().toLowerCase() === topic.toLowerCase()) {
        state.searchQuery = "";
        searchInput.value = "";
        clearSearchBtn.classList.add("hidden");
      } else {
        state.searchQuery = topic;
        searchInput.value = topic;
        clearSearchBtn.classList.remove("hidden");
      }
      renderAll();
    });

    // Delegated clicks for articles, save buttons, and ad interactions
    document.addEventListener("click", (e) => {
      const saveBtn = e.target.closest("[data-save-id]");
      if (saveBtn) {
        e.stopPropagation();
        toggleSaveArticle(saveBtn.dataset.saveId);
        return;
      }

      const adClickBtn = e.target.closest("[data-ad-click]");
      if (adClickBtn) {
        e.stopPropagation();
        handleAdClick(adClickBtn.dataset.adClick);
        return;
      }

      const openSaved = e.target.closest("[data-open-saved]");
      if (openSaved) {
        closeModal("saved-modal");
        openArticle(openSaved.dataset.openSaved);
        return;
      }

      const remSaved = e.target.closest("[data-remove-saved]");
      if (remSaved) {
        toggleSaveArticle(remSaved.dataset.removeSaved);
        openSavedDrawer();
        return;
      }

      const artCard = e.target.closest("[data-article-id]");
      if (artCard) {
        const epaperModal = document.getElementById("epaper-modal");
        if (epaperModal && !epaperModal.classList.contains("hidden") && epaperModal.contains(artCard)) {
          closeModal("epaper-modal");
        }
        openArticle(artCard.dataset.articleId);
        return;
      }

      const closeTarget = e.target.closest("[data-close-modal]");
      if (closeTarget) {
        closeModal(closeTarget.dataset.closeModal);
        return;
      }

      if (e.target.classList.contains("modal-backdrop")) {
        closeModal(e.target.id);
      }
    });

    // Escape closes top modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not(.hidden)").forEach((m) => closeModal(m.id));
      }
    });

    // Reader controls
    document.getElementById("font-inc-btn").addEventListener("click", () => {
      state.readerFontSize = Math.min(23, state.readerFontSize + 1);
      updateReaderFont();
    });
    document.getElementById("font-dec-btn").addEventListener("click", () => {
      state.readerFontSize = Math.max(14, state.readerFontSize - 1);
      updateReaderFont();
    });
    document.getElementById("reader-save-btn").addEventListener("click", () => {
      if (state.activeArticleId) toggleSaveArticle(state.activeArticleId);
    });
    document.getElementById("reader-share-btn").addEventListener("click", () => {
      const url = `${window.location.href.split("#")[0]}#${state.activeArticleId}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      showToast("Article link copied to clipboard");
    });

    // Comments
    document.getElementById("comment-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const art = state.articles.find((a) => a.id === state.activeArticleId);
      if (!art) return;
      const author = document.getElementById("comment-author").value.trim();
      const text = document.getElementById("comment-text").value.trim();
      if (!author || !text) return;
      art.comments = art.comments || [];
      art.comments.unshift({ author, time: "Just now", text });
      saveJSON(STORAGE_KEYS.ARTICLES, state.articles);
      renderComments(art);
      e.target.reset();
      showToast("Comment posted");
    });

    // Saved & Sync Actions
    document.getElementById("open-saved-btn").addEventListener("click", openSavedDrawer);
    document.getElementById("footer-open-saved").addEventListener("click", openSavedDrawer);
    const footerSyncBtn = document.getElementById("footer-sync-now");
    if (footerSyncBtn) footerSyncBtn.addEventListener("click", () => fetchLiveNews(true));

    // Newsletter (also forwarded to Web3Forms)
    document.getElementById("newsletter-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("newsletter-email").value.trim();
      const fb = document.getElementById("newsletter-feedback");
      fb.textContent = `Subscribing ${email}...`;
      fb.classList.remove("hidden");
      await submitToWeb3Forms({
        subject: "New Newsletter Subscriber — The VartaMandala",
        name: "Newsletter Subscriber",
        email,
        message: `Please add ${email} to The 7 AM India Briefing.`
      }).catch(() => null);
      fb.textContent = `Subscribed ${email} to The 7 AM India Briefing.`;
      e.target.reset();
    });

    // Contact Us / Ad Booking Form (Web3Forms)
    const openContact = (defaultTopic) => {
      const topicEl = document.getElementById("contact-topic");
      const statusEl = document.getElementById("contact-form-status");
      if (topicEl && defaultTopic) topicEl.value = defaultTopic;
      if (statusEl) statusEl.classList.add("hidden");
      openModal("contact-modal");
    };
    const openContactTop = document.getElementById("open-contact-top");
    if (openContactTop) openContactTop.addEventListener("click", () => openContact("General Newsroom Inquiry"));
    const footerContact = document.getElementById("footer-open-contact");
    if (footerContact) footerContact.addEventListener("click", () => openContact("General Newsroom Inquiry"));

    const contactForm = document.getElementById("contact-web3-form");
    if (contactForm) {
      contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = document.getElementById("contact-submit-btn");
        const statusEl = document.getElementById("contact-form-status");
        if (btn) btn.disabled = true;
        if (statusEl) {
          statusEl.textContent = "Sending message...";
          statusEl.classList.remove("hidden");
        }
        try {
          const result = await submitToWeb3Forms({
            subject: `${document.getElementById("contact-topic").value} — The VartaMandala`,
            topic: document.getElementById("contact-topic").value,
            name: document.getElementById("contact-name").value.trim(),
            email: document.getElementById("contact-email").value.trim(),
            message: document.getElementById("contact-message").value.trim()
          });
          if (result && result.success) {
            if (statusEl) statusEl.textContent = "Thank you! Your message has been sent to The VartaMandala desk.";
            contactForm.reset();
            showToast("Message sent successfully!");
          } else {
            if (statusEl) statusEl.textContent = result?.message || "Could not submit right now. Please try again.";
          }
        } catch {
          if (statusEl) statusEl.textContent = "Network error while sending. Please try again.";
        } finally {
          if (btn) btn.disabled = false;
        }
      });
    }

    // About / Privacy Policy / Disclaimer Modal
    const POLICY_CONTENT = {
      about: {
        title: "About The VartaMandala (द वार्तामंडला)",
        html: `
          <p><strong>The VartaMandala</strong> is an independent All-India multilingual digital newsroom delivering breaking stories, regional reporting, market snapshots, and live weather across <strong>English, Hindi, Bengali, Marathi, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi, and Urdu</strong>.</p>
          <p>Our goal is to keep readers across North, West, South, East, and Northeast India informed inside one fast, distraction-free platform without forcing redirects.</p>
        `
      },
      privacy: {
        title: "Privacy Policy",
        html: `
          <p><strong>The VartaMandala</strong> respects reader privacy. Reading lists, theme preferences, and custom demo placements are stored locally in your browser via <code>localStorage</code>.</p>
          <p><strong>Advertising &amp; Cookies:</strong> This website integrates <strong>Google AdSense</strong> (<code>ca-pub-8061351759185876</code>). Google and third-party vendors may use cookies to serve ads based on prior visits. You may opt out of personalized advertising via Google Ads Settings.</p>
          <p><strong>Forms:</strong> Information submitted through our Contact, Newsletter, or Dispatch submission forms is transmitted securely via Web3Forms solely to respond to your inquiry or editorial submission.</p>
        `
      },
      disclaimer: {
        title: "Editorial Disclaimer",
        html: `
          <p>News briefs, regional summaries, and market indicators on <strong>The VartaMandala</strong> are compiled for informational purposes from public wires, official bulletins, and contributor dispatches.</p>
          <p>Sponsored placements and commercial announcements are clearly labeled as <strong>ADVERTISEMENT</strong>, <strong>SPONSORED</strong>, or <strong>PARTNER STORY</strong> in accordance with ASCI guidelines.</p>
        `
      }
    };
    document.querySelectorAll("[data-policy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const entry = POLICY_CONTENT[btn.dataset.policy];
        if (!entry) return;
        document.getElementById("policy-heading").textContent = entry.title;
        document.getElementById("policy-modal-body").innerHTML = entry.html;
        openModal("policy-modal");
      });
    });

    // Sticky Footer Ad close
    document.getElementById("close-anchor-ad").addEventListener("click", () => {
      document.getElementById("sticky-anchor-ad").classList.add("hidden");
      document.body.style.paddingBottom = "0";
    });

    // Reset demo data
    document.getElementById("footer-reset-demo").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.ARTICLES);
      localStorage.removeItem(STORAGE_KEYS.ADS);
      localStorage.removeItem(STORAGE_KEYS.SAVED);
      state.articles = structuredClone(window.INITIAL_ARTICLES);
      state.ads = structuredClone(window.DEFAULT_AD_CAMPAIGNS);
      state.savedIds = [];
      resetFilters();
      showToast("Demo news and ad campaigns reset");
    });

    // Broadsheet e-Paper / PDF Newspaper triggers
    ["open-epaper-btn", "nav-epaper-btn", "footer-open-epaper"].forEach((btnId) => {
      const el = document.getElementById(btnId);
      if (el) el.addEventListener("click", openEpaperEdition);
    });

    const epaperTabs = document.getElementById("epaper-page-tabs");
    if (epaperTabs) {
      epaperTabs.addEventListener("click", (e) => {
        const tab = e.target.closest(".epaper-tab");
        if (!tab) return;
        setEpaperPage(tab.dataset.epage || "1");
      });
    }

    const zoomOutBtn = document.getElementById("epaper-zoom-out");
    const zoomInBtn = document.getElementById("epaper-zoom-in");
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener("click", () => {
        state.epaperScale = Math.max(0.8, Number((state.epaperScale - 0.1).toFixed(2)));
        const pagesEl = document.getElementById("epaper-pages");
        if (pagesEl) pagesEl.style.setProperty("--epaper-scale", String(state.epaperScale));
      });
    }
    if (zoomInBtn) {
      zoomInBtn.addEventListener("click", () => {
        state.epaperScale = Math.min(1.3, Number((state.epaperScale + 0.1).toFixed(2)));
        const pagesEl = document.getElementById("epaper-pages");
        if (pagesEl) pagesEl.style.setProperty("--epaper-scale", String(state.epaperScale));
      });
    }

    const dlPdfBtn = document.getElementById("epaper-download-pdf-btn");
    if (dlPdfBtn) dlPdfBtn.addEventListener("click", downloadEpaperPdf);
  }

  // ========================================================
  // BROADSHEET e-PAPER & PDF NEWSPAPER EDITION
  // ========================================================
  function epaperLeadHtml(art, paraCount = 3) {
    if (!art) return "";
    const paras = ensureFullArticleParagraphs(art).slice(0, paraCount);
    const photo = art.imageUrl
      ? `<img class="epaper-photo" src="${escapeHTML(art.imageUrl)}" alt="${escapeHTML(art.title)}" onerror="this.remove()" />`
      : "";
    return `
      <article class="epaper-story" data-article-id="${art.id}">
        <div class="epaper-kicker">${escapeHTML(art.category)}${art.sourceName ? " · " + escapeHTML(art.sourceName) : ""}</div>
        <h2 class="epaper-h1">${escapeHTML(art.title)}</h2>
        <div class="epaper-byline">By ${escapeHTML(art.author || "TVM Bureau")} · ${escapeHTML(art.publishedAt || "Today")}</div>
        ${photo}
        <div class="epaper-prose epaper-lead-columns">
          ${paras.map((p) => `<p>${escapeHTML(p)}</p>`).join("")}
        </div>
      </article>
    `;
  }

  function epaperColumnHtml(art, withPhoto = false) {
    if (!art) return "";
    const paras = ensureFullArticleParagraphs(art).slice(0, 2);
    const photo =
      withPhoto && art.imageUrl
        ? `<img class="epaper-photo-sm" src="${escapeHTML(art.imageUrl)}" alt="${escapeHTML(art.title)}" onerror="this.remove()" />`
        : "";
    return `
      <article class="epaper-story" data-article-id="${art.id}">
        <div class="epaper-kicker">${escapeHTML(art.category)}${art.language && art.language !== "English" ? " · " + escapeHTML(art.language) : ""}</div>
        <h3 class="epaper-h2">${escapeHTML(art.title)}</h3>
        <div class="epaper-byline">${escapeHTML(art.author || "TVM Desk")} · ${escapeHTML(art.publishedAt || "Today")}</div>
        ${photo}
        <div class="epaper-prose">
          ${paras.map((p) => `<p>${escapeHTML(p)}</p>`).join("")}
        </div>
      </article>
    `;
  }

  function epaperBriefHtml(art) {
    if (!art) return "";
    return `
      <article class="epaper-story" data-article-id="${art.id}" style="margin-bottom: 10px;">
        <div class="epaper-kicker">${escapeHTML(art.category)}</div>
        <h4 class="epaper-h3">${escapeHTML(art.title)}</h4>
        <p class="epaper-prose" style="font-size: 0.92em;">${escapeHTML(art.deck || "")}</p>
      </article>
    `;
  }

  function pickUniqueStories(preferredList, usedIds, count) {
    const out = [];
    for (const a of preferredList) {
      if (a && !usedIds.has(a.id)) {
        usedIds.add(a.id);
        out.push(a);
        if (out.length >= count) break;
      }
    }
    if (out.length < count) {
      for (const a of state.articles) {
        if (a && !usedIds.has(a.id)) {
          usedIds.add(a.id);
          out.push(a);
          if (out.length >= count) break;
        }
      }
    }
    return out;
  }

  function renderEpaperEdition() {
    const container = document.getElementById("epaper-pages");
    if (!container || !state.articles.length) return;

    const todayStr = new Date().toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });

    const used = new Set();

    // Page 1: National & Lead Stories (English/India)
    const frontPool = state.articles.filter((a) => (a.language || "English") === "English" && a.category !== "Opinion");
    const p1Lead =
      frontPool.find((a) => a.isHero && a.imageUrl) ||
      frontPool.find((a) => a.imageUrl) ||
      frontPool[0] ||
      state.articles[0];
    if (p1Lead) used.add(p1Lead.id);
    const p1Briefs = pickUniqueStories(frontPool, used, 2);
    const p1Lower = pickUniqueStories(frontPool, used, 3);

    // Page 2: Hindi Edition
    const hindiPool = state.articles.filter((a) => a.language === "Hindi" || a.category === "Hindi");
    const p2Lead = hindiPool.find((a) => a.imageUrl) || hindiPool[0];
    if (p2Lead) used.add(p2Lead.id);
    const p2Briefs = pickUniqueStories(hindiPool, used, 2);
    const p2Lower = pickUniqueStories(hindiPool, used, 3);

    // Page 3: Business, Markets & Technology
    const bizPool = state.articles.filter((a) => a.category === "Business" || a.category === "Technology" || a.category === "Science");
    const p3Lead = bizPool.find((a) => !used.has(a.id) && a.imageUrl) || bizPool.find((a) => !used.has(a.id));
    if (p3Lead) used.add(p3Lead.id);
    const p3Briefs = pickUniqueStories(bizPool, used, 2);
    const p3Lower = pickUniqueStories(bizPool, used, 3);

    // Page 4: Regional Press, Sports & Opinion
    const regPool = state.articles.filter(
      (a) =>
        (a.language && a.language !== "English" && a.language !== "Hindi") ||
        a.category === "Opinion" ||
        a.category === "Sports" ||
        a.category === "Culture"
    );
    const p4Lead = regPool.find((a) => !used.has(a.id) && a.imageUrl) || regPool.find((a) => !used.has(a.id));
    if (p4Lead) used.add(p4Lead.id);
    const p4Briefs = pickUniqueStories(regPool, used, 2);
    const p4Lower = pickUniqueStories(regPool, used, 3);

    const weatherRows = INDIA_WEATHER_CITIES.slice(0, 6)
      .map((c) => `<tr><td><strong>${escapeHTML(c.city)}</strong></td><td style="text-align:right;">${escapeHTML(String(c.temp))}°C · ${escapeHTML(c.cond)}</td></tr>`)
      .join("");

    container.style.setProperty("--epaper-scale", String(state.epaperScale));
    container.innerHTML = `
      <!-- PAGE 1: FRONT PAGE -->
      <section class="epaper-sheet" data-epage="1">
        <header class="epaper-masthead">
          <div class="epaper-mast-top">
            <span class="epaper-mast-stamp"><span>TVM</span><span></span></span>
            <h1 class="epaper-mast-title">THE VARTAMANDALA</h1>
          </div>
          <div class="epaper-mast-sub">द वार्तामंडला · Independent All-India Broadsheet Edition</div>
          <div class="epaper-dateline-bar">
            <span>Vol. I · All-India Edition</span>
            <span>${escapeHTML(todayStr)}</span>
            <span>New Delhi · Mumbai · Bengaluru</span>
            <span>Page 1 · Front Page</span>
          </div>
        </header>

        <div class="epaper-grid-3">
          <div class="epaper-lead-span2">${epaperLeadHtml(p1Lead, 3)}</div>
          <div class="epaper-col">
            <div class="epaper-kicker" style="border-bottom:1px solid #111;padding-bottom:3px;margin-bottom:8px;">NATIONAL BRIEFS</div>
            ${p1Briefs.map(epaperBriefHtml).join('<hr class="epaper-rule-light" />')}
            <div class="epaper-box">
              <div class="epaper-box-title">All-India Weather &amp; Markets</div>
              <table class="epaper-mini-table">
                ${weatherRows}
                <tr><td><strong>NIFTY 50</strong></td><td style="text-align:right;">+0.78%</td></tr>
                <tr><td><strong>SENSEX</strong></td><td style="text-align:right;">+0.82%</td></tr>
                <tr><td><strong>USD / INR</strong></td><td style="text-align:right;">₹84.62</td></tr>
              </table>
            </div>
          </div>
        </div>

        <hr class="epaper-rule" />

        <div class="epaper-grid-3">
          ${p1Lower.map((art, i) => `<div class="epaper-col">${epaperColumnHtml(art, i === 0)}</div>`).join("")}
        </div>

        <footer class="epaper-page-footer">
          <span>The VartaMandala (TVM) · om1904.github.io</span>
          <span>Click any headline to open full story · Page 1 of 4</span>
        </footer>
      </section>

      <!-- PAGE 2: HINDI EDITION -->
      <section class="epaper-sheet" data-epage="2">
        <div class="epaper-running-head">
          <span>THE VARTAMANDALA (TVM) · हिंदी समाचार</span>
          <span>${escapeHTML(todayStr)}</span>
          <span>पृष्ठ 2 · Hindi Edition</span>
        </div>

        <div class="epaper-grid-3">
          <div class="epaper-lead-span2">${epaperLeadHtml(p2Lead, 3)}</div>
          <div class="epaper-col">
            <div class="epaper-kicker" style="border-bottom:1px solid #111;padding-bottom:3px;margin-bottom:8px;">प्रमुख समाचार संक्षेप</div>
            ${p2Briefs.map(epaperBriefHtml).join('<hr class="epaper-rule-light" />')}
          </div>
        </div>

        <hr class="epaper-rule" />

        <div class="epaper-grid-3">
          ${p2Lower.map((art, i) => `<div class="epaper-col">${epaperColumnHtml(art, i === 1)}</div>`).join("")}
        </div>

        <footer class="epaper-page-footer">
          <span>द वार्तामंडला हिंदी डेस्क · om1904.github.io</span>
          <span>Page 2 of 4</span>
        </footer>
      </section>

      <!-- PAGE 3: BUSINESS & TECH -->
      <section class="epaper-sheet" data-epage="3">
        <div class="epaper-running-head">
          <span>THE VARTAMANDALA (TVM) · BUSINESS &amp; TECHNOLOGY</span>
          <span>${escapeHTML(todayStr)}</span>
          <span>Page 3</span>
        </div>

        <div class="epaper-grid-3">
          <div class="epaper-lead-span2">${epaperLeadHtml(p3Lead, 3)}</div>
          <div class="epaper-col">
            <div class="epaper-kicker" style="border-bottom:1px solid #111;padding-bottom:3px;margin-bottom:8px;">MARKETS &amp; TECH WIRE</div>
            ${p3Briefs.map(epaperBriefHtml).join('<hr class="epaper-rule-light" />')}
          </div>
        </div>

        <hr class="epaper-rule" />

        <div class="epaper-grid-3">
          ${p3Lower.map((art, i) => `<div class="epaper-col">${epaperColumnHtml(art, i === 0)}</div>`).join("")}
        </div>

        <footer class="epaper-page-footer">
          <span>TVM Business &amp; Policy Desk · om1904.github.io</span>
          <span>Page 3 of 4</span>
        </footer>
      </section>

      <!-- PAGE 4: REGIONAL PRESS, CRICKET & OPINION -->
      <section class="epaper-sheet" data-epage="4">
        <div class="epaper-running-head">
          <span>THE VARTAMANDALA (TVM) · REGIONAL INDIA, SPORTS &amp; OPINION</span>
          <span>${escapeHTML(todayStr)}</span>
          <span>Page 4</span>
        </div>

        <div class="epaper-grid-3">
          <div class="epaper-lead-span2">${epaperLeadHtml(p4Lead, 3)}</div>
          <div class="epaper-col">
            <div class="epaper-kicker" style="border-bottom:1px solid #111;padding-bottom:3px;margin-bottom:8px;">REGIONAL &amp; EDITORIAL</div>
            ${p4Briefs.map(epaperBriefHtml).join('<hr class="epaper-rule-light" />')}
            <div class="epaper-box">
              <div class="epaper-box-title">About This Digital Broadsheet</div>
              <p style="font-size:11px;line-height:1.45;color:#333;">Published daily by The VartaMandala (TVM) across English, Hindi, Bengali, Marathi, Tamil, Telugu, Gujarati, Kannada, Malayalam, Punjabi &amp; Urdu. Use "Download / Print PDF" to save all 4 pages as an A4 PDF newspaper.</p>
            </div>
          </div>
        </div>

        <hr class="epaper-rule" />

        <div class="epaper-grid-3">
          ${p4Lower.map((art, i) => `<div class="epaper-col">${epaperColumnHtml(art, i === 2)}</div>`).join("")}
        </div>

        <footer class="epaper-page-footer">
          <span>© 2026 The VartaMandala (TVM) · Printed Edition View</span>
          <span>Page 4 of 4</span>
        </footer>
      </section>
    `;

    setEpaperPage(state.epaperPage || "1");
  }

  function setEpaperPage(page) {
    state.epaperPage = page;
    document.querySelectorAll("#epaper-page-tabs .epaper-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.epage === page);
    });
    document.querySelectorAll("#epaper-pages .epaper-sheet").forEach((sheet) => {
      const show = page === "all" || sheet.dataset.epage === page;
      sheet.classList.toggle("epage-hidden", !show);
    });
    const desk = document.getElementById("epaper-desk");
    if (desk) desk.scrollTop = 0;
  }

  function openEpaperEdition() {
    renderEpaperEdition();
    openModal("epaper-modal");
  }

  function downloadEpaperPdf() {
    const prevTitle = document.title;
    const isoDate = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    document.title = `The-VartaMandala-TVM-ePaper-${isoDate}`;
    document.body.classList.add("printing-epaper");
    showToast('Choose "Save as PDF" as the destination to save your 4-page newspaper PDF');

    const cleanup = () => {
      document.body.classList.remove("printing-epaper");
      document.title = prevTitle;
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);

    setTimeout(() => {
      window.print();
    }, 150);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
