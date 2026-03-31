// ── Browser HTTPing for gethomepage (手動指定版) ──────────────────────────
const HTTPING_INTERVAL = 15000;
const HTTPING_TIMEOUT  = 5000;
const HTTPING_SAMPLES  = 3;
const TRIGGER_KEYWORD  = '[ping]'; // 只有包含此關鍵字的服務才 Ping

const _history = {};

async function httpPing(url) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const img = new Image();
    
    // 設定超時
    const timer = setTimeout(() => {
      img.src = "";
      resolve({ online: false, ms: null });
    }, HTTPING_TIMEOUT);

    img.onload = () => {
      clearTimeout(timer);
      const ms = Math.round(performance.now() - t0);
      resolve({ online: true, ms });
    };

    img.onerror = () => {
      clearTimeout(timer);
      // 💡 關鍵：在自簽名證書下，雖然會報 SSL 錯誤，
      // 但只要伺服器有「回應」這個請求（即便報錯），通常會比掛掉快。
      // 如果 onerror 觸發得很快，通常代表伺服器是在線的。
      const ms = Math.round(performance.now() - t0);
      if (ms < HTTPING_TIMEOUT) {
        resolve({ online: true, ms });
      } else {
        resolve({ online: false, ms: null });
      }
    };

    // 加上隨機參數防止快取
    img.src = `${url}${url.includes('?') ? '&' : '?'}_hp=${Date.now()}`;
  });
}

function recordSample(url, ms) {
  if (!_history[url]) _history[url] = [];
  _history[url].push(ms);
  if (_history[url].length > HTTPING_SAMPLES) _history[url].shift();
}

function avgMs(url) {
  const h = _history[url];
  return (h && h.length > 0) ? Math.round(h.reduce((a, b) => a + b, 0) / h.length) : null;
}

function tier(ms) {
  if (ms === null) return 'offline';
  if (ms < 80)    return 'good';
  if (ms < 250)   return 'warn';
  return 'slow';
}

function injectBadge(card, url) {
  if (card.querySelector('.hp-ping')) return;

  const badge = document.createElement('span');
  badge.className = 'hp-ping';
  badge.textContent = '…';

  const target = card.querySelector('[class*="title"], h2, h3') || card;
  target.appendChild(badge);

  async function refresh() {
    badge.dataset.state = 'checking';
    const { online, ms } = await httpPing(url);
    if (online) {
      recordSample(url, ms);
      const avg = avgMs(url);
      badge.textContent = `${avg} ms`;
      badge.dataset.state = tier(avg);
    } else {
      badge.textContent = 'offline';
      badge.dataset.state = 'offline';
    }
  }

  refresh();
  setInterval(refresh, HTTPING_INTERVAL);
}

function scanCards() {
  // 找出所有帶連結的卡片
  const anchors = document.querySelectorAll('[class*="service"] a[href^="http"], li a[href^="http"]');

  anchors.forEach(a => {
    const card = a.closest('[class*="service"]') || a.closest('li');
    if (!card) return;

    // 檢查卡片文字內容是否包含觸發關鍵字
    if (card.innerText.includes(TRIGGER_KEYWORD)) {
      const url = a.getAttribute('href');
      
      // 清除 UI 上的 [ping] 關鍵字以免影響美觀
      // 這裡簡單處理：在 card 內搜尋包含該文字的節點並替換
      const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null, false);
      let node;
      while (node = walker.nextNode()) {
        if (node.nodeValue.includes(TRIGGER_KEYWORD)) {
          node.nodeValue = node.nodeValue.replace(TRIGGER_KEYWORD, '').trim();
        }
      }
      
      injectBadge(card, url);
    }
  });
}

const _observer = new MutationObserver(() => {
  if (document.querySelector('[class*="service"]')) {
    _observer.disconnect();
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

