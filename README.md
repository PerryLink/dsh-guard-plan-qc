# dsh-guard-plan-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,469**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-guard-plan-qc)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-guard-plan-qc` 是一款面向安全员与劳保用品管理员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的劳动防护用品配置表（表头声明配置人数与配置期间，每种用品一行），依据随包规则库 `rules/guard-plan-qc.yaml`（`GP-001`–`GP-006`）逐行核对品名规格、配置数量可解析性、人均基数推算、发放日期区间、有效截止日期先后及本机构必配用品类别覆盖，输出精确到行与栏的复核差异清单。

![dsh-guard-plan-qc 工具卡片截图](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/GP-001-unsafe.json`，零准备直接可测)*


2. 在 profile patch 中启用插件（默认即可运行，自动使用随包 `rules/guard-plan-qc.yaml`）：

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
```

3. 验证插件已加载，并用仓库自带样例运行一次（需先执行 `pnpm run build` 生成 `lib/`）：

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-guard-plan-qc'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-guard-plan-qc'
node samples/quickstart/run.mjs --json
```

期望输出摘要：`{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}`（对应 `samples/quickstart/expected/result.json`）。卸载请执行 `dsh plugin --profile <name> remove dsh-guard-plan-qc`。

**首跑对话示例**：*「用 `guard_plan_qc` 核验我的劳保防护配置表，检查必填栏位、发放与有效截止日期逻辑及必配类别覆盖情况。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **六条规则覆盖配置表核心维度**：核对必填三栏（`GP-001`）、数量正数解析（`GP-002`）、配置人数 × 每人基数推算（`GP-003`）、发放日期落于配置期间（`GP-004`）、有效截止日期晚于发放日期（`GP-005`）与必配类别覆盖（`GP-006`）。
- **宽容的表格导出解析**：配置数量按字符串读取，兼容 `2双`、`1,200`、`１２`、`1.5` 等常见写法，并将「无法解析」与「数量为零」区分报告。
- **诚实的引文与未执行机制**：`factors` 与 `requiredCategories` 出厂为空，未配置时对应规则明确进入 `skipped`；本次未取得 GB 39800.1—2020 逐字条文，所有规则均如实标注并封顶 `warn` 或 `info`。
- **只读与非裁决设计**：原件永不修改，措辞守卫确保报告只列差异，并附带非致命解析提示 `warnings`。

## 工作原理

插件将配置表表头声明（`headcount`、`periodFrom`、`periodTo`）与逐行数据 `rows[]` 送入纯函数规则引擎，按 6 条规则分流产出 `issues` 与 `skipped`，全程不联网、不调用模型、不写文件。

![dsh-guard-plan-qc 核对流程结构图](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## 命令、工具与界面

- **工具**：`guard_plan_qc`（接受 JSON/YAML 材料路径或内联内容；完整参数与规则表见 [配置与规则参考](docs/configuration.md)）。
- **界面**：不注册额外客户端 slot 或命令，结果通过 DSH 宿主工具结果卡直接渲染为 Markdown 核对报告与结构化 JSON。

## 配置

插件级配置支持 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`，规则级支持自定义 `requiredFields`、`factors` 与 `requiredCategories`。完整配置与规则参考见 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## 安全边界、权限与已知限制

- **运行权限**：纯本地只读 ESM 插件，`network: false`、`writes: []`，不联网、不调用外部模型、不修改用户原件。
- **不内置配备标准数值**：插件不硬编码每人配备基数或岗位必配清单，也不判定某种用品的防护等级、特种劳保属性或整体合规性，结论留给职业健康与安全专业人员。
- **引文缺口说明**：规则库目前未包含 GB 39800.1—2020 逐字条文，由 `check:citations` 与 `rules/citations-baseline.json` 严格限制严重级不得超过 `warn`/`info`。

## 兼容性

- **宿主与运行时**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）、Node.js `^24.22.3 || >=26.13.1`、包管理器 `pnpm@11.28.5`。
- **变更记录**：版本演进与兼容调整见 [CHANGELOG.md](CHANGELOG.md)。

## 扩展与进阶

- **按本机构表式定制**：复制 `rules/guard-plan-qc.yaml`，调整 `GP-001` 的 `requiredFields`、补充 `GP-003` 的 `factors` 与 `GP-006` 的 `requiredCategories`，再通过 `rulesFile` 加载即可生效。
- **对话内无命令行转换**：Excel 配置表可先导出为 JSON/YAML，或在 DSH 对话中由助手整理为标准结构后直接调用 `guard_plan_qc`。

## FAQ

**插件会直接告诉我「该配什么用品、每人配几件」吗？**
不会。每人基数（`factors`）与必配类别（`requiredCategories`）取决于具体工程的危害辨识结果，出厂均为空并在未配置时记入 `skipped`，避免用通用数字误导审核。

**配置数量填「若干」和填「0」的提示一样吗？**
不一样。`GP-002` 将不可解析的文本（如「若干」）与可解析但不大于零的数值分开报告，便于分别修正录入格式或核对零配原因。

**表里写「安全帽」而清单里写「安全头盔」，会报未覆盖吗？**
会。`GP-006` 按品名与规格型号做字面包含比对，建议在 `requiredCategories` 中列出本机构常用写法或统一台账用词。

## 生态与互操作

本插件属于 [PerryLink](https://github.com/PerryLink) 维护的 DeepSeek Harness 插件家族，可与同系列安全合规核查插件（如 `dsh-hazchem-check`、`dsh-hazplan-check`、`dsh-hidden-risk-map`）协同使用。完整 99 个插件清单与状态见 [PerryLink 插件家族目录](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行类型检查、单元测试、引文守卫（`check:citations`）、README 同步校验、自包含校验与锁文件检查。本项目采用 [Apache-2.0](LICENSE) 许可证。

<!-- automd:footer -->
<!-- /automd:footer -->
