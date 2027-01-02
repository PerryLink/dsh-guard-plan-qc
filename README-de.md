# dsh-guard-plan-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Nur-Lese-Plugin
<!-- /automd:compat -->

## Überblick

`dsh-guard-plan-qc` ist ein lokales Offline-Nur-Lese-Plugin für DeepSeek Harness (DSH) für Sicherheitsfachkräfte und PSA-Koordinatoren. Es liest PSA-Ausgabepläne im JSON/YAML-Format und prüft sie mit `rules/guard-plan-qc.yaml` (`GP-001`–`GP-006`) auf Pflichtspalten, positive Mengenwerte, Pro-Kopf-Quoten, Ausgabedaten innerhalb des Zeitraums, Ablaufdaten-Reihenfolge und Pflichtkategorien.

![dsh-guard-plan-qc Werkzeugkarte](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### Direkt nach der Installation ausprobieren

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

*(Mitgeliefertes Beispiel: `samples/quickstart/input/GP-001-unsafe.json`)*

2. Nach dem Build das mitgelieferte Beispiel ausführen:

```sh
node samples/quickstart/run.mjs --json
```

Erwartete Ausgabe: `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}`. Deinstallation über `dsh plugin --profile <name> remove dsh-guard-plan-qc`.

## Kernfunktionen

- **Sechs Regeln für Plankonsistenz**: Pflichtfelder (`GP-001`), positive Mengen (`GP-002`), Personalzahl × Pro-Kopf-Faktor (`GP-003`), Ausgabedatum im Zeitraum (`GP-004`), Ablaufdatum nach Ausgabe (`GP-005`) und Pflichtkategorien (`GP-006`).
- **Tabellenfreundliches Mengen-Parsing**: Verarbeitet Einheiten und Vollbreiten-Ziffern (`2双`, `1,200`, `１２`, `1.5`) und trennt unlesbare Zellen von Null-/Negativwerten.
- **Explizite `skipped`-Meldungen & ehrliche Zitate**: `factors` und `requiredCategories` sind standardmäßig leer (`skipped`); ohne wörtlichen GB 39800.1—2020-Text sind alle Schweregrade auf `warn`/`info` begrenzt.
- **Nur-Lese ohne Rechtsbewertung**: Verändert keine Quelldateien und liefert strukturierte `issues`, `skipped` und `warnings`.

## Funktionsweise

Das Plugin kombiniert Kopfdaten (`headcount`, `periodFrom`, `periodTo`) und `rows[]` in einer reinen In-Memory-Regel-Engine und erzeugt `issues[]` sowie `skipped[]` ohne Netzwerk- oder Modellaufrufe.

![dsh-guard-plan-qc Ablaufdiagramm](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## Befehle, Werkzeuge & UI

- **Werkzeug**: `guard_plan_qc` (JSON/YAML-Pfad oder Inline-Material; Details in [docs/configuration.md](docs/configuration.md)).
- **UI**: Direktdarstellung in der DSH-Werkzeugkarte.

## Konfiguration

Top-Level-Optionen sind `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs`; auf Regelebene werden `requiredFields`, `factors` und `requiredCategories` unterstützt. Siehe [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Rein lokales Nur-Lese-ESM-Plugin (`network: false`, `writes: []`).
- **Keine festen Zuteilungsnormen**: Keine fest kodierten Pro-Kopf-Quoten oder Pflichtlisten; Schutzklassen und rechtliche Konformität bleiben Fachleuten vorbehalten.
- **Zitat-Leitplanken**: Ohne wörtliche GB 39800.1—2020-Auszüge erzwingt `check:citations` die Schweregrad-Obergrenze.

## Kompatibilität

- **Host & Laufzeit**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus), Node.js `^24.22.3 || >=26.13.1` und `pnpm@11.28.5`.
- **Verlauf**: Siehe [CHANGELOG.md](CHANGELOG.md).

## Erweiterungen & fortgeschrittene Nutzung

- **Organisationsvorlagen**: `rules/guard-plan-qc.yaml` kopieren, `requiredFields`, `factors` und `requiredCategories` pflegen und per `rulesFile` laden.
- **Konvertierung im Chat**: Excel-Pläne vor dem Aufruf von `guard_plan_qc` in JSON/YAML umwandeln.

## FAQ

**Nennt das Plugin benötigte PSA-Artikel oder Stückzahlen?**
Nein. `factors` und `requiredCategories` hängen von der Gefährdungsbeurteilung ab und bleiben bis zur Konfiguration leer (`skipped`).

**Werden unlesbare Zellen und Menge 0 gleich gemeldet?**
Nein. `GP-002` unterscheidet nicht parsbaren Text von Werten ≤ 0.

**Werden abweichende Bezeichnungen automatisch erkannt?**
`GP-006` prüft per wörtlicher Teilzeichenfolge; hinterlegen Sie gängige Bezeichnungen in `requiredCategories`.

## Ökosystem & Interoperabilität

Teil der PerryLink-Pluginfamilie für DeepSeek Harness neben `dsh-hazchem-check`, `dsh-hazplan-check` und `dsh-hidden-risk-map`. Übersicht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt Typprüfung, Tests, `check:citations`, README-Synchronisation, Eigenständigkeitsprüfung und Lockfile-Prüfung aus. Lizenziert unter [Apache-2.0](LICENSE).
