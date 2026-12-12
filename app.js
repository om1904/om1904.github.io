(function () {
  "use strict";

  const WEB3FORMS_KEY = "b7e1e262-42ee-417f-860c-a6cf78cc046b";

  const STORAGE_KEYS = {
    ARTICLES: "vartamandala_articles_v2",
    ADS: "vartamandala_ads_v1",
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

    const pulse = document.getElementById("sync-pulse");
    if (pulse && !silent) pulse.className = "sync-pulse syncing";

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
    const pulse = document.getElementById("sync-pulse");
    const text = document.getElementById("autosync-status-text");
    if (!pulse || !text) return;

    if (state.syncMeta.mode === "live") {
      pulse.className = "sync-pulse live";
      const timeStr = state.syncMeta.lastUpdated
        ? new Date(state.syncMeta.lastUpdated).toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit"
          })
        : "just now";
      const srcCount = state.syncMeta.activeSources?.length || 0;
      text.textContent = `Auto-Sync LIVE (${srcCount} Google & Indian feeds) · Updated ${timeStr} IST`;
    } else if (state.syncMeta.mode === "connecting") {
      pulse.className = "sync-pulse syncing";
      text.textContent = "Syncing Google News India & independent feeds...";
    } else {
      pulse.className = "sync-pulse";
      text.textContent = isHttpOrigin()
        ? "Showing cached India edition · Click Sync Now to retry live RSS"
        : 'Local Preview Mode · Run "node server.js" for automatic Google & Indian RSS updates';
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
    let palette = ["#0f172a", "#1e3a5f", "#f97316"];
    try {
      if (img.dataset.palette) palette = JSON.parse(img.dataset.palette);
    } catch {
      // use default
    }
    const motif = img.dataset.motif || "grid";
    img.parentElement.innerHTML = window.createEditorialArt(palette, motif, img.alt || "");
  };

  function renderArticleVisual(art) {
    const palette = Array.isArray(art.palette) ? art.palette : ["#0f172a", "#1e3a5f", "#f97316"];
    const motif = art.motif || "grid";
    const fallbackSvg = window.createEditorialArt(palette, motif, art.title);
    if (!art.imageUrl) return fallbackSvg;
    return `
      <img src="${escapeHTML(art.imageUrl)}" alt="${escapeHTML(art.title)}" loading="lazy"
        data-palette="${escapeHTML(JSON.stringify(palette))}"
        data-motif="${escapeHTML(motif)}"
        onerror="window.handleVisualFallback(this)" />
    `;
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

    const lead = state.articles.find((a) => a.isHero) || state.articles[0];
    const secondaries = state.articles.filter((a) => a.id !== lead.id && a.isSecondaryHero).slice(0, 3);

    const leadSaved = state.savedIds.includes(lead.id);
    document.getElementById("hero-lead-container").innerHTML = `
      <article class="hero-lead-card" data-article-id="${lead.id}">
        <div class="hero-visual">
          ${renderArticleVisual(lead)}
        </div>
        <div class="story-kicker">
          ${lead.isBreaking ? '<span class="live-pill">BREAKING</span>' : ""}
          <span>${escapeHTML(lead.category)}</span>
          ${lead.sourceName ? `<span class="source-tag">${escapeHTML(lead.sourceName)}</span>` : ""}
        </div>
        <h1>${escapeHTML(lead.title)}</h1>
        <p class="story-deck">${escapeHTML(lead.deck)}</p>
        <div class="story-meta">
          <span>By <strong>${escapeHTML(lead.author)}</strong> · ${escapeHTML(lead.publishedAt)} · ${escapeHTML(lead.readTime)}</span>
          <span class="meta-actions">
            <span class="read-more-chip">${lead.category === "Hindi" ? "पूरी खबर →" : "Full Story →"}</span>
            <button type="button" class="save-mini-btn ${leadSaved ? "saved" : ""}" data-save-id="${lead.id}">
              ${leadSaved ? "Saved ✓" : "Save"}
            </button>
          </span>
        </div>
      </article>
    `;

    document.getElementById("hero-secondary-container").innerHTML = secondaries
      .map((art, idx) => {
        const isSaved = state.savedIds.includes(art.id);
        const artLang = art.language || (art.category === "Hindi" ? "Hindi" : "English");
        return `
          <article class="secondary-card" data-article-id="${art.id}">
            <div class="story-kicker">
              ${art.isBreaking ? '<span class="live-pill">TRENDING</span>' : '<span class="trend-rank-pill">TRENDING #' + (art.trendRank || idx + 1) + '</span>'}
              <span>${escapeHTML(art.category)}</span>
              ${artLang !== "English" ? `<span class="source-tag">${escapeHTML(artLang)}</span>` : ""}
              ${art.region && art.region !== "All India" ? `<span class="source-tag">${escapeHTML(art.region)}</span>` : ""}
              ${art.sourceName ? `<span class="source-tag">Ref: ${escapeHTML(art.sourceName)}</span>` : ""}
            </div>
            <h3>${escapeHTML(art.title)}</h3>
            <p>${escapeHTML(art.deck)}</p>
            <div class="story-meta">
              <span>${escapeHTML(art.author)} · ${escapeHTML(art.publishedAt)}</span>
              <span class="meta-actions">
                <span class="read-more-chip">${art.category === "Hindi" ? "पूरी खबर →" : "Full Story →"}</span>
                <button type="button" class="save-mini-btn ${isSaved ? "saved" : ""}" data-save-id="${art.id}">
                  ${isSaved ? "Saved ✓" : "Save"}
                </button>
              </span>
            </div>
          </article>
        `;
      })
      .join("");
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
      const lead = state.articles.find((a) => a.isHero) || state.articles[0];
      if (lead) heroIds.add(lead.id);
      state.articles.filter((a) => a.isSecondaryHero).slice(0, 3).forEach((a) => heroIds.add(a.id));
      list = list.filter((a) => !heroIds.has(a.id) && a.category !== "Opinion");
    }

    document.getElementById("feed-section-title").textContent =
      state.category === "All" ? "Latest Dispatches" : `${state.category} Dispatches`;
    document.getElementById("article-count-label").textContent = `${list.length} stories`;

    if (list.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 32px; text-align: center; border: 1px dashed var(--border); border-radius: 6px;">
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
      cells.push(`
        <article class="feed-card" data-article-id="${art.id}">
          <div class="card-visual">
            ${renderArticleVisual(art)}
          </div>
          <div class="feed-card-body">
            <div class="story-kicker">
              ${art.isBreaking ? '<span class="live-pill">TRENDING</span>' : '<span class="trend-rank-pill">TRENDING #' + (art.trendRank || idx + 1) + '</span>'}
              <span>${escapeHTML(art.category)}</span>
              ${artLang !== "English" ? `<span class="source-tag">${escapeHTML(artLang)}</span>` : ""}
              ${art.region && art.region !== "All India" ? `<span class="source-tag">${escapeHTML(art.region)}</span>` : ""}
              ${art.sourceName ? `<span class="source-tag">Ref: ${escapeHTML(art.sourceName)}</span>` : ""}
            </div>
            <h3>${escapeHTML(art.title)}</h3>
            <p>${escapeHTML(art.deck)}</p>
            <div class="story-meta">
              <span>${escapeHTML(art.author)} · ${escapeHTML(art.publishedAt)}</span>
              <span class="meta-actions">
                <span class="read-more-chip">${art.category === "Hindi" ? "पूरी खबर →" : "Full Story →"}</span>
                <button type="button" class="save-mini-btn ${isSaved ? "saved" : ""}" data-save-id="${art.id}">
                  ${isSaved ? "Saved ✓" : "Save"}
                </button>
              </span>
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
    if (visualEl) visualEl.innerHTML = renderArticleVisual(art);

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
  // AD SPACE SYSTEM & COMMERCIAL STUDIO
  // ========================================================
  function buildAdMarkup(slotSpec, campaign, isPreview = false) {
    const isHorizontal = slotSpec.layout === "horizontal";
    const themeClass = `ad-theme-${campaign.theme || "dark"}`;
    const inlineBg =
      campaign.theme === "accent"
        ? `style="background: linear-gradient(135deg, ${escapeHTML(campaign.color)} 0%, #0f172a 135%);"`
        : "";

    const artThumb = campaign.imageUrl
      ? `<img src="${escapeHTML(campaign.imageUrl)}" alt="${escapeHTML(campaign.sponsor)}" />`
      : window.createEditorialArt([campaign.color || "#1d4ed8", "#0f172a", "#93c5fd"], "orbit", campaign.sponsor);

    const manageChip = isPreview
      ? ""
      : `<button type="button" class="ad-manage-chip" data-edit-slot="${slotSpec.id}">Edit Ad</button>`;

    const xrayOverlay = isPreview
      ? ""
      : `
      <div class="ad-xray-overlay">
        <span class="xray-title">${escapeHTML(slotSpec.name)}</span>
        <span class="xray-specs">${escapeHTML(slotSpec.iabType)} · ${escapeHTML(slotSpec.cpm)} · ${escapeHTML(slotSpec.monthlyImpressions)}/mo</span>
        <button type="button" class="xray-book-btn" data-edit-slot="${slotSpec.id}">Customize / Book This Slot</button>
      </div>
    `;

    if (isHorizontal) {
      return `
        <div class="ad-creative ad-layout-horizontal ${themeClass}" ${inlineBg}>
          <span class="ad-label-pill">${escapeHTML(campaign.badge || "ADVERTISEMENT")}</span>
          ${manageChip}
          <div class="ad-h-left">
            <div class="ad-thumb">${artThumb}</div>
            <div class="ad-text-group">
              <div class="ad-sponsor-name">${escapeHTML(campaign.sponsor)}</div>
              <div class="ad-headline">${escapeHTML(campaign.headline)}</div>
              <p class="ad-copy">${escapeHTML(campaign.copy)}</p>
            </div>
          </div>
          <button type="button" class="ad-cta-btn" data-ad-click="${slotSpec.id}">${escapeHTML(campaign.cta)}</button>
          ${xrayOverlay}
        </div>
      `;
    }

    return `
      <div class="ad-creative ad-layout-vertical ${themeClass}" ${inlineBg}>
        <span class="ad-label-pill">${escapeHTML(campaign.badge || "SPONSORED")}</span>
        ${manageChip}
        <div class="ad-v-media">${artThumb}</div>
        <div class="ad-v-body">
          <div class="ad-sponsor-name">${escapeHTML(campaign.sponsor)}</div>
          <div class="ad-headline">${escapeHTML(campaign.headline)}</div>
          <p class="ad-copy">${escapeHTML(campaign.copy)}</p>
          <button type="button" class="ad-cta-btn" data-ad-click="${slotSpec.id}">${escapeHTML(campaign.cta)}</button>
        </div>
        ${xrayOverlay}
      </div>
    `;
  }

  function renderAllAdSlots() {
    document.querySelectorAll(".ad-slot[data-slot-id]").forEach((container) => {
      const slotId = container.dataset.slotId;
      const spec = window.AD_SLOTS.find((s) => s.id === slotId);
      const campaign = state.ads[slotId] || window.DEFAULT_AD_CAMPAIGNS[slotId];
      if (!spec || !campaign) return;
      container.innerHTML = buildAdMarkup(spec, campaign, false);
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

    if (slotId === "in-article" || slotId === "sticky-footer" || campaign.url === "#advertise") {
      openAdStudio(slotId);
      showToast(`Recorded ad click for ${campaign.sponsor} — opened Ad Studio`);
      return;
    }

    if (campaign.url && /^https?:\/\//i.test(campaign.url)) {
      window.open(campaign.url, "_blank", "noopener,noreferrer");
    }
    showToast(`Tracked click on ${campaign.sponsor} (${campaign.clicks} total clicks)`);
  }

  function toggleXrayMode(forceState) {
    state.xrayMode = typeof forceState === "boolean" ? forceState : !state.xrayMode;
    document.body.classList.toggle("xray-mode", state.xrayMode);
    document.getElementById("xray-state-label").textContent = state.xrayMode ? "Blueprint ON" : "Live";
    showToast(state.xrayMode ? "Ad Slot Blueprint enabled — click any slot to customize" : "Ad Slot Blueprint hidden");
  }

  function openAdStudio(slotId = window.AD_SLOTS[0].id, initialTab = "builder") {
    state.selectedSlotId = slotId;
    populateSlotSelector();
    loadSlotIntoBuilderForm(slotId);
    renderInventoryTab();
    renderAnalyticsTab();
    switchStudioTab(initialTab);
    openModal("ad-studio-modal");
  }

  function populateSlotSelector() {
    const select = document.getElementById("ad-slot-select");
    select.innerHTML = window.AD_SLOTS.map(
      (s) => `<option value="${s.id}">${escapeHTML(s.name)} (${escapeHTML(s.iabType)})</option>`
    ).join("");
    select.value = state.selectedSlotId;
  }

  function loadSlotIntoBuilderForm(slotId) {
    state.selectedSlotId = slotId;
    const campaign = state.ads[slotId] || window.DEFAULT_AD_CAMPAIGNS[slotId];
    document.getElementById("ad-slot-select").value = slotId;
    document.getElementById("ad-sponsor-input").value = campaign.sponsor || "";
    document.getElementById("ad-badge-input").value = campaign.badge || "ADVERTISEMENT";
    document.getElementById("ad-headline-input").value = campaign.headline || "";
    document.getElementById("ad-copy-input").value = campaign.copy || "";
    document.getElementById("ad-cta-input").value = campaign.cta || "";
    document.getElementById("ad-url-input").value = campaign.url && campaign.url !== "#advertise" ? campaign.url : "";
    document.getElementById("ad-color-input").value = campaign.color || "#1d4ed8";
    document.getElementById("ad-color-hex").textContent = campaign.color || "#1d4ed8";
    document.getElementById("ad-theme-select").value = campaign.theme || "dark";
    document.getElementById("ad-image-input").value = campaign.imageUrl || "";
    updateBuilderPreview();
  }

  function getFormCampaignDraft() {
    const existing = state.ads[state.selectedSlotId] || {};
    return {
      sponsor: document.getElementById("ad-sponsor-input").value.trim() || "Your Brand",
      badge: document.getElementById("ad-badge-input").value,
      headline: document.getElementById("ad-headline-input").value.trim() || "Headline Preview",
      copy: document.getElementById("ad-copy-input").value.trim() || "Describe your offer clearly.",
      cta: document.getElementById("ad-cta-input").value.trim() || "Learn More",
      url: document.getElementById("ad-url-input").value.trim() || "#advertise",
      color: document.getElementById("ad-color-input").value,
      theme: document.getElementById("ad-theme-select").value,
      imageUrl: document.getElementById("ad-image-input").value.trim(),
      impressions: existing.impressions || 1,
      clicks: existing.clicks || 0
    };
  }

  function updateBuilderPreview() {
    const spec = window.AD_SLOTS.find((s) => s.id === state.selectedSlotId);
    if (!spec) return;
    document.getElementById("preview-slot-dims").textContent = `${spec.iabType} · ${spec.cpm}`;
    document.getElementById("ad-color-hex").textContent = document.getElementById("ad-color-input").value;
    const draft = getFormCampaignDraft();
    document.getElementById("ad-live-preview-box").innerHTML = `
      <div class="ad-slot" style="min-height: ${spec.layout === "horizontal" ? "100px" : "260px"};">
        ${buildAdMarkup(spec, draft, true)}
      </div>
    `;
  }

  function renderInventoryTab() {
    document.getElementById("inventory-table-wrap").innerHTML = window.AD_SLOTS.map((slot) => {
      const active = state.ads[slot.id];
      return `
        <div class="inventory-card">
          <div class="inventory-card-head">
            <h4>${escapeHTML(slot.name)}</h4>
            <span class="cpm-pill">${escapeHTML(slot.cpm)}</span>
          </div>
          <div class="inventory-specs">${escapeHTML(slot.iabType)} · Est. ${escapeHTML(slot.monthlyImpressions)} monthly impressions</div>
          <p class="inventory-desc">${escapeHTML(slot.description)}</p>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; padding-top:6px;">
            <span style="font-size:12px; color:var(--ink-muted);">Current: <strong>${escapeHTML(active ? active.sponsor : "Available")}</strong></span>
            <button type="button" class="btn btn-outline btn-sm" data-pick-inventory="${slot.id}">Customize Slot</button>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderAnalyticsTab() {
    let totalImp = 0;
    let totalClicks = 0;
    const rows = window.AD_SLOTS.map((slot) => {
      const ad = state.ads[slot.id] || { sponsor: "-", impressions: 0, clicks: 0 };
      const imp = ad.impressions || 0;
      const clk = ad.clicks || 0;
      const ctr = imp > 0 ? ((clk / imp) * 100).toFixed(2) : "0.00";
      totalImp += imp;
      totalClicks += clk;
      return `
        <tr>
          <td><strong>${escapeHTML(slot.name)}</strong><br/><span style="font-size:11px; color:var(--ink-muted);">${escapeHTML(slot.iabType)}</span></td>
          <td>${escapeHTML(ad.sponsor)}</td>
          <td>${imp.toLocaleString()}</td>
          <td>${clk.toLocaleString()}</td>
          <td><strong>${ctr}%</strong></td>
        </tr>
      `;
    }).join("");

    const avgCtr = totalImp > 0 ? ((totalClicks / totalImp) * 100).toFixed(2) : "0.00";
    document.getElementById("analytics-summary").innerHTML = `
      <div class="metric-card"><div class="metric-label">Total Impressions</div><div class="metric-value">${totalImp.toLocaleString()}</div></div>
      <div class="metric-card"><div class="metric-label">Total Ad Clicks</div><div class="metric-value">${totalClicks.toLocaleString()}</div></div>
      <div class="metric-card"><div class="metric-label">Blended CTR</div><div class="metric-value">${avgCtr}%</div></div>
    `;

    document.getElementById("analytics-rows").innerHTML = `
      <table class="analytics-table">
        <thead>
          <tr><th>Ad Placement</th><th>Active Sponsor</th><th>Impressions</th><th>Clicks</th><th>CTR</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function switchStudioTab(tabName) {
    document.querySelectorAll(".studio-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });
    document.querySelectorAll(".studio-panel").forEach((panel) => {
      panel.classList.toggle("hidden", panel.id !== `tab-${tabName}`);
    });
    if (tabName === "analytics") renderAnalyticsTab();
    if (tabName === "inventory") renderInventoryTab();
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
    document.querySelectorAll("#language-filter-pills .source-pill").forEach((b) => b.classList.toggle("active", b.dataset.lang === "All"));
    document.querySelectorAll("#source-filter-pills .source-pill").forEach((b) => b.classList.toggle("active", b.dataset.source === "All"));
    document.querySelectorAll("#region-filter-pills .source-pill").forEach((b) => b.classList.toggle("active", b.dataset.region === "All"));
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
    document.getElementById("source-filter-pills").addEventListener("click", (e) => {
      const btn = e.target.closest(".source-pill");
      if (!btn) return;
      state.sourceFilter = btn.dataset.source;
      document.querySelectorAll("#source-filter-pills .source-pill").forEach((b) => b.classList.toggle("active", b === btn));
      renderAll();
    });
    const langPills = document.getElementById("language-filter-pills");
    if (langPills) {
      langPills.addEventListener("click", (e) => {
        const btn = e.target.closest(".source-pill");
        if (!btn) return;
        state.languageFilter = btn.dataset.lang;
        document.querySelectorAll("#language-filter-pills .source-pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderAll();
      });
    }
    const regionPills = document.getElementById("region-filter-pills");
    if (regionPills) {
      regionPills.addEventListener("click", (e) => {
        const btn = e.target.closest(".source-pill");
        if (!btn) return;
        state.regionFilter = btn.dataset.region;
        document.querySelectorAll("#region-filter-pills .source-pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderAll();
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

      const editSlotBtn = e.target.closest("[data-edit-slot]");
      if (editSlotBtn) {
        e.stopPropagation();
        openAdStudio(editSlotBtn.dataset.editSlot, "builder");
        return;
      }

      const adClickBtn = e.target.closest("[data-ad-click]");
      if (adClickBtn) {
        e.stopPropagation();
        handleAdClick(adClickBtn.dataset.adClick);
        return;
      }

      const invPick = e.target.closest("[data-pick-inventory]");
      if (invPick) {
        loadSlotIntoBuilderForm(invPick.dataset.pickInventory);
        switchStudioTab("builder");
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

    // X-Ray & Studio Triggers
    document.getElementById("toggle-xray-btn").addEventListener("click", () => toggleXrayMode());
    document.getElementById("sidebar-toggle-xray").addEventListener("click", () => toggleXrayMode());
    document.getElementById("footer-toggle-xray").addEventListener("click", () => toggleXrayMode());

    document.getElementById("open-ad-studio-top").addEventListener("click", () => openAdStudio("leaderboard-top", "builder"));
    document.getElementById("sidebar-open-studio").addEventListener("click", () => openAdStudio("sidebar-mpu", "builder"));
    document.getElementById("footer-open-studio").addEventListener("click", () => openAdStudio("leaderboard-top", "builder"));
    document.getElementById("open-media-kit-nav").addEventListener("click", () => openAdStudio("leaderboard-top", "inventory"));
    document.getElementById("footer-open-mediakit").addEventListener("click", () => openAdStudio("leaderboard-top", "inventory"));

    document.querySelectorAll(".studio-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchStudioTab(tab.dataset.tab));
    });

    document.getElementById("ad-slot-select").addEventListener("change", (e) => {
      loadSlotIntoBuilderForm(e.target.value);
    });
    ["ad-sponsor-input", "ad-badge-input", "ad-headline-input", "ad-copy-input", "ad-cta-input", "ad-url-input", "ad-color-input", "ad-theme-select", "ad-image-input"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateBuilderPreview);
    });

    document.getElementById("ad-builder-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.ads[state.selectedSlotId] = getFormCampaignDraft();
      saveJSON(STORAGE_KEYS.ADS, state.ads);
      renderAllAdSlots();
      renderInventoryTab();
      showToast("Live ad published to placement!");
    });

    document.getElementById("restore-slot-default-btn").addEventListener("click", () => {
      state.ads[state.selectedSlotId] = structuredClone(window.DEFAULT_AD_CAMPAIGNS[state.selectedSlotId]);
      saveJSON(STORAGE_KEYS.ADS, state.ads);
      loadSlotIntoBuilderForm(state.selectedSlotId);
      renderAllAdSlots();
      showToast("Restored default house ad");
    });

    const exportAdsBtn = document.getElementById("export-ads-json-btn");
    if (exportAdsBtn) {
      exportAdsBtn.addEventListener("click", () => {
        const snippet = `window.DEFAULT_AD_CAMPAIGNS = ${JSON.stringify(state.ads, null, 2)};`;
        navigator.clipboard?.writeText(snippet).catch(() => {});
        showToast("Copied DEFAULT_AD_CAMPAIGNS config — paste into data.js for all visitors!");
      });
    }

    // Saved & Publish Modals
    document.getElementById("open-saved-btn").addEventListener("click", openSavedDrawer);
    document.getElementById("footer-open-saved").addEventListener("click", openSavedDrawer);
    document.getElementById("open-publish-btn").addEventListener("click", () => openModal("publish-modal"));
    document.getElementById("footer-open-publish").addEventListener("click", () => openModal("publish-modal"));
    const footerSyncBtn = document.getElementById("footer-sync-now");
    if (footerSyncBtn) footerSyncBtn.addEventListener("click", () => fetchLiveNews(true));

    document.getElementById("publish-story-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const cat = document.getElementById("pub-category").value;
      const lang = document.getElementById("pub-language")?.value || (cat === "Hindi" ? "Hindi" : "English");
      const author = document.getElementById("pub-author").value.trim();
      const title = document.getElementById("pub-title").value.trim();
      const deck = document.getElementById("pub-deck").value.trim();
      const bodyRaw = document.getElementById("pub-body").value.trim();
      const isBreaking = document.getElementById("pub-breaking").checked;

      const palettes = {
        India: ["#0f172a", "#1e3a5f", "#f97316"],
        Hindi: ["#7c2d12", "#c2410c", "#fb923c"],
        World: ["#0f172a", "#1d4ed8", "#38bdf8"],
        Business: ["#14532d", "#166534", "#4ade80"],
        Technology: ["#1e1b4b", "#312e81", "#a78bfa"],
        Politics: ["#450a0a", "#7f1d1d", "#f87171"],
        Science: ["#042f2e", "#115e59", "#2dd4bf"],
        Culture: ["#3b0764", "#581c87", "#e879f9"],
        Sports: ["#0c4a6e", "#0369a1", "#38bdf8"],
        Opinion: ["#18181b", "#27272a", "#f87171"]
      };

      const newArt = {
        id: "art-" + Date.now(),
        category: cat,
        language: lang,
        title,
        deck,
        author,
        role: "Contributor",
        publishedAt: "Just now",
        readTime: `${Math.max(2, Math.ceil(bodyRaw.split(/\s+/).length / 180))} min read`,
        isBreaking,
        isHero: false,
        isUserSubmitted: true,
        sourceName: "Newsroom Desk",
        sourceType: "Independent",
        views: 1,
        palette: palettes[cat] || palettes.World,
        motif: "grid",
        paragraphs: bodyRaw.split(/\n+/).filter(Boolean),
        comments: []
      };

      state.articles.unshift(newArt);
      saveJSON(STORAGE_KEYS.ARTICLES, state.articles);
      submitToWeb3Forms({
        subject: `New Story Submission: ${title}`,
        name: author,
        section: cat,
        language: lang,
        headline: title,
        deck,
        message: bodyRaw
      }).catch(() => {});
      if (isHttpOrigin()) {
        fetch("/api/stories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newArt)
        }).catch(() => {});
      }
      e.target.reset();
      closeModal("publish-modal");
      resetFilters();
      showToast(`Published to ${cat} & sent to editor inbox!`);
      const feedSection = document.getElementById("news-feed-grid");
      if (feedSection) feedSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });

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
  }

  document.addEventListener("DOMContentLoaded", init);
})();
