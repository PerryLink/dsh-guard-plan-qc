# dsh-guard-plan-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-guard-plan-qc` は、安全管理者および保護具（PPE）担当者向けの DeepSeek Harness（DSH）オフライン読み取り専用チェックプラグインです。JSON/YAML 形式の労働保護具支給計画表を読み込み、`rules/guard-plan-qc.yaml`（`GP-001`–`GP-006`）に基づき必須項目、正の数量解析、人員数×基準数整合、支給日範囲、有効期限順序、必須保護具カテゴリ網羅を行単位で検証します。

![dsh-guard-plan-qc ツールカード](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### インストール直後に試す一言

> 同梱サンプルでチェックを実行し、検出件数と重大度レベルを教えてください。

*(同梱サンプル：`samples/quickstart/input/GP-001-unsafe.json`)*

2. ビルド後、同梱サンプルで動作確認します：

```sh
node samples/quickstart/run.mjs --json
```

期待出力：`{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}`。アンインストールは `dsh plugin --profile <name> remove dsh-guard-plan-qc` を実行します。

## 主な機能

- **6 ルールによる支給計画整合チェック**：必須項目（`GP-001`）、正数数量解析（`GP-002`）、人員×一人当たり基準（`GP-003`）、期間内支給日（`GP-004`）、有効期限順序（`GP-005`）、必須カテゴリ網羅（`GP-006`）。
- **表計算エクスポートに寛容な数量解析**：単位や全角数字付き文字列（`2双`、`1,200`、`１２`、`1.5`）を解析し、解析不能と 0 以下を区別します。
- **誠実な引用と `skipped` 報告**：`factors` と `requiredCategories` は初期値空で未設定時は `skipped` に記録；GB 39800.1—2020 本文未同梱のため全ルール上限は `warn` / `info` です。
- **読み取り専用・非裁定出力**：元ファイルは一切変更せず、構造化された `issues`、`skipped`、`warnings` を返却します。

## 動作の仕組み

ヘッダー情報（`headcount`、`periodFrom`、`periodTo`）と行データ `rows[]` を純粋関数ルールエンジンで評価し、外部通信やファイル書き込みなしで `issues` と `skipped` を生成します。

![dsh-guard-plan-qc ワークフロー図](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## コマンド・ツール・UI

- **ツール**：`guard_plan_qc`（JSON/YAML パスまたはインライン入力対応。詳細は [docs/configuration.md](docs/configuration.md)）。
- **UI**：DSH ホストのツール結果カードで直接表示されます。

## 設定

トップレベル設定として `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`、ルール設定として `requiredFields`、`factors`、`requiredCategories` をサポートします。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## セキュリティ境界・権限・既知の制限

- **権限**：ローカル読み取り専用 ESM プラグイン（`network: false`、`writes: []`）。
- **支給基準値は非内蔵**：一人当たり支給数や必須 PPE リストはハードコードせず、保護等級や法的適合性の判定は専門担当者に委ねます。
- **引用ガード**：GB 39800.1—2020 逐語本文を含まないため `check:citations` により重大度上限を厳守します。

## 互換性

- **ホスト・ランタイム**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）、Node.js `^24.22.3 || >=26.13.1`、`pnpm@11.28.5`。
- **変更履歴**：[CHANGELOG.md](CHANGELOG.md) を参照してください。

## 拡張と応用

- **組織テンプレート化**：`rules/guard-plan-qc.yaml` を複製して `requiredFields`、`factors`、`requiredCategories` を設定し、`rulesFile` で指定します。
- **チャット内変換**：Excel 計画表を JSON/YAML へ変換してから `guard_plan_qc` を呼び出せます。

## FAQ

**どの保護具を何個支給すべきか教えてくれますか？**
いいえ。`factors` と `requiredCategories` は現場のリスク評価に依存するため既定では空（`skipped`）です。

**解析できない文字列と「0」は同じ扱いになりますか？**
いいえ。`GP-002` は解析不能テキストと 0 以下の数値を分けて報告します。

**名称の表記ゆれは一致しますか？**
`GP-006` は部分文字列一致のため、`requiredCategories` に社内表記を揃えて指定してください。

## エコシステムと相互運用

PerryLink の DeepSeek Harness プラグインファミリーに属し、`dsh-hazchem-check`、`dsh-hazplan-check`、`dsh-hidden-risk-map` と連携できます。一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は型チェック、単体テスト、`check:citations`、README 同期、自己完結検証、ロックファイル検証を実行します。[Apache-2.0](LICENSE) ライセンスで公開されています。
