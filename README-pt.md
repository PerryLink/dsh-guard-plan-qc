# dsh-guard-plan-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,469** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-guard-plan-qc); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-guard-plan-qc` é um plugin offline e somente leitura para DeepSeek Harness (DSH) voltado a profissionais de segurança e coordenadores de EPI. Ele lê uma programação de distribuição de EPI em JSON ou YAML (cabeçalho com efetivo e período mais uma linha por item) e a verifica frente a `rules/guard-plan-qc.yaml` (`GP-001`–`GP-006`) quanto a colunas obrigatórias, quantidades numéricas positivas, consistência de razão por pessoa, limites de data de entrega, ordem de validade e cobertura de categorias obrigatórias.

![dsh-guard-plan-qc tool card screenshot](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

2. Ative-o no patch do seu perfil (funciona imediatamente com `rules/guard-plan-qc.yaml`):

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
```

3. Verifique o registro e execute o exemplo incluído (execute `pnpm run build` primeiro para gerar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-guard-plan-qc'
node samples/quickstart/run.mjs --json
```

Resumo de saída esperado: `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}` (conforme `samples/quickstart/expected/result.json`). Desinstale com `dsh plugin --profile <name> remove dsh-guard-plan-qc`.

## Principais recursos

- **Seis regras de consistência da programação**: Valida campos obrigatórios (`GP-001`), quantidades positivas analisáveis (`GP-002`), verificações de efetivo × fator por pessoa (`GP-003`), datas de entrega dentro do período declarado (`GP-004`), datas de validade posteriores às de entrega (`GP-005`) e categorias obrigatórias de EPI (`GP-006`).
- **Análise de quantidades amigável para planilhas**: Lê quantidades como texto com suporte a unidades e dígitos de largura total (como `2双`, `1,200`, `１２`, `1.5`), separando células não analisáveis de valores zero ou negativos.
- **Omissões explícitas e citações honestas**: `factors` e `requiredCategories` vêm vazios por padrão e se autorregistram em `skipped`; como o texto literal da GB 39800.1—2020 não é empacotado, cada regra declara essa lacuna honestamente e limita a severidade a `warn` ou `info`.
- **Saída somente leitura e não adjudicativa**: Nunca altera arquivos de origem e retorna `issues`, `skipped`, `clean`, `execution` e `warnings` estruturados.

## Como funciona

O plugin combina declarações do cabeçalho (`headcount`, `periodFrom`, `periodTo`) com `rows[]` em um motor de regras puro em memória, dividindo achados em `issues[]` e verificações não executadas em `skipped[]`, sem chamadas de rede ou modelos.

![dsh-guard-plan-qc architecture flow](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## Comandos, ferramentas e UI

- **Ferramenta**: `guard_plan_qc` (aceita caminhos JSON/YAML ou material inline; referência completa de parâmetros e regras em [docs/configuration.md](docs/configuration.md)).
- **UI**: Renderiza diretamente pelo cartão de resultado de ferramenta do host DSH sem registrar slots de cliente ou comandos slash extras.

## Configuração

As opções principais incluem `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs`; as opções por regra aceitam `requiredFields`, `factors` e `requiredCategories`. Consulte [docs/configuration.md](docs/configuration.md) para a referência completa.

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Plugin ESM puramente local e somente leitura (`network: false`, `writes: []`), sem requisições de rede, chamadas a modelos ou gravação de arquivos.
- **Sem normas de alocação embutidas**: Não fixa cotas por pessoa nem listas obrigatórias de EPI, nem julga adequação de risco, classes de proteção ou conformidade legal.
- **Guardas de citação**: Trechos literais da GB 39800.1—2020 não são incluídos; `check:citations` e `rules/citations-baseline.json` impõem tetos de severidade para nunca exagerar autoridade legal.

## Compatibilidade

- **Host e runtime**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` e `pnpm@11.7.0`.
- **Histórico**: Consulte [CHANGELOG.md](CHANGELOG.md).

## Extensões e uso avançado

- **Modelos da organização**: Copie `rules/guard-plan-qc.yaml`, configure `requiredFields` de `GP-001`, `factors` de `GP-003` e `requiredCategories` de `GP-006`, e aponte `rulesFile` para seu YAML personalizado.
- **Conversão no chat**: Exporte planilhas Excel para JSON/YAML ou peça ao assistente para converter dados tabulares no chat antes de chamar `guard_plan_qc`.

## Perguntas frequentes

**O plugin informa quais itens ou quantidades de EPI meu local precisa?**
Não. Os `factors` por pessoa e `requiredCategories` dependem da identificação de perigos do local; ambos vêm vazios e aparecem em `skipped` até que sua organização os configure.

**Células não analisáveis (como 「若干」) e quantidades zero são reportadas da mesma forma?**
Não. `GP-002` distingue texto não analisável de valores numéricos zero ou negativos porque cada caso exige uma correção diferente.

**「安全帽」 corresponde a uma categoria obrigatória chamada 「安全头盔」?**
Não. `GP-006` usa correspondência literal de substring em nomes e especificações; inclua aliases comuns em `requiredCategories` ou padronize os nomes do registro.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness de [PerryLink](https://github.com/PerryLink), complementando plugins de segurança como `dsh-hazchem-check`, `dsh-hazplan-check` e `dsh-hidden-risk-map`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa checagem de tipos, testes Vitest, guardas de citação (`check:citations`), sincronização de README, verificação autocontida e checagem de lockfile. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
