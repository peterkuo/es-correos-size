# es-correos-size 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。
- 每次交付內容修改後先核對 `origin/main`（若已建倉），第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有規範與地區豁免（ES / (A) 類硬地區限定）

- **地區分類**：本專案屬於 `webapp-kit/languages.md` 定義之 **(A) 類硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`ES`**（Spain），公開清單 `webApps` 投遞標記為 `data-region="ES"`。
- **介面語系政策（Beta 期）**：依 `webapp-kit/languages.md` 與產線規範，Beta 期產品內文 UI **提供西班牙語（`es`）與英語（`en`）**，其餘首選語系自動回退至 `en`；公開清單 `tools/directory-names.json` 維持完整 18 語系簡短名稱並註明適用西班牙（Spain / España）。轉正式版前依規範補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。
- **目前版號狀態**：首版標記為 `v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。
- **免責底線**：主畫面結果區與「？」說明頁須清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 年度 Correos 官方常數來源（Peninsula/Balearic 零售 PVP、體積重 `(L×W×H)/6000`、標準 `L+W+H ≤ 210 cm` 與 Máximo Extra `≤ 270 cm`）。
