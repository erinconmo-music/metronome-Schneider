> Historical pilot.2 graph. New pilot.3 changes are NOT reindexed here; see reindex-3.8-pilot3-status.json and TASKS G03.

# Graph Report - wls  (2026-12-14)

## Corpus Check
- 130 files · ~84,737 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 4, .command 2, .example 1)

## Summary
- 618 nodes · 1395 edges · 36 communities (23 shown, 13 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 63 edges (avg confidence: 0.87)
- Token cost: unavailable. Host collaboration tools expose no metered usage; schema zeros are placeholders, not a claim of free extraction.

## Community Hubs (Navigation)
- Sesión y reproducción
- Registro vocal y pruebas
- Revisión armónica y partituras
- Servidor editorial y compilación
- Herramientas musicales y catálogo
- Navegación y biblioteca personal
- Producto continuidad y lanzamiento
- Edición y documentos musicales
- Identidad y permisos remotos
- Dependencias y ejecución
- Políticas y datos SQL
- Motor de audio sincronizado
- Administración editorial local
- Cifrado y tonalidad estimada
- Publicación y acceso editorial
- Verificación del audio real
- Inferencia armónica en navegador
- Evolución del piloto armónico
- Orquestación del análisis
- Compilación de artefactos verificados
- Utilidades históricas de letras
- Metrónomo independiente integrado
- Estimación del tempo
- Estabilidad de cambios armónicos
- Simulación de audio offline
- Preservación del trabajo manual
- Pruebas de interfaz adaptativa
- Evaluación armónica independiente
- Continuidad de bibliotecas personales
- Comprobación del layout
- Referencias y enlaces externos
- Identidad visual WLS
- Histórico de versión 3.2
- Histórico de versión 3.3
- Portada y Chart Profesional

## God Nodes (most connected - your core abstractions)
1. `setupMusicLab()` - 35 edges
2. `setupAdvanced()` - 29 edges
3. `setupSite()` - 26 edges
4. `setupVocal()` - 22 edges
5. `RichChart` - 21 edges
6. `setupHarmonyReview()` - 16 edges
7. `normalizeDocument()` - 16 edges
8. `chordLabel()` - 15 edges
9. `unwrap()` - 13 edges
10. `activeChordIndex()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Metronome, piano and chord tools` --semantically_similar_to--> `Standalone metronome interface`  [INFERRED] [semantically similar]
  src/lab.html → integration/index.html
- `Home, library, publication and access surfaces` --implements--> `Import, practice and prepare a chart`  [INFERRED]
  src/site.html → PRODUCT.md
- `harness()` --calls--> `setupSongAnalysis()`  [EXTRACTED]
  tests/analysis-controller.test.mjs → src/analysis-controller.mjs
- `persist()` --indirect_call--> `publicPublication()`  [INFERRED]
  tools/editorial-server.mjs → src/editorial.mjs
- `3.8.0-pilot.2 release changes` --semantically_similar_to--> `Current 3.8.0-pilot.2 status`  [INFERRED] [semantically similar]
  CHANGELOG.md → STATUS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persistent project continuity** — agents_continuity_protocol, status_current_pilot, tasks_release_gates, changelog_pilot2 [EXTRACTED 1.00]
- **Preserve manual musical work during analysis** — product_manual_work_protection, decisions_timeline_preservation, decisions_manual_document_audio [INFERRED 0.95]
- **Prepared commerce requires external activation and verification** — tools_editorial_admin_gumroad_preparation, tasks_release_gates, verification_local_not_provider, readme_trial_full [INFERRED 0.85]
- **Editorial publication evolution** — tasks_admin_local_local_editorial_admin, tasks_release_3_6_public_projection, tasks_admin_online_private_storage, tasks_publishing_collections_catalog [INFERRED 0.95]
- **Human verification of harmonic suggestions** — tasks_lv_chordia_pilot_preserve_corrections, tasks_research_chord_recognition_evaluation_2026_12_14_independent_benchmark, tasks_release_3_8_pilot2_decoder_stability [INFERRED 0.85]

## Communities (36 total, 13 thin omitted)

### Community 0 - "Sesión y reproducción"
Cohesion: 0.07
Nodes (49): alignedClick, applyTempo(), badge, change(), current(), detailWave, draw(), engine (+41 more)

### Community 1 - "Registro vocal y pruebas"
Cohesion: 0.09
Nodes (23): jsdom, detectPitch(), fittingTranspositions(), midiLabel(), midiToHz(), pitchInfo(), VocalRangeTracker, vocalGuideState() (+15 more)

### Community 2 - "Revisión armónica y partituras"
Cohesion: 0.10
Nodes (39): el(), setupAdvanced(), chart(), draw(), refresh(), renderChart(), renderHarmony(), renderPreview() (+31 more)

### Community 3 - "Servidor editorial y compilación"
Cohesion: 0.08
Nodes (30): { version }, validateCloudConfig(), asset(), commerceSettings(), FORMATS, gumroadLink(), normalizePublication(), publicPublication() (+22 more)

### Community 4 - "Herramientas musicales y catálogo"
Cohesion: 0.10
Nodes (35): filterCatalog(), lacuerdaSearchURL(), publicationExtras(), readCatalog(), youtubeLink(), Metronome, make(), setupMusicLab() (+27 more)

### Community 5 - "Navegación y biblioteca personal"
Cohesion: 0.11
Nodes (31): exploreSongs(), fold(), FORMAT_NAMES, readSetlists(), SAMPLE_SONGS, sampleChart(), sampleScore(), youtubeReference() (+23 more)

### Community 6 - "Producto continuidad y lanzamiento"
Cohesion: 0.06
Nodes (27): 3.8.0-pilot.2 release changes, Approved light visual system 3.5, Standalone metronome interface, Import, practice and prepare a chart, Browser practice studio and local data, Public Trial and Full evaluation editions, Passwordless account interface, Manual Chart Studio interface (+19 more)

### Community 7 - "Edición y documentos musicales"
Cohesion: 0.17
Nodes (13): editText(), putChord(), readChart(), SECTIONS, validChord(), writeChart(), node(), RichChart (+5 more)

### Community 8 - "Identidad y permisos remotos"
Cohesion: 0.17
Nodes (19): message(), render(), run(), accountAccess(), getCloud(), loadCommerce(), remoteCatalog(), requireAdmin() (+11 more)

### Community 9 - "Dependencias y ejecución"
Cohesion: 0.10
Nodes (22): dependencies, onnxruntime-web@1.23.2, @soundtouchjs/audio-worklet@2.1.1, @supabase/supabase-js@2.120.0, devDependencies, @electric-sql/pglite@0.6.3, jsdom@31.0.1, name (+14 more)

### Community 10 - "Políticas y datos SQL"
Cohesion: 0.20
Nodes (14): public.wls_access_audit, public.wls_asset_path(), public.wls_catalog, public.wls_commerce, public.wls_editorial, public.wls_has_access(), public.wls_is_admin(), public.wls_list_members() (+6 more)

### Community 11 - "Motor de audio sincronizado"
Cohesion: 0.20
Nodes (4): Engine, graph(), processorUrl, renderAudio()

### Community 12 - "Administración editorial local"
Cohesion: 0.22
Nodes (13): ../online-editorial.mjs, download(), el(), fileValue(), form, items, labels, message() (+5 more)

### Community 13 - "Cifrado y tonalidad estimada"
Cohesion: 0.20
Nodes (11): prepareAnalysisPCM(), DEGREES, estimateKeyFromChords(), FLATS, LV_REVISION, LV_SOURCE, normalizeLVChords(), pitchClass() (+3 more)

### Community 14 - "Publicación y acceso editorial"
Cohesion: 0.18
Nodes (9): Gumroad product preparation, Local editorial administration, Online editorial administration 3.7, Private document storage, Public catalog JSON, Monthly editorial collection publishing, WLS 3.6 local editorial administration, Real online activation requirements (+1 more)

### Community 18 - "Evolución del piloto armónico"
Cohesion: 0.22
Nodes (6): LV-Chordia harmonic recognizer, LV-Chordia pilot 3.8.0-pilot.1, Pilot-specific Graphify index, WorshipStudioLab 3.8.0-pilot.2, Reproducible libsoxr replacement, Mixed-license runtime inventory

### Community 19 - "Orquestación del análisis"
Cohesion: 0.39
Nodes (6): setupSongAnalysis(), analyze(), cancel(), renderChoices(), preserveCorrections(), harness()

### Community 20 - "Compilación de artefactos verificados"
Cohesion: 0.39
Nodes (5): fromHarte(), asset(), cache, digest(), prepareLVAssets()

### Community 21 - "Utilidades históricas de letras"
Cohesion: 0.46
Nodes (5): lyricsChart(), normalizeName(), rankLyrics(), songQuery(), timedLines()

### Community 22 - "Metrónomo independiente integrado"
Cohesion: 0.33
Nodes (4): metro, render(), restart(), taps

### Community 23 - "Estimación del tempo"
Cohesion: 0.43
Nodes (3): clamp(), estimateTempo(), median()

### Community 27 - "Pruebas de interfaz adaptativa"
Cohesion: 0.50
Nodes (4): Browser-only practice studio plan, Browser studio and 3.1 completed checklist, Tablet and phone layout check page, Real audio verification page

### Community 28 - "Evaluación armónica independiente"
Cohesion: 0.50
Nodes (3): Chordotomy analysis and editing reference, LV-Chordia and Chordotomy technical evaluation, LV-Chordia JS candidate

## Ambiguous Edges - Review These
- `Passwordless account interface` → `Home, library, publication and access surfaces`  [AMBIGUOUS]
  src/site.html · relation: conceptually_related_to

## Knowledge Gaps
- **25 isolated node(s):** `../online-editorial.mjs`, `Public Trial and Full evaluation editions`, `Standalone metronome interface`, `Local harmony analysis and stability controls`, `Manual Chart Studio interface` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 167 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `setupMusicLab()` connect `Herramientas musicales y catálogo` to `Sesión y reproducción`, `Registro vocal y pruebas`, `Servidor editorial y compilación`, `Navegación y biblioteca personal`, `Identidad y permisos remotos`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 7 inferred relationships involving `setupAdvanced()` (e.g. with `draw()` and `refresh()`) actually correct?**
  _`setupAdvanced()` has 7 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../online-editorial.mjs`, `Public Trial and Full evaluation editions`, `Standalone metronome interface` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Sesión y reproducción` be split into smaller, more focused modules?**
  _Cohesion score 0.07067307692307692 - nodes in this community are weakly interconnected._
- **Why does `setupAdvanced()` connect `Revisión armónica y partituras` to `Sesión y reproducción`, `Registro vocal y pruebas`, `Navegación y biblioteca personal`, `Edición y documentos musicales`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Registro vocal y pruebas` be split into smaller, more focused modules?**
  _Cohesion score 0.08549019607843138 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Passwordless account interface` and `Home, library, publication and access surfaces`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._

## Verification and scope · 3.8.0-pilot.2

This graph indexes first-party application code, tests, tools and project documents. Third-party vendor source, fonts, assets, private audio, build outputs, caches and codebase-memory binaries are intentionally excluded. It is independent of the historical 3.7 graph; node counts between scopes/parser versions are not coverage scores.

All 35 semantic files were read completely, including a visual inspection of the W monogram. All 130 detected source files have portable SHA256 entries and matching Graphify manifest hashes. SQL is structurally parsed using tree-sitter-sql 0.3.13. No parser failures or partial semantic sources remain. CSS/JSON are tracked for freshness but do not contribute graph symbols; test modules can contribute imports without named functions. Unsupported shell/example/config files listed in Corpus Check are outside the supported corpus.

Raw extraction warnings are retained in graph-health.json: 27 dangling vendor endpoint references point into the intentionally excluded vendor directory; the exported graph represents these boundaries as proxy nodes. There are also 96 external reference edges, 4 self-loop calls, and 96 relations sharing endpoint pairs that coalesce in the default undirected graph. This graph is useful for navigation, but it is not a lossless call multigraph. Final exported links all resolve to exported nodes (0 invalid endpoints).

Metered LLM token usage is unavailable from this host. cost.json uses null; numeric zeros required in intermediate Graphify schemas are placeholders. AST extraction uses no LLM. No provider API key was requested.

`graphify-out/` was written into the working tree. Commit only shared exports/audits/manifest/scope, while caches and temporary extraction sidecars remain ignored. See https://docs.graphify.com/guides/team-workflows.
