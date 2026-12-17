# Graph Report - wls  (2026-12-16)

## Corpus Check
- 148 files · ~99,684 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 4, .command 3, .example 1)

## Summary
- 916 nodes · 1929 edges · 58 communities (40 shown, 18 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 59 edges (avg confidence: 0.87)
- Token cost: unavailable (null in cost.json); host extraction usage is not exposed.

## Community Hubs (Navigation)
- Sesión y datos personales
- Modelo armónico y nombres de tonalidad
- Servicio local ASR
- Ruta de lanzamiento y proveedores
- Herramientas musicales y modos
- Cuentas y catálogo remoto
- Administración editorial y resampler
- Revisión de acordes y Chart Studio
- Registro vocal y piano
- Edición temporal de onda
- Letras, referencias y repeticiones
- Decisiones de armonía y reconocedor
- Dependencias de aplicación
- Pruebas y validación
- Contexto armónico y charts pilot3
- Permisos SQL y almacenamiento
- Motor de audio y metrónomo
- Explorador y biblioteca personal
- Editor de documento
- Cifrado y transposición
- Tiempo1 y privacidad local
- Editor de publicaciones
- Estado y continuidad
- Proyecciones y exportaciones
- Documentos sin pérdida
- Histórico de cambios
- Pilotos y cierre de índices
- Arquitectura editorial
- Verificación de audio
- Click sincronizado
- Portada y navegación
- Histórico del modelo
- Chart y anclajes textuales
- Reparación anterior pilot2
- Metrónomo integrado histórico
- Supabase y autenticación
- Servicios y precios informativos
- MusicXML y formatos
- Render de audio offline
- Límites de verificación
- Compatibilidad responsive
- Evaluación del reconocedor
- Dependencias Python fijadas
- Análisis visible y caché
- Compatibilidad de bibliotecas
- Diseño de lectura
- Licencias del piano
- Comprobación de layout
- Preparación Gumroad
- Interfaz de metrónomo
- Flujo de práctica
- Cuenta sin contraseña
- Identidad gráfica
- Histórico3.2
- Histórico3.3
- Histórico3.5

## God Nodes (most connected - your core abstractions)
1. `TASKS` - 62 edges
2. `DECISIONS` - 39 edges
3. `setupMusicLab()` - 38 edges
4. `setupAdvanced()` - 31 edges
5. `setupSite()` - 29 edges
6. `RichChart` - 24 edges
7. `setupVocal()` - 23 edges
8. `chordLabel()` - 22 edges
9. `normalizeDocument()` - 22 edges
10. `setupHarmonyReview()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Añadir páginas con acordes actuales y deshacer` --conceptually_related_to--> `transcriptDocument()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → src/lyrics-pilot-core.mjs
- `LRCLIB seleccionado y corrección1a1` --conceptually_related_to--> `compareReference()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → src/lyrics-pilot-core.mjs
- `Chart service local summary` --semantically_similar_to--> `D27 · Un acceso al estudio y formulario semántico (2026-12-16)`  [INFERRED] [semantically similar]
  src/site.html → DECISIONS.md
- `Audio temporal y frontera loopback` --conceptually_related_to--> `process_job()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → tools/lyrics-server.py
- `Whisper-small local con tiempos` --conceptually_related_to--> `run()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → tools/lyrics-worker.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persistent project continuity** — agents_continuity_protocol [EXTRACTED 1.00]
- **Editorial publication evolution** — tasks_admin_local_local_editorial_admin, tasks_release_3_6_public_projection, tasks_admin_online_private_storage, tasks_publishing_collections_catalog [INFERRED 0.95]
- **Human verification of harmonic suggestions** — tasks_lv_chordia_pilot_preserve_corrections, tasks_research_chord_recognition_evaluation_2026_12_14_independent_benchmark, tasks_release_3_8_pilot2_decoder_stability [INFERRED 0.85]
- **Personal chart context and lossless projections** — decisions_d28___altura__escritura_y_contexto_son_datos_distintos__2026_12_16_, decisions_d29___documento_editable_y_proyecciones_sin_pérdida__2026_12_16_, decisions_d30___tiempo1_como_ancla_de_fase__no_estimador_de_bpm__2026_12_16_ [INFERRED 0.75]

## Communities (58 total, 18 thin omitted)

### Community 0 - "Sesión y datos personales"
Cohesion: 0.06
Nodes (55): alignedClick, applyTempo(), badge, change(), current(), detailWave, draw(), engine (+47 more)

### Community 1 - "Modelo armónico y nombres de tonalidad"
Cohesion: 0.06
Nodes (31): { version }, setupSongAnalysis(), analyze(), cancel(), renderChoices(), summary(), prepareAnalysisPCM(), preferredKey() (+23 more)

### Community 2 - "Servicio local ASR"
Cohesion: 0.06
Nodes (14): Audio temporal y frontera loopback, Añadir páginas con acordes actuales y deshacer, Piloto3.9 rama puerto y datos propios, Whisper-small local con tiempos, Backend autenticado y corpus pendientes, Conservar repeticiones reconocidas, Mezcla completa270palabras y149acordes al editor, Pruebas hablada y cantada no acreditan precisión anotada (+6 more)

### Community 3 - "Ruta de lanzamiento y proveedores"
Cohesion: 0.04
Nodes (48): C02, C03, C05, C06, C07, C08, C09, C10 (+40 more)

### Community 4 - "Herramientas musicales y modos"
Cohesion: 0.11
Nodes (40): filterCatalog(), lacuerdaSearchURL(), publicationExtras(), readCatalog(), youtubeLink(), make(), setupMusicLab(), beat() (+32 more)

### Community 5 - "Cuentas y catálogo remoto"
Cohesion: 0.11
Nodes (35): message(), render(), run(), accountAccess(), getCloud(), loadCommerce(), remoteCatalog(), requireAdmin() (+27 more)

### Community 6 - "Administración editorial y resampler"
Cohesion: 0.10
Nodes (26): asset(), commerceSettings(), FORMATS, gumroadLink(), normalizePublication(), publicPublication(), STATES, text() (+18 more)

### Community 7 - "Revisión de acordes y Chart Studio"
Cohesion: 0.13
Nodes (29): el(), setupAdvanced(), chart(), draw(), refresh(), renderChart(), renderHarmony(), renderPreview() (+21 more)

### Community 8 - "Registro vocal y piano"
Cohesion: 0.15
Nodes (21): PianoSampler, detectPitch(), fittingTranspositions(), midiLabel(), midiToHz(), pitchInfo(), VocalRangeTracker, vocalGuideState() (+13 more)

### Community 9 - "Edición temporal de onda"
Cohesion: 0.12
Nodes (14): alignChordsForward(), audioAttacks(), setupChordAlignment(), dragTime(), MIN_CHORD_SPAN, moveChordStart(), setupWaveTimeline(), active() (+6 more)

### Community 10 - "Letras, referencias y repeticiones"
Cohesion: 0.16
Nodes (19): lyricsChart(), normalizeName(), compareReference(), fold(), normalizeTranscript(), similarity(), transcriptDocument(), words() (+11 more)

### Community 11 - "Decisiones de armonía y reconocedor"
Cohesion: 0.13
Nodes (8): Conservative manual timeline, DECISIONS, Evidence bounded graph indexes, Harmonic spelling context, LV Chordia browser inference, Reproducible libsoxr rebuild, HC01, LV05

### Community 12 - "Dependencias de aplicación"
Cohesion: 0.09
Nodes (24): dependencies, onnxruntime-web@1.23.2, @soundtouchjs/audio-worklet@2.1.1, @supabase/supabase-js@2.120.0, devDependencies, @electric-sql/pglite@0.6.3, jsdom@31.0.1, name (+16 more)

### Community 13 - "Pruebas y validación"
Cohesion: 0.12
Nodes (5): jsdom, analysisData(), rows, root, Context

### Community 14 - "Contexto armónico y charts pilot3"
Cohesion: 0.09
Nodes (10): Editor Acordes sobre sílabas, Benchmark anotado, MusicXML armónico y QA físico pendientes, Pendientes y mejoras siguientes, Biblioteca y Mi biblioteca separadas, 3.9.0-lyrics-pilot.3: contexto armónico y Chart Studio, Build estático y activos verificados, 105 de 105 tests aprobados, Tonal TypeScript library (+2 more)

### Community 15 - "Permisos SQL y almacenamiento"
Cohesion: 0.20
Nodes (14): public.wls_access_audit, public.wls_asset_path(), public.wls_catalog, public.wls_commerce, public.wls_editorial, public.wls_has_access(), public.wls_is_admin(), public.wls_list_members() (+6 more)

### Community 16 - "Motor de audio y metrónomo"
Cohesion: 0.15
Nodes (5): Engine, graph(), processorUrl, renderAudio(), Metronome

### Community 17 - "Explorador y biblioteca personal"
Cohesion: 0.20
Nodes (10): exploreSongs(), fold(), FORMAT_NAMES, readSetlists(), SAMPLE_SONGS, sampleChart(), sampleScore(), youtubeReference() (+2 more)

### Community 19 - "Cifrado y transposición"
Cohesion: 0.28
Nodes (13): anchorLyrics(), chordLabel(), FLATS, KEY_ROOTS, keyNotes(), LETTERS, NATURAL, navigateMarker() (+5 more)

### Community 20 - "Tiempo1 y privacidad local"
Cohesion: 0.15
Nodes (13): AB loop progressive trainer, Browser audio prerequisites, Click subdivisions and WAV, Downbeat phase anchor, Independent tempo and pitch, index, Local device privacy, Practice markers and backups (+5 more)

### Community 21 - "Editor de publicaciones"
Cohesion: 0.22
Nodes (13): ../online-editorial.mjs, download(), el(), fileValue(), form, items, labels, message() (+5 more)

### Community 22 - "Estado y continuidad"
Cohesion: 0.13
Nodes (15): 3.9.0-lyrics-pilot.3 · contexto y charts · vigente en4338, Base 3.7 preservada (histórico), Comprobación de la sincronización funcional (2026-12-09), Evaluación previa de reconocimiento armónico · 2026-12-14, GitHub y alcance de sincronización, Piloto 3.8.0-pilot.2 · histórico inmediato, Piloto 3.8.0-pilot.3 · histórico inmediato, Piloto 3.8.0-pilot.4 · modos y sincronía (vigente) (+7 more)

### Community 23 - "Proyecciones y exportaciones"
Cohesion: 0.41
Nodes (8): documentChords(), documentLyrics(), documentText(), documentXML(), esc(), migrateDocument(), normalizeDocument(), chartData()

### Community 24 - "Documentos sin pérdida"
Cohesion: 0.18
Nodes (8): Local ASR and conservative LRCLIB, Local personal data boundary, Lossless chart projections, HC02, HC03, LP02, LP03, LP04

### Community 25 - "Histórico de cambios"
Cohesion: 0.17
Nodes (12): 3.6.0 · implementada localmente, 3.7.0 · implementada localmente, activación online pendiente, 3.8.0-pilot.2 · 2026-12-14 · rama de revisión, 3.8.0-pilot.3 · 2026-12-15 · rama de revisión, 3.8.0-pilot.4 · 2026-12-15 · rama de revisión, 3.9.0-lyrics-pilot.1 · 2026-12-15 · piloto local separado, 3.9.0-lyrics-pilot.2 · 2026-12-16 · reparación local, 3.9.0-lyrics-pilot.3 · 2026-12-16 · piloto sin desplegar (+4 more)

### Community 26 - "Pilotos y cierre de índices"
Cohesion: 0.20
Nodes (6): WorshipStudioLab pilot.3 release, Visible acoustic vocal piano, Local and online editorial administration, Current Graphify reindex and evidence, Modal and jazz harmony tools, WorshipStudioLab pilot.4 release

### Community 27 - "Arquitectura editorial"
Cohesion: 0.18
Nodes (9): Gumroad product preparation, Local editorial administration, Online editorial administration 3.7, Private document storage, Public catalog JSON, Monthly editorial collection publishing, WLS 3.6 local editorial administration, Real online activation requirements (+1 more)

### Community 29 - "Click sincronizado"
Cohesion: 0.31
Nodes (4): expandBeats(), AlignedClick, clickBuffer(), clickEvents()

### Community 30 - "Portada y navegación"
Cohesion: 0.28
Nodes (8): Chart service local summary, Editorial publication surface, Library search and filters, Library source separation, site, Unified studio entry, N03, N04

### Community 31 - "Histórico del modelo"
Cohesion: 0.22
Nodes (6): LV-Chordia harmonic recognizer, LV-Chordia pilot 3.8.0-pilot.1, Pilot-specific Graphify index, WorshipStudioLab 3.8.0-pilot.2, Reproducible libsoxr replacement, Mixed-license runtime inventory

### Community 32 - "Chart y anclajes textuales"
Cohesion: 0.50
Nodes (6): editText(), putChord(), readChart(), SECTIONS, validChord(), writeChart()

### Community 33 - "Reparación anterior pilot2"
Cohesion: 0.25
Nodes (8): Reparación de análisis visible e independiente del BPM, Viewport390 sin desbordamiento no certifica dispositivo, Acceso canónico al estudio y cuenta Google opcional, HTTPS Supabase Gumroad y corpus pendientes, Servicios agrupados y adaptativos sin transacción simulada, Arranque tras importación temprana y caché incompleta, Watchdog10min sin perder correcciones, 100pruebas y flujo real90.01BPM8acordes149reales

### Community 34 - "Metrónomo integrado histórico"
Cohesion: 0.33
Nodes (4): metro, render(), restart(), taps

### Community 35 - "Supabase y autenticación"
Cohesion: 0.33
Nodes (3): Supabase online preparation, C01, C04

### Community 36 - "Servicios y precios informativos"
Cohesion: 0.33
Nodes (6): Letra4.99USD o Chart Profesional19.99USD, Tríadas séptimas y26tipos de acorde, Metrónomo piano y constructor de acordes, Resumen local copiar descargar sin envío ni cobro, Mis charts colecciones y transcripciones, Servicios en3fieldset semánticos

### Community 37 - "MusicXML y formatos"
Cohesion: 0.40
Nodes (5): Enlaces externos y referencias autorizadas, Chart Studio manual y MusicXML, PDF TXT Word, Entrada opcional Letra y acordes piloto, Transposición y seis sistemas de cifrado

### Community 39 - "Límites de verificación"
Cohesion: 0.50
Nodes (3): Browser practice studio and local data, Public Trial and Full evaluation editions, Historical verification evidence and limits

### Community 40 - "Compatibilidad responsive"
Cohesion: 0.50
Nodes (4): Browser-only practice studio plan, Browser studio and 3.1 completed checklist, Tablet and phone layout check page, Real audio verification page

### Community 41 - "Evaluación del reconocedor"
Cohesion: 0.50
Nodes (3): Chordotomy analysis and editing reference, LV-Chordia and Chordotomy technical evaluation, LV-Chordia JS candidate

### Community 42 - "Dependencias Python fijadas"
Cohesion: 0.50
Nodes (4): PyAV19.1.0 y NumPy, HuggingFaceHub tokenizer y red, Entorno Python de23paquetes fijados, faster-whisper1.2.1 y CTranslate2

## Knowledge Gaps
- **132 isolated node(s):** `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart`, `Public Trial and Full evaluation editions`, `Standalone metronome interface` (+127 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 327 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Piloto3.9 rama puerto y datos propios` connect `Servicio local ASR` to `Letras, referencias y repeticiones`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart` to the rest of the system?**
  _132 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Sesión y datos personales` be split into smaller, more focused modules?**
  _Cohesion score 0.061621621621621624 - nodes in this community are weakly interconnected._
- **Why does `transcriptDocument()` connect `Letras, referencias y repeticiones` to `Chart y anclajes textuales`, `Servicio local ASR`, `Proyecciones y exportaciones`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `Modelo armónico y nombres de tonalidad` be split into smaller, more focused modules?**
  _Cohesion score 0.05573770491803279 - nodes in this community are weakly interconnected._
- **Why does `Añadir páginas con acordes actuales y deshacer` connect `Servicio local ASR` to `Letras, referencias y repeticiones`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Servicio local ASR` be split into smaller, more focused modules?**
  _Cohesion score 0.05551020408163265 - nodes in this community are weakly interconnected._

## Verification · lyrics pilot3.9.0-pilot.3

148 current sources and41 semantic files are covered by source-hashes.json/manifest.json. Seven changed/new semantic sources (1290 lines) were read fully;34 unchanged sources reused by content/prompt hash. Source AST:107 code files, no failed sources;14 anonymous/data files have no symbols. Third-party vendor/fonts/assets, private audio, models, venv, dependencies/build/cache remain excluded. graph-health.json records external boundary nodes, recursion and edge coalescing; all final endpoints resolve. Token usage is unavailable (null), not zero-cost. codebase-memory was independently refreshed to2183nodes/4099edges with14 runtime paths checked. Tests105/105 and build do not certify musical accuracy or provider deployment.

graphify-out/ is in the Git working tree; shared exports/audits only are committed. Cache/temporary files remain ignored. No merge or production deployment.
