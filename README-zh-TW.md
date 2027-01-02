# dsh-guard-plan-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-guard-plan-qc` 是一款面向安全員與勞保用品管理員的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的勞動防護用品配置表（表頭聲明配置人數與配置期間，每種用品一行），依據隨包規則庫 `rules/guard-plan-qc.yaml`（`GP-001`–`GP-006`）逐列核對品名規格、配置數量可解析性、人均基數推算、發放日期區間、有效截止日期先後及本機構必配用品類別覆蓋，輸出精確到列與欄的覆核差異清單。

![dsh-guard-plan-qc 工具卡片截圖](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### 裝完後第一句試試

> 用內建範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(內建範例路徑：`samples/quickstart/input/GP-001-unsafe.json`，零準備直接可測)*

2. 建置後以內建範例驗證：

```sh
node samples/quickstart/run.mjs --json
```

期望輸出摘要：`{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}`。移除請執行 `dsh plugin --profile <name> remove dsh-guard-plan-qc`。

## 核心能力

- **六條規則覆蓋配置表核心維度**：核對必填三欄（`GP-001`）、數量正數解析（`GP-002`）、配置人數 × 每人基數推算（`GP-003`）、發放日期落於配置期間（`GP-004`）、有效截止日期晚於發放日期（`GP-005`）與必配類別覆蓋（`GP-006`）。
- **寬容的表格匯出解析**：配置數量按字串讀取，相容 `2双`、`1,200`、`１２`、`1.5` 等常見寫法，並將「無法解析」與「數量為零」分開報告。
- **誠實的引文與未執行機制**：`factors` 與 `requiredCategories` 出廠為空，未設定時明確記入 `skipped`；因未取得 GB 39800.1—2020 逐字條文，所有規則封頂 `warn` 或 `info`。
- **唯讀與非裁決設計**：原件永不修改，僅列出差異並附帶非致命解析提示 `warnings`。

## 工作原理

外掛將配置表表頭聲明（`headcount`、`periodFrom`、`periodTo`）與逐列資料 `rows[]` 送入純函式規則引擎，按 6 條規則分流產出 `issues` 與 `skipped`，全程不聯網、不呼叫模型、不寫檔。

![dsh-guard-plan-qc 核對流程結構圖](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## 命令、工具與介面

- **工具**：`guard_plan_qc`（接受 JSON/YAML 材料路徑或內聯內容；完整參數與規則表見 [docs/configuration.md](docs/configuration.md)）。
- **介面**：不註冊額外用戶端 slot 或命令，結果透過 DSH 宿主工具結果卡直接渲染為 Markdown 核對報告與結構化 JSON。

## 設定

外掛級設定支援 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`，規則級支援自訂 `requiredFields`、`factors` 與 `requiredCategories`。完整設定參考見 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## 安全邊界、權限與已知限制

- **執行權限**：純本機唯讀 ESM 外掛，`network: false`、`writes: []`，不聯網、不呼叫外部模型、不修改原件。
- **不內建配備標準數值**：不硬編碼每人配備基數或崗位必配清單，也不判定防護等級或整體合規性，結論留給職業健康與安全專業人員。
- **引文缺口說明**：未包含 GB 39800.1—2020 逐字條文，由 `check:citations` 與 `rules/citations-baseline.json` 嚴格限制嚴重級不得超過 `warn`/`info`。

## 相容性

- **宿主與執行期**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）、Node.js `^24.22.3 || >=26.13.1`、套件管理器 `pnpm@11.28.5`。
- **變更紀錄**：版本演進與相容調整見 [CHANGELOG.md](CHANGELOG.md)。

## 擴充與進階

- **依本機構表式客製**：複製 `rules/guard-plan-qc.yaml`，調整 `GP-001` 的 `requiredFields`、補充 `GP-003` 的 `factors` 與 `GP-006` 的 `requiredCategories`，再透過 `rulesFile` 載入。
- **對話內轉換**：Excel 配置表可先匯出為 JSON/YAML，或在 DSH 對話中整理為標準結構後呼叫 `guard_plan_qc`。

## FAQ

**外掛會直接告訴我「該配什麼用品、每人配幾件」嗎？**
不會。每人基數（`factors`）與必配類別（`requiredCategories`）取決於具體工程的危害辨識結果，出廠皆為空並在未設定時記入 `skipped`。

**配置數量填「若干」和填「0」的提示一樣嗎？**
不一樣。`GP-002` 將不可解析文字與不大於零的數值分開報告，便於分別修正。

**表裡寫「安全帽」而清單寫「安全頭盔」，會報未覆蓋嗎？**
會。`GP-006` 依品名與規格型號做字面包含比對，建議在 `requiredCategories` 中列出常用別名或統一用詞。

## 生態與互操作

本外掛屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-hazchem-check`、`dsh-hazplan-check`、`dsh-hidden-risk-map` 協同使用。完整清單見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行型別檢查、單元測試、`check:citations`、README 同步校驗、自包含校驗與鎖檔檢查。本專案採用 [Apache-2.0](LICENSE) 授權條款。
