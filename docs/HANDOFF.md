# es-correos-size 接手紀錄

## 專案定位與地區標記
- **產品名稱**：Correos Size & Rate Calc（中文：西班牙 Correos 郵資尺寸試算）
- **Slug / Repo**：`es-correos-size` / `peterkuo/es-correos-size`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ES`**（Spain，公開清單 `webApps` 標記 `data-region="ES"`）。
- **語系政策**：依 `webapp-kit/languages.md` 與產線規格，Beta 期產品內文 UI 提供 `es` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附西班牙地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示（`180/192/512`）、`node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License；`#moreApps` 僅置於「？」彈窗底部，`#share` 依 R053 置於「？」彈窗頂端。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-correos-size --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-correos-size
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前階段**：已完成本機 `v001 · Beta` 實作、驗收、獨立 Git 初始化（`main` 分支）與乾淨本機提交，已登記本機 `catalog.mjs`（Local 清單）。
- **待辦交接**：**待 GH 發布員統一建倉（`peterkuo/es-correos-size`）、推送 `origin/main`、啟用 GitHub Pages 與投遞 `directory-queue`（標註 `data-region="ES"` 與 `Beta` 標籤）**。本開發對話依 GH 單線發布解耦規範，不執行 `gh repo create` 或 `git push`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` Carta Normalizada 20g/5mm 邊界、Paq 體積重 `÷6000`、`L+W+H ≤ 210 cm` 與 Máximo Extra `+35%`、`(A)` 類 `[es, en]` 語系回退、18 語 `directory-names.json`、離線單檔外部連結精確白名單、SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs es-correos-size --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs es-correos-size`：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`en`/`es`、`file://offline.html`、預設切換、Reset+Undo、`?` 彈窗與 `#moreApps`/`#share`）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規與費率依據（2025–2026 西班牙 Correos 官方國內零售 PVP，含 IVA，Península & Baleares）：
  - **Carta Ordinaria / Certificada**：最大 `L+W+H ≤ 90 cm`、單邊 `≤ 60 cm`、最小 `14 × 9 cm`、上限 `2 kg`；**Normalizada（≤ 20 g 最低檔）**須滿足 `14–23.5 × 9–12 × ≤ 0.5 cm`，否則降歸 `20–50 g` 檔（2026：Ordinaria `0.96 € / 1.15 € / 1.75 € / 3.70 € / 6.90 € / 7.45 €`；Certificada `5.74 € / 5.93 € / 6.53 € / 8.48 € / 11.68 € / 12.23 €`）。
  - **Paq Estándar / Paq Premium**：標準尺寸 `L+W+H ≤ 210 cm`、單邊 `≤ 120 cm`、最小 `14.5 × 10 cm`；**Máximo Extra** 放寬至 `270 cm`（單邊 `≤ 170 cm`）加收約 `35%` 附加費；實重上限 `30 kg`，體積重 `(L×W×H) / 6000`（`167 kg/m³`，上限 `60 kg`）取較高者計價（2026 基準：`Paq Estándar 13.65–44.27 €`、`Paq Premium 15.35–48.90 €`）。

## 已知限制與下一步
- 本機試算採 Península / Baleares 門市零售 PVP；Canarias、Ceuta、Melilla 及企業合約價／線上折扣可能不同。
- 轉正式版（移除 `Beta`）前須補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T22:36:02.777Z
- **GitHub 儲存庫**：https://github.com/peterkuo/es-correos-size（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/es-correos-size/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs es-correos-size --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
