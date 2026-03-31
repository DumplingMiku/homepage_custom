// ── Browser HTTPing for gethomepage ─────────────────────────────────────────
// Displays live latency (ms), online/offline status, and auto-refreshes
// for every service card with an href.
// Place this file at: config/custom.js
// ─────────────────────────────────────────────────────────────────────────────

const HTTPING_INTERVAL = 15000;  // auto-refresh every 15 s
const HTTPING_TIMEOUT  = 5000;   // abort if no response within 5 s
const HTTPING_SAMPLES  = 3;      // rolling average over N samples

// Per-service history: url → [ms, ms, …]
const _history = {};

// ── Core ping ───────────────────────────────────────────────────────────────
async function httpPing(url) {
  const probe = `${url}${url.includes('?') ? '&' : '?'}_hp=${Date.now()}`;
  const t0 = performance.now();
  try {
    await fetch(probe, {
      method: 'HEAD',
      mode: 'no-cors',     // works for cross-origin; we only need timing
      cache: 'no-store',
      signal: AbortSignal.timeout(HTTPING_TIMEOUT),
    });
    const ms = Math.round(performance.now() - t0);
    return { online: true, ms };
  } catch {
    return { online: false, ms: null };
  }
}

// ── Rolling average ──────────────────────────────────────────────────────────
function recordSample(url, ms) {
  if (!_history[url]) _history[url] = [];
  _history[url].push(ms);
  if (_history[url].length > HTTPING_SAMPLES) _history[url].shift();
}

function avgMs(url) {
  const h = _history[url];
  if (!h || h.length === 0) return null;
  return Math.round(h.reduce((a, b) => a + b, 0) / h.length);
}

// ── Quality tier ─────────────────────────────────────────────────────────────
function tier(ms) {
  if (ms === null) return 'offline';
  if (ms < 80)    return 'good';
  if (ms < 250)   return 'warn';
  return 'slow';
}

// ── Badge injection ──────────────────────────────────────────────────────────
function injectBadge(card, url) {
  if (card.querySelector('.hp-ping')) return;  // already injected

  const badge = document.createElement('span');
  badge.className = 'hp-ping';
  badge.setAttribute('aria-label', 'ping latency');
  badge.textContent = '…';

  // Attempt to place it near the service title / info area
  const target =
    card.querySelector('[class*="information"]') ||
    card.querySelector('[class*="title"]')       ||
    card.querySelector('h2, h3')                 ||
    card;
  target.appendChild(badge);

  async function refresh() {
    badge.dataset.state = 'checking';
    const { online, ms } = await httpPing(url);

    if (online) {
      recordSample(url, ms);
      const avg = avgMs(url);
      badge.textContent   = `${avg} ms`;
      badge.dataset.state = tier(avg);
      badge.title         = `Latest: ${ms} ms  •  Avg: ${avg} ms`;
    } else {
      badge.textContent   = 'offline';
      badge.dataset.state = 'offline';
      badge.title         = 'No response';
    }
  }

  refresh();
  const timer = setInterval(refresh, HTTPING_INTERVAL);
  card._hpTimer = timer;    // store so we could cancel if needed
}

// ── Scan for service cards ────────────────────────────────────────────────────
function scanCards() {
  // gethomepage wraps each service in an <li> or a container with class
  // containing "service".  We target every anchor inside such containers.
  const anchors = document.querySelectorAll(
    '[class*="service"] a[href^="http"], li a[href^="http"]'
  );

  anchors.forEach(a => {
    const url  = a.getAttribute('href');
    // Walk up to find a sensible card boundary
    const card =
      a.closest('[class*="service"]') ||
      a.closest('li')                 ||
      a.parentElement;
    if (card) injectBadge(card, url);
  });
}

// ── Boot: wait for homepage to render its cards ──────────────────────────────
const _observer = new MutationObserver(() => {
  if (document.querySelector('[class*="service"]')) {
    _observer.disconnect();
    // Small delay lets homepage finish React hydration
    setTimeout(scanCards, 500);
  }
});
_observer.observe(document.body, { childList: true, subtree: true });


//Minecraft 狀態
function applyMinecraftStatus() {
  document.querySelectorAll('.service-card').forEach(card => {
    if (card.dataset.mcSetup === '1') return;

    const blocks = card.querySelectorAll('.service-block');
    if (blocks.length < 1) return;

    // 找 STATUS block
    let isOnline = false;
    let hasStatus = false;
    blocks.forEach(block => {
      const text = block.textContent.trim();
      if (text.includes('Online') || text.includes('Offline')) {
        hasStatus = true;
        isOnline = text.includes('Online');
      }
    });
    if (!hasStatus) return;

    // 找標題列（伺服器名稱那行）
    const titleRow = card.querySelector('a, [class*="name"], span');
    const serviceContainer = card.querySelector('.service-container');
    if (!serviceContainer) return;

    // 隱藏整個 widget 區塊
    serviceContainer.style.display = 'none';

    // 在標題右側加燈號
    const headerArea = card.firstElementChild;
    if (headerArea && !card.querySelector('.mc-dot-title')) {
      const dot = document.createElement('span');
      dot.className = 'mc-dot-title';
      dot.style.cssText = `
        display:inline-block;
        width:10px;
        height:10px;
        border-radius:50%;
        background:${isOnline ? '#22c55e' : '#ef4444'};
        box-shadow:0 0 7px ${isOnline ? '#22c55e' : '#ef4444'};
        margin-left:auto;
        margin-right:8px;
        flex-shrink:0;
      `;
      // 插入到標題列最右邊
      const header = card.querySelector('div:first-child');
      if (header) {
        header.style.display = 'flex';
        header.style.alignItems = 'center';
        header.appendChild(dot);
      }
    }

    // 點擊展開/收合
    card.style.cursor = 'pointer';
    card.dataset.mcSetup = '1';
    card.dataset.mcExpanded = '0';

    card.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const expanded = card.dataset.mcExpanded === '1';
      serviceContainer.style.display = expanded ? 'none' : '';
      card.dataset.mcExpanded = expanded ? '0' : '1';
    });
  });
}

setTimeout(applyMinecraftStatus, 2000);
setInterval(applyMinecraftStatus, 8000);

