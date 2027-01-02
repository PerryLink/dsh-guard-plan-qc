# `dsh-guard-plan-qc` 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场展示与 README 视觉资产补拍（推荐分辨率 `1440×900`，脱敏样例数据）。

## 镜头 1：工具卡片与行级差异定位（已有实拍：`docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png`）
- **输入样例**：`samples/quickstart/input/GP-001-unsafe.json`
- **展示重点**：`guard_plan_qc` 工具卡片清晰展示 `issueCount: 1`（`info: 1`）与 `skippedCount: 3`，高亮发放/有效截止日期与数量解析核查明细。

## 镜头 2：快速上手首跑与 JSON 报告（已有实拍：`docs/assets/quickstart.png`）
- **操作步骤**：发送首跑提示词或执行 `node samples/quickstart/run.mjs --json`。
- **展示重点**：展示 `GP-001`–`GP-006` 离线核查结果，以及 `factors`/`requiredCategories` 未配置时诚实进入 `skipped` 的零误报设计。

## 镜头 3：企业劳保配备基数与必配清单扩展（可选补拍）
- **操作步骤**：在自定义 `rulesFile` 中补充 `factors` 与 `requiredCategories` 后复核样例。
- **展示重点**：体现按岗位危害辨识定制配备基数与纯本地只读（`network: false`）权限边界。
