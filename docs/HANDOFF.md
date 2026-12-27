# buy-vs-rent 專案交接

> **狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**

## 目標與使用情境
- 產品名稱：**買房 vs 租房精算師 / Buy vs Rent Calc**（Top 100 公投榜 #040，財務投資與消費理財）。
- 專案代號／資料夾／未來儲存庫／Pages 路徑：`buy-vs-rent`（`/buy-vs-rent/`）。
- 定位分類：**(C) 可泛化工具**（不加 `data-region` 硬地區限定；提供台北 TWD、美國 USD、東京 JPY 三組預設與 9 種幣別）。
- 目標裝置：全裝置 RWD（桌面 `1280×800` 雙欄＋手機 `390×844` 單欄結論優先）。無特殊硬體需求、零後端、零廣告、零登入、無大型 AI 模型與 COOP/COEP。

## 使用者已確認的偏好、專案例外及原因
- 使用者當次明確授權一次完成：從零實作、自動化驗收、本機 Git 首次提交、填妥 18 語系 `tools/directory-names.json`、登記 Local `catalog.mjs`、釋放鎖。
- **GH 單線發布解耦**：未執行 `gh repo create`、未推送 GitHub、未修改 `webApps` 公開清單，統一交由「GH 發布員」處理。
- **Beta 標記**：`version.js` 維持嚴格格式 `const RELEASE = 'v001';`，頁首低調顯示 `v001 · Beta`；公開清單收錄時同步加上 `Beta` 標籤。
- **Beta 語系範圍**：介面先提供繁體中文（`zh-TW`）與英文（`en`）雙語；其他首選語系依 `languages.md` 回落英文。`tools/directory-names.json` 已填妥完整 18 語系名稱。

## 檔案分工、資料保存、版本與快取機制
- 核心檔案：`index.html`、`style.css`、`calc.js`（純函式月度模擬與守恆求解器）、`chart.js`（純原生 SVG 圖表與觸控 scrub tooltip）、`app.js`、`locales.js`、`version.js`、`site.js`、`download.js`、`versions.js`、`sw.js`、`manifest.webmanifest`、`icons/app-{180,192,512}.png`。
- 資料保存：僅存本機 `localStorage`（`buy-vs-rent.language`、`buy-vs-rent.state.v1`、`buy-vs-rent.scenarios.v1`），支援最多 8 組情境、一鍵 JSON 備份還原與 CSV 匯出；分享連結僅編碼於 URL `#fragment`。
- 快取隔離：沿用 `webapp-kit` 雙模式快取（瀏覽器自動查版 vs 主畫面手動「檢查更新並安裝」）；`sw.js` 完整快取 `./calc.js` 與 `./chart.js`。
- 歷史版本：`history/index.json` 為首版空陣列 `[]`。

## 單檔離線版產生與驗收、授權和素材來源
- `offline.html` 由 `node tools/offline.mjs`（經 `prepare-preview.mjs` 呼叫）產生，內嵌 `style.css`、`version.js`、`locales.js`、`calc.js`、`chart.js`、`app.js` 與完整 MIT `LICENSE`，保留 `feedback` 白名單連結，無任何外部資源或統計腳本。
- 圖示由 `tools/icons.mjs` 原創生成（深松綠背景＋極簡屋頂與交叉折線）。授權為 MIT（`Copyright (c) 2026 TaiOne`），詳見 `docs/RIGHTS.md`。

## 本次更新的通用偏好與範本同步狀態
- 查核日期：2026-12-26。基於 `webapp-kit` 最新範本建立（含 `.webapp-kit` 基準、`docs/WEBAPP-RULES.md` 快照）。
- 已套用 `TASTE.md` 美學品味（極簡建築紙感配色、等寬數字、無廉價 emoji、R053 分享鍵置於主頁頂列、頂端安全區留白 `env(safe-area-inset-top) + var(--top-gap)`、意見與許願箱連結）。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- **Local `catalog.mjs`**：將於本機提交前後執行 `--add buy-vs-rent` 與 `--refresh` 登記完成（結果詳見收尾回報）。
- **GitHub 公開 `webApps` 目錄**：尚未登記（**待 GH 發布員單線建倉、Pages 啟用與投遞 `directory-queue`**）。
- `tools/directory-names.json`：18 語系已填妥並通過 `validateDirectoryNames` 驗證。

