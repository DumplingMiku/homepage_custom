# Homepage 自定義腳本與樣式

針對 [gethomepage](https://gethomepage.dev/) 儀表板的自定義 JS 與 CSS 增強功能。

## 功能特點

### 1. 瀏覽器端 HTTPing (延遲監控)
自動為所有帶有 `href` 連結的服務卡片添加延遲顯示（ms）。
- **實時更新**：每 15 秒自動刷新一次。
- **視覺回饋**：根據延遲時間顯示不同顏色（綠色 < 80ms, 黃色 < 250ms, 橘色 ≥ 250ms, 紅色代表斷線）。
- **平均值計算**：取最近 3 次採樣的平均值，避免數值劇烈跳動。

### 2. Minecraft 狀態增強
優化了 Minecraft 伺服器組件的顯示方式：
- **狀態燈號**：在卡片標題處直接添加發光的狀態燈（綠色在線 / 紅色離線）。
- **可折疊組件**：預設隱藏詳細的 widget 資訊，點擊卡片即可展開或收合（查看人數、版本等）。
- **自動佈局**：優化了 Minecraft 服務組組別的捲軸與顯示。

## 安裝步驟

1.  **CSS**：將 `custom.css` 的內容複製到 homepage 的 `config/custom.css` 中。
2.  **JS**：將 `custom.js` 的內容複製到 homepage 的 `config/custom.js` 中。
3.  **服務配置**：正常配置 `services.yaml`。只要服務設有 `href`，延遲標籤就會自動出現。

## 配置範例

```yaml
- Google:
    icon: google
    href: https://google.com
    description: "[ping]" # JS 會自動在此處附加延遲標籤

- Minecraft:
    icon: minecraft
    widget:
      type: minecraft
      url: tcp://localhost:25565
```

## 檔案說明
- `custom.js`: 包含 Ping 邏輯與 Minecraft UI 交互處理。
- `custom.css`: 包含標籤樣式、動畫與佈局優化。
- `service.yaml`: 範例配置檔。
