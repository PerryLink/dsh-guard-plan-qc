# dsh-guard-plan-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-guard-plan-qc` é um plugin offline somente leitura para DeepSeek Harness (DSH) voltado a profissionais de segurança e gestores de EPI. Ele lê planilhas de alocação de EPI em JSON/YAML e verifica `rules/guard-plan-qc.yaml` (`GP-001`–`GP-006`) quanto a campos obrigatórios, quantidades positivas válidas, proporção por trabalhador, datas de entrega dentro do período, validade posterior à entrega e categorias obrigatórias.

![Cartão da ferramenta dsh-guard-plan-qc](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### Experimente logo após instalar

> Execute esta verificação no exemplo incluído e informe quantos problemas foram encontrados e seus níveis de severidade.

*(Exemplo incluído: `samples/quickstart/input/GP-001-unsafe.json`)*

2. Após compilar, execute o exemplo incluído:

```sh
node samples/quickstart/run.mjs --json
```

Saída esperada: `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}`. Para remover, execute `dsh plugin --profile <name> remove dsh-guard-plan-qc`.

## Recursos principais

- **Seis regras de consistência**: Campos obrigatórios (`GP-001`), quantidades positivas (`GP-002`), efetivo × fator por pessoa (`GP-003`), entrega dentro do período (`GP-004`), validade posterior à entrega (`GP-005`) e categorias obrigatórias (`GP-006`).
- **Parsing amigável para planilhas**: Interpreta quantidades com unidades ou dígitos de largura total (`2双`, `1,200`, `１２`, `1.5`), separando texto inválido de valores zero ou negativos.
- **Omissões explícitas e citações honestas**: `factors` e `requiredCategories` vêm vazios (`skipped`); sem o texto integral da GB 39800.1—2020, todas as severidades têm teto em `warn`/`info`.
- **Somente leitura e sem parecer legal**: Nunca altera arquivos originais e devolve `issues`, `skipped` e `warnings` estruturados.

## Como funciona

O plugin combina cabeçalho (`headcount`, `periodFrom`, `periodTo`) e linhas `rows[]` em um motor puro em memória, produzindo `issues[]` e `skipped[]` sem rede nem chamadas de modelo.

![Fluxo de arquitetura dsh-guard-plan-qc](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## Comandos, ferramentas e interface

- **Ferramenta**: `guard_plan_qc` (aceita caminhos JSON/YAML ou material inline; detalhes em [docs/configuration.md](docs/configuration.md)).
- **Interface**: Renderiza diretamente no cartão de resultados do DSH.

## Configuração

Opções de topo incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; no nível de regra, suporta `requiredFields`, `factors` e `requiredCategories`. Veja [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin ESM local somente leitura (`network: false`, `writes: []`).
- **Sem cotas fixas embutidas**: Não fixa quantidades por pessoa nem listas obrigatórias de EPI e não avalia classes de proteção ou conformidade legal.
- **Guardas de citação**: Sem trechos literais da GB 39800.1—2020, `check:citations` garante o teto de severidade.

## Compatibilidade

- **Host e Runtime**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` e `pnpm@11.28.5`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Modelos da organização**: Copie `rules/guard-plan-qc.yaml`, configure `requiredFields`, `factors` e `requiredCategories` e aponte via `rulesFile`.
- **Conversão no chat**: Exporte planilhas Excel para JSON/YAML antes de invocar `guard_plan_qc`.

## Perguntas frequentes

**O plugin informa quais EPIs ou quantidades minha obra precisa?**
Não. `factors` e `requiredCategories` dependem da avaliação de riscos local e vêm vazios (`skipped`) até serem configurados.

**Células inválidas e quantidade zero são relatadas da mesma forma?**
Não. `GP-002` distingue texto não analisável de números menores ou iguais a zero.

**Variações de nomenclatura correspondem automaticamente?**
`GP-006` faz correspondência literal de substring; inclua aliases comuns em `requiredCategories`.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da PerryLink ao lado de `dsh-hazchem-check`, `dsh-hazplan-check` e `dsh-hidden-risk-map`. Lista completa em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes, `check:citations`, sincronização de README, verificação autocontida e lockfile. Licenciado sob [Apache-2.0](LICENSE).
