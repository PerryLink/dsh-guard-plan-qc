# dsh-guard-plan-qc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Aperçu

`dsh-guard-plan-qc` est un plugin local hors ligne en lecture seule pour DeepSeek Harness (DSH) destiné aux responsables sécurité et coordinateurs EPI. Il lit les plans d'attribution d'EPI en JSON/YAML et applique `rules/guard-plan-qc.yaml` (`GP-001`–`GP-006`) pour vérifier les colonnes obligatoires, les quantités positives valides, les ratios par personne, les dates de remise dans la période, l'ordre des dates d'expiration et les catégories obligatoires.

![Carte d'outil dsh-guard-plan-qc](docs/assets/dsh-guard-plan-qc-tool-card-2026-12-14.png)

## Démarrage rapide

1. Installez le plugin :

```sh
dsh plugin --profile <name> add dsh-guard-plan-qc
```

### À essayer juste après l'installation

> Lance cette vérification sur l'exemple fourni et indique-moi combien d'anomalies sont détectées et leur niveau de gravité.

*(Exemple fourni : `samples/quickstart/input/GP-001-unsafe.json`)*

2. Après compilation, testez l'exemple fourni :

```sh
node samples/quickstart/run.mjs --json
```

Sortie attendue : `{"tool":"guard_plan_qc","issueCount":1,"summary":{"error":0,"warn":0,"info":1},"skippedCount":3}`. Désinstallation : `dsh plugin --profile <name> remove dsh-guard-plan-qc`.

## Capacités principales

- **Six règles de cohérence** : Champs requis (`GP-001`), quantités positives (`GP-002`), effectif × dotation individuelle (`GP-003`), dates de remise dans la période (`GP-004`), expiration postérieure à la remise (`GP-005`) et catégories obligatoires (`GP-006`).
- **Analyse tolérante des tableaux** : Reconnaît unités et chiffres pleine chasse (`2双`, `1,200`, `１２`, `1.5`), distinguant texte illisible et valeurs nulles ou négatives.
- **Omissions explicites et citations honnêtes** : `factors` et `requiredCategories` sont vides par défaut (`skipped`) ; sans texte intégral de GB 39800.1—2020, les gravités sont plafonnées à `warn`/`info`.
- **Lecture seule sans arbitrage** : Ne modifie jamais les originaux et renvoie `issues`, `skipped` et `warnings`.

## Fonctionnement

Le plugin associe l'en-tête (`headcount`, `periodFrom`, `periodTo`) et `rows[]` dans un moteur pur en mémoire, produisant `issues[]` et `skipped[]` sans réseau ni appel de modèle.

![Flux d'architecture dsh-guard-plan-qc](docs/assets/dsh-guard-plan-qc-flow-v5-light.svg)

## Commandes, outils et interface

- **Outil** : `guard_plan_qc` (chemins JSON/YAML ou contenu en ligne ; détails dans [docs/configuration.md](docs/configuration.md)).
- **Interface** : Affichage direct dans la carte de résultat DSH.

## Configuration

Les options principales sont `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` ; au niveau règle, `requiredFields`, `factors` et `requiredCategories` sont personnalisables. Voir [docs/configuration.md](docs/configuration.md).

```yaml
- insert:
    - id: dsh-guard-plan-qc
      name: dsh-guard-plan-qc
      config:
        disabledRules: [GP-006]
        timeoutMs: 180000
```

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : Plugin ESM local en lecture seule (`network: false`, `writes: []`).
- **Aucune norme de dotation intégrée** : Ne code pas en dur les quotas par personne ni les listes EPI obligatoires et ne juge pas les classes de protection.
- **Garde-fous de citations** : Sans extraits exacts de GB 39800.1—2020, `check:citations` impose le plafond de gravité.

## Compatibilité

- **Hôte et runtime** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1` et `pnpm@11.28.5`.
- **Historique** : Voir [CHANGELOG.md](CHANGELOG.md).

## Extensions et utilisation avancée

- **Modèles d'organisation** : Copiez `rules/guard-plan-qc.yaml`, renseignez `requiredFields`, `factors` et `requiredCategories`, puis référencez-le via `rulesFile`.
- **Conversion en chat** : Exportez vos tableaux Excel en JSON/YAML avant d'appeler `guard_plan_qc`.

## FAQ

**Le plugin indique-t-il quels EPI ou quantités attribuer ?**
Non. `factors` et `requiredCategories` dépendent de l'évaluation des risques du site et restent vides (`skipped`) jusqu'à configuration.

**Les cellules non analysables et les quantités nulles sont-elles signalées de la même manière ?**
Non. `GP-002` distingue le texte illisible des valeurs numériques nulles ou négatives.

**Les synonymes de dénomination correspondent-ils automatiquement ?**
`GP-006` effectue une recherche littérale de sous-chaîne ; incluez vos variantes dans `requiredCategories`.

## Écosystème et interopérabilité

Fait partie de la famille de plugins DeepSeek Harness de PerryLink aux côtés de `dsh-hazchem-check`, `dsh-hazplan-check` et `dsh-hidden-risk-map`. Liste complète dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute vérification de types, tests, `check:citations`, synchronisation README, vérification autonome et lockfile. Sous licence [Apache-2.0](LICENSE).