## 本機預覽、測試、建置及發布指令
```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址（待 GH 發布員執行）
- 目標儲存庫：`peterkuo/buy-vs-rent`（公開）
- 分支與來源：`main` 根目錄
- 預期正式網址：`https://peterkuo.github.io/buy-vs-rent/`
- 建議英文 About：`Calculate your exact buy-vs-rent crossover year offline with appreciation, inflation, opportunity cost, closing fees, taxes, and renovation.`
- 公開清單建議顯示標籤：`Beta`（不加 `data-region`）

## 如何查核線上版本與本機待發布內容
- 尚未建立遠端儲存庫與 GitHub Pages；本機分支 `main` 為乾淨首版提交 `v001`。

## 統計、搜尋驗證及索引狀態
- GoatCounter 端點：`https://taione.goatcounter.com/count`，固定路徑 `/buy-vs-rent/`、固定標題 `buy-vs-rent`，僅於 `https://peterkuo.github.io/buy-vs-rent/` 頂層線上可見時送出一次（不帶參數／`#fragment`／輸入）。目前僅完成模擬測試，正式上線後待核對。
- Google Search Console：待正式上線後依需求逐案確認。

## 已測項目與結果、實機待測項目
- 自動化測試已全數通過（2026-12-26）：
  - `node --test tools/verify.mjs`：19/19 PASS（含數學守恆恆等式、寬限期與零利率邊界、平衡月租求解器殘差、URL `#hash` 往返、CSV 匯出、繁英雙語完整性與 fallback、無重複 id、18 語系 `directory-names.json`、單檔離線 `offline.html`、`sw.js` 隔離與手動更新、GoatCounter 隱私隔離、歷史版本空索引與隔離建置器、無孤兒互動控件）。
  - `webapp-kit/tools/stability-lint.mjs buy-vs-rent`：0 error(s), 0 warn(s)。
  - `webapp-kit/tools/stability-smoke.mjs buy-vs-rent`：5/5 gates PASS。
  - 無頭 Edge CDP 實測（桌面 `1280×800`、手機 `390×844` 與 `file:///.../offline.html`）：0 `console.error` / `pageerror` / 失敗請求、無水平溢位、全可見互動控件 hit-test 通過且手機觸控高 ≥ 44px、預設／頁籤／進階假設／語系切換／情境儲存與重整還原／復原 Toast／分享 `#hash`／說明彈窗全流程走通。
- 待實機驗證：iPhone / iPad Safari 加入主畫面與直橫向安全區、Android Chrome 安裝與觸控 scrub 圖表、正式站 GoatCounter 請求入帳。

## 已知限制與下一步
- 已知限制：`v001 · Beta` 未內建各國房地合一／土增稅／資本利得稅；雙語 UI 尚未補齊至全 18 語系。
- 下一步：
  1. 由常駐窗口「**GH 發布員**」單線執行建倉 `peterkuo/buy-vs-rent`、推送 `main`、啟用 Pages、線上驗收與投遞 `directory-queue`（帶 `Beta` 標籤）。
  2. 後續轉正前補齊全 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T11:45:09.705Z
- **GitHub 儲存庫**：https://github.com/peterkuo/buy-vs-rent（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/buy-vs-rent/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs buy-vs-rent --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 3 CSS 回補（v002，2026-12-27）
- 補齊全域 `[hidden] { display: none !important; }`（R105），升版 `v001 -> v002` 並重建 `offline.html`。
- 驗證：`node --test tools/verify.mjs` 19/19 PASS、`stability-lint` 0 error、`stability-smoke` 8/8 PASS。
