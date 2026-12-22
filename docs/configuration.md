# dsh-guard-plan-qc 配置与规则参考

本文档列出 `dsh-guard-plan-qc` 的全部插件配置键、规则表（`GP-001`–`GP-006`）、规则级参数、材料格式与依据标准。

## 插件配置键

全部可调参数定义在 `src/config.ts` 的 Schemastery `Config` 中，可在 `cordis.yml` / profile patch 中覆盖。按 `id` 覆盖会替换整行，请重述所有需要的键。

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/guard-plan-qc.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用条目会逐条记录在 `skipped` 中 |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 规则清单（`rules/guard-plan-qc.yaml`）

| 规则 | 核对内容 | 严重级 | 依据类别 |
|---|---|---|---|
| `GP-001` | 每行填写品名、规格型号与配置数量 | `info` | `institutional-configuration` |
| `GP-002` | 配置数量可解析为大于零的数字（与「数量为零」分开报告） | `warn` | `derived-from-principle` |
| `GP-003` | 配置数量与配置人数 × 每人基数相符（出厂未配置，默认进 `skipped`） | `info` | `institutional-configuration` |
| `GP-004` | 发放日期落在表头声明的配置期间（`periodFrom`–`periodTo`）内 | `warn` | `derived-from-principle` |
| `GP-005` | 有效截止日期晚于发放日期（同一行同时具备两日期时执行） | `warn` | `derived-from-principle` |
| `GP-006` | 配置表覆盖本机构要求的用品类别（出厂未配置，默认进 `skipped`） | `info` | `institutional-configuration` |

## 规则级参数

| 规则与键 | 默认值 | 说明 |
|---|---|---|
| `GP-001` `requiredFields` | `[品名, 规格型号, 配置数量]` | 每行必填栏目名，可替换为本机构表式列名 |
| `GP-002` `checkQuantity` | `true` | 设为 `false` 时停止核对配置数量 |
| `GP-003` `factors` | `[]` | 每人基数清单，如 `[{ match: 绝缘手套, perPerson: 2, tolerance: 0 }]` |
| `GP-006` `requiredCategories` | `[]` | 本工程必须覆盖的用品类别，如 `[安全帽, 绝缘手套, 安全带]`；亦可逐次调用传入 |

## 材料格式与工具参数

- **工具名**：`guard_plan_qc`
- **输入格式**：JSON 或 YAML，顶层支持 `subject`、`headcount`、`periodFrom`、`periodTo` 与 `rows[]`。配置数量按字符串解析，支持带单位写法（如 `2双`、`1,200`、`１２`、`1.5`）。
- **结构化输出**：返回 `issues`、`skipped`、`clean`、`execution` 与非致命读取提示 `warnings`。

## 依据的标准与引文状态

| 文件 | 文号与核验状态 | 引用规则 |
|---|---|---|
| 《个体防护装备配备规范》 | GB 39800.1—2020（强制性国家标准，2020-12-24 发布、2022-01-01 实施；本次未取得逐字条文） | `GP-001`–`GP-006` |

- 所有规则 `excerpt` 均如实注明「未取得原文」，严重级封顶 `warn` 或 `info`，并由 `check:citations` 与基线文件 `rules/citations-baseline.json` 把关。
