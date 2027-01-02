# dsh-guard-plan-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-guard-plan-qc`은 안전관리자와 보호구(PPE) 담당자를 위한 DeepSeek Harness(DSH) 오프라인 읽기 전용 점검 플러그인입니다. JSON/YAML 형식의 보호구 지급 계획표를 읽어 `rules/guard-plan-qc.yaml`(`GP-001`–`GP-006`)으로 필수 열, 양수 수량 파싱, 인원×1인 기준 수량 검증, 지급일 기간 내 여부, 유효기한 순서 및 필수 보호구 분류 포함 여부를 행 단위로 점검합니다.

![dsh-guard-plan-qc 도구 카드](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## 빠른 시작

1. 플러그인 설치:

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### 설치 후 바로 해볼 첫 질문

> 내장 샘플로 이 검사를 실행해서 발견된 이슈 개수와 심각도를 알려줘.

*(내장 샘플: `samples/quickstart/input/GP-001-unsafe.json`)*

2. 빌드 후 내장 샘플로 실행 검증:

```sh
node samples/quickstart/run.mjs --json
```

예상 출력: `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}`. 제거는 `dsh plugin --profile <name> remove dsh-guard-plan-qc`입니다.

## 핵심 기능

- **6개 규칙으로 계획표 일관성 점검**: 필수 열(`GP-001`), 양수 수량 파싱(`GP-002`), 인원×1인 기준(`GP-003`), 지급 기간 내 날짜(`GP-004`), 유효기한 순서(`GP-005`), 필수 보호구 분류(`GP-006`).
- **스프레드시트 친화적 수량 파싱**: 단위나 전각 숫자가 포함된 문자열(`2双`, `1,200`, `１２`, `1.5`)을 처리하며 파싱 불가와 0 이하 값을 구분합니다.
- **명시적 `skipped` 및 정직한 인용**: `factors`와 `requiredCategories`는 기본 비어 있어 미설정 시 `skipped`로 보고되며, GB 39800.1—2020 원문 미포함으로 심각도는 `warn`/`info`로 제한됩니다.
- **읽기 전용·비판정 출력**: 원본 파일을 수정하지 않고 구조화된 `issues`, `skipped`, `warnings`를 반환합니다.

## 작동 방식

헤더(`headcount`, `periodFrom`, `periodTo`)와 행 데이터 `rows[]`를 순수 함수 규칙 엔진으로 평가하여 네트워크·모델 호출 없이 `issues`와 `skipped`를 생성합니다.

![dsh-guard-plan-qc 워크플로](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## 명령, 도구 및 UI

- **도구**: `guard_plan_qc`(JSON/YAML 경로 또는 인라인 입력 지원; 상세는 [docs/configuration.md](docs/configuration.md)).
- **UI**: DSH 호스트 도구 결과 카드에 직접 렌더링됩니다.

## 설정

상위 설정으로 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`를, 규칙 설정으로 `requiredFields`, `factors`, `requiredCategories`를 지원합니다. 전체 설정은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## 보안 경계, 권한 및 알려진 제한 사항

- **권한**: 순수 로컬 읽기 전용 ESM 플러그인(`network: false`, `writes: []`).
- **지급 기준 수치 미내장**: 1인당 지급량이나 필수 PPE 목록을 하드코딩하지 않으며 보호 등급이나 법적 적합성 판정은 전문가에게 맡깁니다.
- **인용 가드레일**: GB 39800.1—2020 원문 미포함으로 `check:citations`가 심각도 상한을 강제합니다.

## 호환성

- **호스트 및 런타임**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원), Node.js `^24.22.3 || >=26.13.1`, `pnpm@11.28.5`.
- **변경 이력**: [CHANGELOG.md](CHANGELOG.md) 참고.

## 확장 및 고급 활용

- **기관 템플릿**: `rules/guard-plan-qc.yaml`을 복사해 `requiredFields`, `factors`, `requiredCategories`를 구성하고 `rulesFile`로 연결하세요.
- **대화 내 변환**: Excel 표를 JSON/YAML로 내보낸 뒤 `guard_plan_qc`를 호출할 수 있습니다.

## FAQ

**현장에 어떤 보호구를 몇 개 지급해야 하는지 알려주나요?**
아니요. `factors`와 `requiredCategories`는 현장 위험성 평가에 따라 달라지므로 기본값이 비어 있습니다(`skipped`).

**파싱 불가 텍스트와 숫자 0은 같게 보고되나요?**
아니요. `GP-002`는 파싱 불가 문자열과 0 이하 수치를 구분해 보고합니다.

**품목 명칭 표기가 다르면 매칭되나요?**
`GP-006`은 문자열 포함 비교를 사용하므로 `requiredCategories`에 기관 표준 명칭을 함께 등록하세요.

## 생태계 및 상호운용성

PerryLink의 DeepSeek Harness 플러그인 패밀리에 속하며 `dsh-hazchem-check`, `dsh-hazplan-check`, `dsh-hidden-risk-map`과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 타입 체크, 테스트, `check:citations`, README 동기화, 자체 포함 검증, 락파일 검증을 수행합니다. [Apache-2.0](LICENSE) 라이선스를 따릅니다.
