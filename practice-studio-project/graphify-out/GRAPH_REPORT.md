# Graph Report - wls  (2026-12-15)

## Corpus Check
- 137 files · ~87,946 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 4, .command 2, .example 1)

## Summary
- 666 nodes · 1489 edges · 40 communities (22 shown, 18 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 58 edges (avg confidence: 0.87)
- Token cost: unavailable. Host collaboration tools expose no metered usage; schema zeros are placeholders, not a claim of free extraction.

## Community Hubs (Navigation)
- Sesión y onda principal
- Inferencia y artefactos verificados
- Editor y biblioteca personal
- Corrección temporal de acordes
- Catálogo y servidor editorial
- Registro vocal y detección
- Herramientas modales y jazz
- Cuentas y navegación online
- Chart Studio y partituras
- Dependencias de ejecución
- Permisos y datos SQL
- Producto y decisiones vigentes
- Motor de audio sincronizado
- Administrador editorial local
- Entrega y publicación actuales
- Publicación editorial y acceso
- Verificación del audio real
- Histórico del piloto armónico
- Metrónomo integrado independiente
- Ediciones y evidencia histórica
- Plan y pruebas adaptativas
- Evaluación musical independiente
- Atribución y fuentes verificables
- Compatibilidad de bibliotecas locales
- Cambios del piloto actual
- Identidad visual aprobada
- Análisis y documento manual
- Comprobación del layout
- Preparación comercial Gumroad
- Interfaz del metrónomo
- Flujo de práctica musical
- Acceso de cuentas
- Importación por URL
- Identidad de marca WLS
- Histórico de versión3.2
- Histórico de versión3.3
- Portada biblioteca y charts

## God Nodes (most connected - your core abstractions)
1. `setupMusicLab()` - 36 edges
2. `setupAdvanced()` - 30 edges
3. `setupSite()` - 26 edges
4. `setupVocal()` - 23 edges
5. `RichChart` - 21 edges
6. `setupHarmonyReview()` - 16 edges
7. `normalizeDocument()` - 16 edges
8. `chordLabel()` - 15 edges
9. `unwrap()` - 13 edges
10. `activeChordIndex()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Unconfigured account and demo messaging` --semantically_similar_to--> `Supabase authorization and private storage`  [INFERRED] [semantically similar]
  src/site.html → DECISIONS.md
- `Named practice markers and session backups` --semantically_similar_to--> `Preserve manually corrected harmonic timeline`  [INFERRED] [semantically similar]
  src/index.html → DECISIONS.md
- `harness()` --calls--> `setupSongAnalysis()`  [EXTRACTED]
  tests/analysis-controller.test.mjs → src/analysis-controller.mjs
- `persist()` --indirect_call--> `publicPublication()`  [INFERRED]
  tools/editorial-server.mjs → src/editorial.mjs
- `Third-party credits and licenses` --conceptually_related_to--> `Verified corresponding libsoxr source rebuild`  [INFERRED]
  src/licenses.html → DECISIONS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persistent project continuity** — agents_continuity_protocol [EXTRACTED 1.00]
- **Editorial publication evolution** — tasks_admin_local_local_editorial_admin, tasks_release_3_6_public_projection, tasks_admin_online_private_storage, tasks_publishing_collections_catalog [INFERRED 0.95]
- **Human verification of harmonic suggestions** — tasks_lv_chordia_pilot_preserve_corrections, tasks_research_chord_recognition_evaluation_2026_12_14_independent_benchmark, tasks_release_3_8_pilot2_decoder_stability [INFERRED 0.85]

## Communities (40 total, 18 thin omitted)

### Community 0 - "Sesión y onda principal"
Cohesion: 0.07
Nodes (49): alignedClick, applyTempo(), badge, change(), current(), detailWave, draw(), engine (+41 more)

### Community 1 - "Inferencia y artefactos verificados"
Cohesion: 0.05
Nodes (30): { version }, setupSongAnalysis(), analyze(), cancel(), renderChoices(), prepareAnalysisPCM(), DEGREES, DISCLAIMER (+22 more)

### Community 2 - "Editor y biblioteca personal"
Cohesion: 0.08
Nodes (30): editText(), putChord(), readChart(), SECTIONS, validChord(), writeChart(), exploreSongs(), fold() (+22 more)

### Community 3 - "Corrección temporal de acordes"
Cohesion: 0.08
Nodes (34): jsdom, alignChordsForward(), audioAttacks(), setupChordAlignment(), deleteChord(), dragTime(), insertChord(), MIN_CHORD_SPAN (+26 more)

### Community 4 - "Catálogo y servidor editorial"
Cohesion: 0.09
Nodes (31): lacuerdaSearchURL(), publicationExtras(), readCatalog(), youtubeLink(), asset(), commerceSettings(), FORMATS, gumroadLink() (+23 more)

### Community 5 - "Registro vocal y detección"
Cohesion: 0.10
Nodes (26): lyricsChart(), normalizeName(), rankLyrics(), songQuery(), timedLines(), detectPitch(), fittingTranspositions(), midiLabel() (+18 more)

### Community 6 - "Herramientas modales y jazz"
Cohesion: 0.11
Nodes (36): filterCatalog(), make(), setupMusicLab(), beat(), drawPiano(), keyboard(), loadCatalog(), playChord() (+28 more)

### Community 7 - "Cuentas y navegación online"
Cohesion: 0.11
Nodes (35): message(), render(), run(), accountAccess(), getCloud(), loadCommerce(), remoteCatalog(), requireAdmin() (+27 more)

### Community 8 - "Chart Studio y partituras"
Cohesion: 0.10
Nodes (23): el(), setupAdvanced(), chart(), draw(), refresh(), renderChart(), renderHarmony(), renderPreview() (+15 more)

### Community 9 - "Dependencias de ejecución"
Cohesion: 0.10
Nodes (22): dependencies, onnxruntime-web@1.23.2, @soundtouchjs/audio-worklet@2.1.1, @supabase/supabase-js@2.120.0, devDependencies, @electric-sql/pglite@0.6.3, jsdom@31.0.1, name (+14 more)

### Community 10 - "Permisos y datos SQL"
Cohesion: 0.20
Nodes (14): public.wls_access_audit, public.wls_asset_path(), public.wls_catalog, public.wls_commerce, public.wls_editorial, public.wls_has_access(), public.wls_is_admin(), public.wls_list_members() (+6 more)

### Community 11 - "Producto y decisiones vigentes"
Cohesion: 0.10
Nodes (15): Independent synchronized click level, Connected detailed and full-song waveforms, Named practice markers and session backups, Audio practice studio shell, Chord construction and tertian jazz harmony, Metronome, acoustic piano and chord tools, Local transcription service request preparation, Home, library and public product pages (+7 more)

### Community 12 - "Motor de audio sincronizado"
Cohesion: 0.15
Nodes (5): Engine, graph(), processorUrl, renderAudio(), Metronome

### Community 13 - "Administrador editorial local"
Cohesion: 0.22
Nodes (13): ../online-editorial.mjs, download(), el(), fileValue(), form, items, labels, message() (+5 more)

### Community 14 - "Entrega y publicación actuales"
Cohesion: 0.20
Nodes (6): WorshipStudioLab pilot.3 release, Visible acoustic vocal piano, Local and online editorial administration, Current Graphify reindex and evidence, Modal and jazz harmony tools, WorshipStudioLab pilot.4 release

### Community 15 - "Publicación editorial y acceso"
Cohesion: 0.18
Nodes (9): Gumroad product preparation, Local editorial administration, Online editorial administration 3.7, Private document storage, Public catalog JSON, Monthly editorial collection publishing, WLS 3.6 local editorial administration, Real online activation requirements (+1 more)

### Community 17 - "Histórico del piloto armónico"
Cohesion: 0.22
Nodes (6): LV-Chordia harmonic recognizer, LV-Chordia pilot 3.8.0-pilot.1, Pilot-specific Graphify index, WorshipStudioLab 3.8.0-pilot.2, Reproducible libsoxr replacement, Mixed-license runtime inventory

### Community 18 - "Metrónomo integrado independiente"
Cohesion: 0.33
Nodes (4): metro, render(), restart(), taps

### Community 19 - "Ediciones y evidencia histórica"
Cohesion: 0.50
Nodes (3): Browser practice studio and local data, Public Trial and Full evaluation editions, Historical verification evidence and limits

### Community 20 - "Plan y pruebas adaptativas"
Cohesion: 0.50
Nodes (4): Browser-only practice studio plan, Browser studio and 3.1 completed checklist, Tablet and phone layout check page, Real audio verification page

### Community 21 - "Evaluación musical independiente"
Cohesion: 0.50
Nodes (3): Chordotomy analysis and editing reference, LV-Chordia and Chordotomy technical evaluation, LV-Chordia JS candidate

### Community 22 - "Atribución y fuentes verificables"
Cohesion: 0.67
Nodes (3): Verified corresponding libsoxr source rebuild, Salamander Grand Piano by Alexander Holm, Third-party credits and licenses

## Knowledge Gaps
- **37 isolated node(s):** `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart`, `Public Trial and Full evaluation editions`, `Standalone metronome interface` (+32 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 196 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `setupMusicLab()` connect `Herramientas modales y jazz` to `Sesión y onda principal`, `Editor y biblioteca personal`, `Catálogo y servidor editorial`, `Cuentas y navegación online`, `Motor de audio sincronizado`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `setupAdvanced()` (e.g. with `refresh()` and `setStatus()`) actually correct?**
  _`setupAdvanced()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart` to the rest of the system?**
  _37 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Sesión y onda principal` be split into smaller, more focused modules?**
  _Cohesion score 0.068997668997669 - nodes in this community are weakly interconnected._
- **Why does `setupAdvanced()` connect `Chart Studio y partituras` to `Sesión y onda principal`, `Editor y biblioteca personal`, `Corrección temporal de acordes`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `Inferencia y artefactos verificados` be split into smaller, more focused modules?**
  _Cohesion score 0.05144230769230769 - nodes in this community are weakly interconnected._
- **Why does `jsdom` connect `Corrección temporal de acordes` to `Editor y biblioteca personal`, `Registro vocal y detección`, `Herramientas modales y jazz`, `Chart Studio y partituras`, `Dependencias de ejecución`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._

## Verification and scope · pilot.4

137 first-party sources have portable SHA256 hashes and a matching manifest; all37semanticfiles were read completely (10new/27cache). Third-party vendor/fonts/assets, private audio, dependency/build/cache files are intentionally excluded. SQL parser: tree-sitter-sql0.3.13. Data/CSS and anonymous test functions may yield no graph symbols; this is not proof of whole-runtime coverage.

Raw graph-health.json preserves external vendor boundary references, recursive self-loop calls, and same-endpoint relation coalescence in this undirected graph. Exported endpoints all resolve (0invalid). Complete changed-doc re-extraction replaced semantic IDs; force export was intentional, with no partial extraction.

Token usage is not exposed by this host; cost.json uses null and intermediate zeros are schema placeholders, not free extraction.

graphify-out/ is in the Git working tree: commit shared exports/audits/manifest/scope only; cache and temporarysidecars remain ignored. https://docs.graphify.com/guides/team-workflows
