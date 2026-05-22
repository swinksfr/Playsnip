const MENU_ID = "copy-play-store-link";
// Always use US English Play Store (NA), regardless of user location.
const PLAY_LOCALE = { hl: "en", gl: "us" };

function playDetailsUrl(packageId) {
  const url = new URL("https://play.google.com/store/apps/details");
  url.searchParams.set("id", packageId);
  url.searchParams.set("hl", PLAY_LOCALE.hl);
  url.searchParams.set("gl", PLAY_LOCALE.gl);
  return url.toString();
}

function playSearchUrl(query) {
  const url = new URL("https://play.google.com/store/search");
  url.searchParams.set("q", query);
  url.searchParams.set("c", "apps");
  url.searchParams.set("hl", PLAY_LOCALE.hl);
  url.searchParams.set("gl", PLAY_LOCALE.gl);
  return url.toString();
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "PlaySnip: Copy Play Store link",
      contexts: ["selection"],
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;

  const appName = (info.selectionText || "").trim();
  if (!appName) return;

  notify(tab.id, "Looking up on Play Store…");

  try {
    const url = await resolvePlayStoreUrl(appName);
    await copyText(url, tab.id);
    notify(tab.id, "Play Store link copied");
  } catch (err) {
    notify(tab.id, err.message || "Could not find that app");
  }
});

async function resolvePlayStoreUrl(appName) {
  const existing = extractPlayIdFromText(appName);
  if (existing) return playDetailsUrl(existing);

  const response = await fetch(playSearchUrl(appName), {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });

  if (!response.ok) {
    throw new Error("Play Store lookup failed");
  }

  const html = await response.text();
  const match = pickBestApp(appName, html);
  if (!match) {
    throw new Error(`No Play Store app found for “${appName}”`);
  }

  return playDetailsUrl(match.id);
}

function pickBestApp(query, html) {
  const candidates = collectCandidates(html);
  if (candidates.length === 0) return null;

  const normalizedQuery = normalize(query);
  const titled = candidates.filter((c) => c.title);
  const pool = titled.length ? titled : candidates;

  let best = null;
  let bestScore = -1;

  for (const candidate of pool) {
    const score = scoreCandidate(normalizedQuery, candidate);
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }

  if (bestScore >= 70) return best;
  if (bestScore > 0) return best;

  // Untitled fallback: first package id on the search page is usually the top hit.
  return [...candidates].sort((a, b) => a.order - b.order)[0];
}

function collectCandidates(html) {
  const byId = new Map();

  const add = (id, title, sourceOrder) => {
    if (!id || !/^com\.[a-zA-Z0-9._]+$/.test(id)) return;
    const existing = byId.get(id);
    if (!existing) {
      byId.set(id, { id, title: title || null, order: sourceOrder });
      return;
    }
    if (title && (!existing.title || existing.title.length < title.length)) {
      existing.title = title;
    }
  };

  let order = 0;

  // Main search hit: title and docid appear close together in Play's JSON blobs.
  for (const match of html.matchAll(
    /"([^"]{2,120})"[\s\S]{0,160}?"docid":"(com\.[a-zA-Z0-9._]+)"/g
  )) {
    const label = match[1];
    if (!label.startsWith("http") && !label.includes("\\u")) {
      add(match[2], cleanPlayLabel(label), order++);
    }
  }

  for (const match of html.matchAll(
    /"title":"([^"]+)"[\s\S]{0,240}?"link":"https:\/\/play\.google\.com\/store\/apps\/details\?id=([a-zA-Z0-9._]+)"/g
  )) {
    add(match[2], cleanPlayLabel(match[1]), order++);
  }

  for (const match of html.matchAll(
    /"link":"https:\/\/play\.google\.com\/store\/apps\/details\?id=([a-zA-Z0-9._]+)"[\s\S]{0,240}?"title":"([^"]+)"/g
  )) {
    add(match[1], cleanPlayLabel(match[2]), order++);
  }

  for (const match of html.matchAll(/"product_id":"(com\.[a-zA-Z0-9._]+)"/g)) {
    add(match[1], null, order++);
  }

  for (const match of html.matchAll(/"docid":"(com\.[a-zA-Z0-9._]+)"/g)) {
    add(match[1], null, order++);
  }

  for (const match of html.matchAll(/\/store\/apps\/details\?id=(com\.[a-zA-Z0-9._]+)/g)) {
    add(match[1], null, order++);
  }

  return [...byId.values()];
}

function cleanPlayLabel(label) {
  return label.replace(/\s+/g, " ").trim();
}

function scoreCandidate(normalizedQuery, { title, order }) {
  const normalizedTitle = normalize(title || "");
  let score = Math.max(0, 40 - order);

  if (!normalizedTitle) return score;

  if (normalizedTitle === normalizedQuery) return 100;
  if (normalizedTitle.startsWith(normalizedQuery)) return 90;
  if (normalizedQuery.startsWith(normalizedTitle)) return 85;
  if (normalizedTitle.includes(normalizedQuery)) return 75;
  if (normalizedQuery.includes(normalizedTitle)) return 70;

  const queryTokens = normalizedQuery.split(" ").filter(Boolean);
  const titleTokens = normalizedTitle.split(" ").filter(Boolean);
  const overlap = queryTokens.filter((t) => titleTokens.includes(t)).length;
  if (overlap > 0) score += overlap * 12;

  return score;
}

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractPlayIdFromText(text) {
  const fromUrl = text.match(/details\?id=(com\.[a-zA-Z0-9._]+)/i);
  if (fromUrl) return fromUrl[1];
  if (/^com\.[a-zA-Z0-9._]+$/.test(text)) return text;
  return null;
}

async function copyText(text, tabId) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // Service worker clipboard may be unavailable.
  }

  await chrome.scripting.executeScript({
    target: { tabId },
    func: (value) => {
      const el = document.createElement("textarea");
      el.value = value;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    },
    args: [text],
  });
}

function notify(tabId, message) {
  chrome.scripting
    .executeScript({
      target: { tabId },
      func: (msg) => {
        const id = "copy-play-store-link-toast";
        let el = document.getElementById(id);
        if (!el) {
          el = document.createElement("div");
          el.id = id;
          Object.assign(el.style, {
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: "2147483647",
            padding: "10px 14px",
            borderRadius: "8px",
            background: "#111",
            color: "#fff",
            font: "13px/1.4 system-ui, sans-serif",
            boxShadow: "0 4px 20px rgba(0,0,0,.25)",
            transition: "opacity .2s",
          });
          document.body.appendChild(el);
        }
        el.textContent = msg;
        el.style.opacity = "1";
        clearTimeout(el._hideTimer);
        el._hideTimer = setTimeout(() => {
          el.style.opacity = "0";
        }, 2800);
      },
      args: [message],
    })
    .catch(() => {
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icon128.png",
        title: "PlaySnip",
        message,
      });
    });
}
