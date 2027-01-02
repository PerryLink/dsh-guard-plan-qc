# dsh-guard-plan-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-guard-plan-qc` es un plugin local de solo lectura sin conexión para DeepSeek Harness (DSH) orientado a responsables de seguridad y coordinadores de EPP. Lee tablas de asignación de EPP en JSON o YAML y las verifica con `rules/guard-plan-qc.yaml` (`GP-001`–`GP-006`) comprobando columnas obligatorias, cantidades positivas válidas, relación por persona, fechas de entrega dentro del periodo, orden de caducidad y cobertura de categorías obligatorias.

![Tarjeta de herramienta dsh-guard-plan-qc](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## Inicio rápido

1. Instala el plugin:

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### Prueba esto primero tras instalar

> Ejecuta esta comprobación con el ejemplo incluido y dime cuántos problemas encontró y de qué gravedad son.

*(Ejemplo incluido: `samples/quickstart/input/GP-001-unsafe.json`)*

2. Tras compilar, ejecuta el ejemplo incluido:

```sh
node samples/quickstart/run.mjs --json
```

Salida esperada: `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}`. Para desinstalar ejecuta `dsh plugin --profile <name> remove dsh-guard-plan-qc`.

## Capacidades principales

- **Seis reglas de consistencia**: Campos obligatorios (`GP-001`), cantidades positivas (`GP-002`), personal × factor por persona (`GP-003`), fechas dentro del periodo (`GP-004`), caducidad posterior a entrega (`GP-005`) y categorías obligatorias (`GP-006`).
- **Análisis tolerante para hojas de cálculo**: Interpreta cantidades con unidades o dígitos de ancho completo (`2双`, `1,200`, `１２`, `1.5`), distinguiendo texto no numérico de valores cero o negativos.
- **Omisiones explícitas y citas honestas**: `factors` y `requiredCategories` vienen vacíos (`skipped`); sin el texto literal de GB 39800.1—2020, todas las severidades tienen tope en `warn`/`info`.
- **Solo lectura y sin dictamen**: Nunca modifica archivos originales y devuelve `issues`, `skipped` y `warnings` estructurados.

## Cómo funciona

El plugin combina los datos de cabecera (`headcount`, `periodFrom`, `periodTo`) con `rows[]` en un motor puro en memoria, generando `issues[]` y `skipped[]` sin tráfico de red ni llamadas a modelos.

![Flujo de arquitectura dsh-guard-plan-qc](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## Comandos, herramientas e interfaz

- **Herramienta**: `guard_plan_qc` (acepta rutas JSON/YAML o material en línea; referencia completa en [docs/configuration.md](docs/configuration.md)).
- **Interfaz**: Se renderiza directamente en la tarjeta de resultados de DSH.

## Configuración

Las opciones principales incluyen `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs`; a nivel de regla se admiten `requiredFields`, `factors` y `requiredCategories`. Consulta [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Plugin ESM local de solo lectura (`network: false`, `writes: []`).
- **Sin cuotas predefinidas**: No fija cuotas por persona ni listas obligatorias de EPP, ni evalúa niveles de protección o cumplimiento legal.
- **Guardas de citas**: Sin extractos literales de GB 39800.1—2020, `check:citations` mantiene el tope de severidad.

## Compatibilidad

- **Entorno**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` y `pnpm@11.28.5`.
- **Historial**: Consulta [CHANGELOG.md](CHANGELOG.md).

## Extensiones y uso avanzado

- **Plantillas internas**: Copia `rules/guard-plan-qc.yaml`, configura `requiredFields`, `factors` y `requiredCategories`, y apúntalo con `rulesFile`.
- **Conversión en chat**: Exporta tablas Excel a JSON/YAML antes de invocar `guard_plan_qc`.

## Preguntas frecuentes

**¿Me indica qué EPP o cuántas unidades necesita mi obra?**
No. `factors` y `requiredCategories` dependen de la evaluación de riesgos de cada centro y vienen vacíos (`skipped`) hasta configurarlos.

**¿Se reportan igual las celdas no numéricas y las cantidades en cero?**
No. `GP-002` separa texto no analizable de valores numéricos menores o iguales a cero.

**¿Coinciden alias distintos de un mismo equipo?**
`GP-006` usa coincidencia literal de subcadena; incluye alias habituales en `requiredCategories`.

## Ecosistema e interoperabilidad

Forma parte de la familia de plugins DeepSeek Harness de PerryLink junto con `dsh-hazchem-check`, `dsh-hazplan-check` y `dsh-hidden-risk-map`. Lista completa en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta verificación de tipos, pruebas, `check:citations`, sincronización de README, verificación autocontenida y lockfile. Licenciado bajo [Apache-2.0](LICENSE).
