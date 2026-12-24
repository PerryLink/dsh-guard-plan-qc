# dsh-guard-plan-qc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,469** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-guard-plan-qc); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-guard-plan-qc` es un complemento de solo lectura y sin conexión para DeepSeek Harness (DSH) dirigido a responsables de seguridad y coordinadores de EPP. Lee un cronograma de asignación de EPP en JSON o YAML (plantilla y periodo en el encabezado más una fila por artículo) y lo verifica frente a `rules/guard-plan-qc.yaml` (`GP-001`–`GP-006`) para comprobar columnas obligatorias, cantidades numéricas positivas, coherencia de proporción por persona, límites de fecha de entrega, orden de caducidad y cobertura de categorías obligatorias.

![dsh-guard-plan-qc tool card screenshot](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

2. Habilítalo en tu parche de perfil (funciona directamente con `rules/guard-plan-qc.yaml`):

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
```

3. Verifica el registro y ejecuta el ejemplo incluido (ejecuta primero `pnpm run build` para generar `lib/`):

```sh
dsh --profile <name> --dump-config | grep 'dsh-guard-plan-qc'
node samples/quickstart/run.mjs --json
```

Resumen de salida esperado: `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}` (según `samples/quickstart/expected/result.json`). Para desinstalar, usa `dsh plugin --profile <name> remove dsh-guard-plan-qc`.

## Capacidades principales

- **Seis reglas de coherencia del cronograma**: Valida campos obligatorios (`GP-001`), cantidades positivas analizables (`GP-002`), comprobaciones de plantilla × factor por persona (`GP-003`), fechas de entrega dentro del periodo declarado (`GP-004`), fechas de vencimiento posteriores a las de entrega (`GP-005`) y categorías de EPP obligatorias (`GP-006`).
- **Análisis de cantidades apto para hojas de cálculo**: Lee cantidades como cadenas admitiendo unidades y dígitos de ancho completo (como `2双`, `1,200`, `１２`, `1.5`), separando celdas no analizables de valores cero o negativos.
- **Omisiones explícitas y citas honestas**: `factors` y `requiredCategories` están vacíos por defecto y se registran en `skipped`; como no se incluye el texto literal de GB 39800.1—2020, cada regla declara honestamente esa brecha y limita la severidad a `warn` o `info`.
- **Salida de solo lectura y no vinculante**: Nunca modifica los archivos fuente y devuelve resultados estructurados `issues`, `skipped`, `clean`, `execution` y `warnings` de análisis.

## Cómo funciona

El complemento combina las declaraciones de encabezado (`headcount`, `periodFrom`, `periodTo`) con `rows[]` en un motor de reglas puro en memoria, separando los hallazgos en `issues[]` y las comprobaciones no ejecutadas en `skipped[]`, sin llamadas a red ni modelos.

![dsh-guard-plan-qc architecture flow](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `guard_plan_qc` (acepta rutas de archivos JSON/YAML o material en línea; referencia completa de parámetros y reglas en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se renderiza directamente mediante la tarjeta de resultado de herramienta del host DSH sin registrar ranuras de cliente ni comandos de barra adicionales.

## Configuración

Las opciones principales incluyen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; las opciones de regla admiten `requiredFields`, `factors` y `requiredCategories`. Consulta [docs/configuration.md](docs/configuration.md) para ver la referencia completa.

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Complemento ESM puramente local y de solo lectura (`network: false`, `writes: []`) sin solicitudes de red, llamadas a modelos ni escritura de archivos.
- **Sin normas de asignación integradas**: No codifica cuotas por persona ni listas obligatorias de EPP, ni juzga idoneidad frente a riesgos, niveles de protección ni cumplimiento legal.
- **Controles de citas**: No se incluyen extractos literales de GB 39800.1—2020; `check:citations` y `rules/citations-baseline.json` aplican límites de severidad para no exagerar autoridad normativa.

## Compatibilidad

- **Host y entorno de ejecución**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` y `pnpm@11.7.0`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Plantillas de organización**: Copia `rules/guard-plan-qc.yaml`, configura `requiredFields` de `GP-001`, `factors` de `GP-003` y `requiredCategories` de `GP-006`, y apunta `rulesFile` a tu YAML personalizado.
- **Conversión en chat**: Exporta cronogramas de Excel a JSON/YAML o pide al asistente que convierta los datos tabulares en el chat antes de invocar `guard_plan_qc`.

## Preguntas frecuentes

**¿El complemento indica qué artículos o cantidades de EPP necesita mi centro?**
No. Los `factors` por persona y `requiredCategories` dependen de la identificación de peligros específica del centro; ambos están vacíos y se muestran en `skipped` hasta que tu organización los configure.

**¿Las celdas no analizables (como 「若干」) y las cantidades cero se notifican igual?**
No. `GP-002` distingue el texto no analizable de los valores numéricos iguales a cero o negativos porque cada caso requiere una corrección diferente.

**¿「安全帽」 coincidirá con una categoría obligatoria llamada 「安全头盔」?**
No. `GP-006` utiliza coincidencia literal de subcadenas en nombres y especificaciones; incluye alias comunes en `requiredCategories` o estandariza los nombres del registro.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DeepSeek Harness de [PerryLink](https://github.com/PerryLink) y complementa complementos de seguridad como `dsh-hazchem-check`, `dsh-hazplan-check` y `dsh-hidden-risk-map`. Consulta los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta verificación de tipos, pruebas Vitest, controles de citas (`check:citations`), sincronización de README, verificación autocontenida y control del archivo lock. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
