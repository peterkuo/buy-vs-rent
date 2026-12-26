# buy-vs-rent 專案規則

此為獨立的 GitHub Pages Web App「買房 vs 租房精算師 / Buy vs Rent Calc」（Top 100 公投榜 #040），屬 **(C) 可泛化財務試算工具**（不標記 `data-region` 硬地區限定，支援多幣別與台北／美國／東京快速範例）。

- 先讀相鄰 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。
- 固定開工閱讀順序：`README.md` → `docs/HANDOFF.md` → `docs/KNOWLEDGE.md`（先讀第一、二層）→ `docs/RIGHTS.md`。
- 本專案為純前端靜態網頁（零後端、零廣告、免登入、零外部執行期 CDN、無需 COOP/COEP），採 **逐月現金流模擬與等額期初資金機會成本守恆公式**。
- `v001 · Beta` 階段採繁體中文（`zh-TW`）與英文（`en`）雙語 UI，轉正前（移除 `Beta` 標記前）需補齊全 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。`tools/directory-names.json` 首版即填妥 18 語系名稱。
- 分享連結僅將數值參數編碼於 URL `#fragment`，絕不送往伺服器或 GoatCounter；所有試算與情境備份僅存本機 `localStorage`。
- 交付指令：`node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node tools/preview.mjs`。
- 發布規範：遵循「新 App 首發 GH 單線解耦」，首發建倉、推送與 Pages 啟用交由常駐窗口「GH 發布員」處理；本專案版號來源 `version.js` 維持嚴格格式 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta`。
