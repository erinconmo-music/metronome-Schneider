# Graph Report - wls  (2026-12-16)

## Corpus Check
- 150 files · ~101,836 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 4, .command 3, .example 1)

## Summary
- 968 nodes · 1992 edges · 57 communities (35 shown, 22 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 65 edges (avg confidence: 0.87)
- Token cost: unavailable (null in cost.json); host extraction usage is not exposed.

## Community Hubs (Navigation)
- Sesión y datos personales
- Reconocimiento armónico y runtime
- Ruta de publicación y proveedores
- Navegación y catálogo remoto
- Cifrado, documento y transposición
- Herramientas musicales y modos
- Revisión y sincronía temporal
- Servicio local ASR
- Letras, referencias y repeticiones
- Registro vocal y piano
- Histórico de decisiones técnicas
- Investigación de editores y alternativas
- Editor de acordes y páginas
- Dependencias de aplicación
- Pruebas de interfaz y audio
- Contexto armónico pilot3
- Permisos SQL y almacenamiento
- Herramientas editoriales y reconstrucción
- Navegación pública y práctica
- Administrador de publicaciones
- Estado y continuidad
- Decisiones de edición y guardado
- Histórico de cambios
- Modelo editorial y pagos
- Histórico de pilotos e índices
- Catálogo y referencias externas
- Motor de reproducción
- Arquitectura editorial y privacidad
- Verificación de audio
- Histórico del reconocedor
- Interfaz de Chart Studio
- Servidor editorial local
- Reparación anterior de análisis
- Metrónomo integrado histórico
- Servicios y precios informativos
- Pruebas de editor y guardado
- Límites de verificación
- Compatibilidad responsive
- Evaluación armónica
- Dependencias Python fijadas
- Ortografía armónica contextual
- Ancla de primer tiempo
- Compatibilidad de bibliotecas
- Diseño de lectura
- Licencias de piano
- Pruebas de layout
- Preparación Gumroad
- Interfaz de metrónomo
- Flujo de práctica
- Cuenta sin contraseña
- Identidad gráfica
- Histórico3.2
- Histórico3.3
- Diseño aprobado3.5

## God Nodes (most connected - your core abstractions)
1. `TASKS` - 69 edges
2. `DECISIONS` - 45 edges
3. `setupMusicLab()` - 38 edges
4. `setupAdvanced()` - 31 edges
5. `RichChart` - 30 edges
6. `setupSite()` - 29 edges
7. `setupVocal()` - 23 edges
8. `chordLabel()` - 22 edges
9. `normalizeDocument()` - 22 edges
10. `setupHarmonyReview()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `LRCLIB seleccionado y corrección1a1` --conceptually_related_to--> `compareReference()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → src/lyrics-pilot-core.mjs
- `Añadir páginas con acordes actuales y deshacer` --conceptually_related_to--> `transcriptDocument()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → src/lyrics-pilot-core.mjs
- `Audio temporal y frontera loopback` --conceptually_related_to--> `process_job()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → tools/lyrics-server.py
- `Whisper-small local con tiempos` --conceptually_related_to--> `run()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → tools/lyrics-worker.py
- `Chart service local summary` --semantically_similar_to--> `D27 · Un acceso al estudio y formulario semántico (2026-12-16)`  [INFERRED] [semantically similar]
  src/site.html → DECISIONS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persistent project continuity** — agents_continuity_protocol [EXTRACTED 1.00]
- **Editorial publication evolution** — tasks_admin_local_local_editorial_admin, tasks_release_3_6_public_projection, tasks_admin_online_private_storage, tasks_publishing_collections_catalog [INFERRED 0.95]
- **Human verification of harmonic suggestions** — tasks_lv_chordia_pilot_preserve_corrections, tasks_research_chord_recognition_evaluation_2026_12_14_independent_benchmark, tasks_release_3_8_pilot2_decoder_stability [INFERRED 0.85]
- **Interactive editing with clean durable persistence** — decisions_interactive_chord_tokens, decisions_serialization_excludes_presentation_ui, decisions_durable_chord_save_transaction [INFERRED 0.85]

## Communities (57 total, 22 thin omitted)

### Community 0 - "Sesión y datos personales"
Cohesion: 0.07
Nodes (50): alignedClick, applyTempo(), badge, change(), current(), detailWave, draw(), engine (+42 more)

### Community 1 - "Reconocimiento armónico y runtime"
Cohesion: 0.05
Nodes (32): { version }, setupSongAnalysis(), analyze(), cancel(), renderChoices(), summary(), prepareAnalysisPCM(), preferredKey() (+24 more)

### Community 2 - "Ruta de publicación y proveedores"
Cohesion: 0.03
Nodes (65): C01, C02, C03, C04, C05, C06, C07, C08 (+57 more)

### Community 3 - "Navegación y catálogo remoto"
Cohesion: 0.08
Nodes (48): message(), render(), run(), accountAccess(), getCloud(), loadCommerce(), remoteCatalog(), requireAdmin() (+40 more)

### Community 4 - "Cifrado, documento y transposición"
Cohesion: 0.09
Nodes (43): el(), setupAdvanced(), chart(), draw(), refresh(), renderChart(), renderHarmony(), renderPreview() (+35 more)

### Community 5 - "Herramientas musicales y modos"
Cohesion: 0.10
Nodes (40): graph(), processorUrl, renderAudio(), filterCatalog(), notePC(), Metronome, make(), setupMusicLab() (+32 more)

### Community 6 - "Revisión y sincronía temporal"
Cohesion: 0.10
Nodes (33): alignChordsForward(), audioAttacks(), setupChordAlignment(), deleteChord(), dragTime(), insertChord(), MIN_CHORD_SPAN, moveChordStart() (+25 more)

### Community 7 - "Servicio local ASR"
Cohesion: 0.07
Nodes (7): Audio temporal y frontera loopback, Whisper-small local con tiempos, LocalServerTests, Handler, process_job(), emit(), run()

### Community 8 - "Letras, referencias y repeticiones"
Cohesion: 0.12
Nodes (26): lyricsChart(), normalizeName(), compareReference(), fold(), normalizeTranscript(), similarity(), transcriptDocument(), words() (+18 more)

### Community 9 - "Registro vocal y piano"
Cohesion: 0.15
Nodes (21): PianoSampler, detectPitch(), fittingTranspositions(), midiLabel(), midiToHz(), pitchInfo(), VocalRangeTracker, vocalGuideState() (+13 more)

### Community 11 - "Investigación de editores y alternativas"
Cohesion: 0.08
Nodes (8): 3.9.0-lyrics-pilot.4, Chordcharts, Evaluación de GitHub para editor de acordes y páginas, Tiptap custom node documentation, Tiptap node views documentation, Tabitha schema.ts, Tabitha chordMarker, Tiptap/ProseMirror recomendado para renovación futura

### Community 12 - "Editor de acordes y páginas"
Cohesion: 0.25
Nodes (3): node(), RichChart, isBlankPage()

### Community 13 - "Dependencias de aplicación"
Cohesion: 0.09
Nodes (24): dependencies, onnxruntime-web@1.23.2, @soundtouchjs/audio-worklet@2.1.1, @supabase/supabase-js@2.120.0, devDependencies, @electric-sql/pglite@0.6.3, jsdom@31.0.1, name (+16 more)

### Community 15 - "Contexto armónico pilot3"
Cohesion: 0.09
Nodes (10): Editor Acordes sobre sílabas, Benchmark anotado, MusicXML armónico y QA físico pendientes, Pendientes y mejoras siguientes, Biblioteca y Mi biblioteca separadas, 3.9.0-lyrics-pilot.3: contexto armónico y Chart Studio, Build estático y activos verificados, 105 de 105 tests aprobados, Tonal TypeScript library (+2 more)

### Community 16 - "Permisos SQL y almacenamiento"
Cohesion: 0.20
Nodes (14): public.wls_access_audit, public.wls_asset_path(), public.wls_catalog, public.wls_commerce, public.wls_editorial, public.wls_has_access(), public.wls_is_admin(), public.wls_list_members() (+6 more)

### Community 17 - "Herramientas editoriales y reconstrucción"
Cohesion: 0.13
Nodes (10): fixture, project, mime, project, bytes, digest, env, metadata (+2 more)

### Community 18 - "Navegación pública y práctica"
Cohesion: 0.12
Nodes (17): AB loop progressive trainer, Browser audio prerequisites, Click subdivisions and WAV, Downbeat phase anchor, Independent tempo and pitch, index, Local device privacy, Practice markers and backups (+9 more)

### Community 19 - "Administrador de publicaciones"
Cohesion: 0.22
Nodes (13): ../online-editorial.mjs, download(), el(), fileValue(), form, items, labels, message() (+5 more)

### Community 20 - "Estado y continuidad"
Cohesion: 0.13
Nodes (15): 3.9.0-lyrics-pilot.3 · contexto y charts · vigente en4338, Base 3.7 preservada (histórico), Comprobación de la sincronización funcional (2026-12-09), Evaluación previa de reconocimiento armónico · 2026-12-14, GitHub y alcance de sincronización, Piloto 3.8.0-pilot.2 · histórico inmediato, Piloto 3.8.0-pilot.3 · histórico inmediato, Piloto 3.8.0-pilot.4 · modos y sincronía (vigente) (+7 more)

### Community 21 - "Decisiones de edición y guardado"
Cohesion: 0.18
Nodes (5): 3.9.0-lyrics-pilot.4 · 2026-12-16 · corrección del editor, Chart document export surfaces, 3.9.0-lyrics-pilot.4 · edición de acordes y páginas · vigente en4338, ED02, ED04

### Community 22 - "Histórico de cambios"
Cohesion: 0.17
Nodes (12): 3.6.0 · implementada localmente, 3.7.0 · implementada localmente, activación online pendiente, 3.8.0-pilot.2 · 2026-12-14 · rama de revisión, 3.8.0-pilot.3 · 2026-12-15 · rama de revisión, 3.8.0-pilot.4 · 2026-12-15 · rama de revisión, 3.9.0-lyrics-pilot.1 · 2026-12-15 · piloto local separado, 3.9.0-lyrics-pilot.2 · 2026-12-16 · reparación local, 3.9.0-lyrics-pilot.3 · 2026-12-16 · piloto sin desplegar (+4 more)

### Community 23 - "Modelo editorial y pagos"
Cohesion: 0.30
Nodes (8): asset(), commerceSettings(), FORMATS, gumroadLink(), normalizePublication(), STATES, text(), song

### Community 24 - "Histórico de pilotos e índices"
Cohesion: 0.20
Nodes (6): WorshipStudioLab pilot.3 release, Visible acoustic vocal piano, Local and online editorial administration, Current Graphify reindex and evidence, Modal and jazz harmony tools, WorshipStudioLab pilot.4 release

### Community 25 - "Catálogo y referencias externas"
Cohesion: 0.27
Nodes (6): lacuerdaSearchURL(), publicationExtras(), readCatalog(), youtubeLink(), entry, raw

### Community 27 - "Arquitectura editorial y privacidad"
Cohesion: 0.18
Nodes (9): Gumroad product preparation, Local editorial administration, Online editorial administration 3.7, Private document storage, Public catalog JSON, Monthly editorial collection publishing, WLS 3.6 local editorial administration, Real online activation requirements (+1 more)

### Community 29 - "Histórico del reconocedor"
Cohesion: 0.22
Nodes (6): LV-Chordia harmonic recognizer, LV-Chordia pilot 3.8.0-pilot.1, Pilot-specific Graphify index, WorshipStudioLab 3.8.0-pilot.2, Reproducible libsoxr replacement, Mixed-license runtime inventory

### Community 30 - "Interfaz de Chart Studio"
Cohesion: 0.25
Nodes (7): advanced, Chart Studio editing help, External audio references, MusicXML score fragments, Review estimated harmony, Visible local analysis controls, ED01

### Community 31 - "Servidor editorial local"
Cohesion: 0.61
Nodes (8): publicPublication(), validateAttachment(), fail(), startEditorialServer(), atomic(), directory(), persist(), save()

### Community 32 - "Reparación anterior de análisis"
Cohesion: 0.25
Nodes (8): Reparación de análisis visible e independiente del BPM, Viewport390 sin desbordamiento no certifica dispositivo, Acceso canónico al estudio y cuenta Google opcional, HTTPS Supabase Gumroad y corpus pendientes, Servicios agrupados y adaptativos sin transacción simulada, Arranque tras importación temprana y caché incompleta, Watchdog10min sin perder correcciones, 100pruebas y flujo real90.01BPM8acordes149reales

### Community 33 - "Metrónomo integrado histórico"
Cohesion: 0.33
Nodes (4): metro, render(), restart(), taps

### Community 34 - "Servicios y precios informativos"
Cohesion: 0.33
Nodes (6): Letra4.99USD o Chart Profesional19.99USD, Tríadas séptimas y26tipos de acorde, Metrónomo piano y constructor de acordes, Resumen local copiar descargar sin envío ni cobro, Mis charts colecciones y transcripciones, Servicios en3fieldset semánticos

### Community 36 - "Límites de verificación"
Cohesion: 0.50
Nodes (3): Browser practice studio and local data, Public Trial and Full evaluation editions, Historical verification evidence and limits

### Community 37 - "Compatibilidad responsive"
Cohesion: 0.50
Nodes (4): Browser-only practice studio plan, Browser studio and 3.1 completed checklist, Tablet and phone layout check page, Real audio verification page

### Community 38 - "Evaluación armónica"
Cohesion: 0.50
Nodes (3): Chordotomy analysis and editing reference, LV-Chordia and Chordotomy technical evaluation, LV-Chordia JS candidate

### Community 39 - "Dependencias Python fijadas"
Cohesion: 0.50
Nodes (4): PyAV19.1.0 y NumPy, HuggingFaceHub tokenizer y red, Entorno Python de23paquetes fijados, faster-whisper1.2.1 y CTranslate2

## Knowledge Gaps
- **154 isolated node(s):** `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart`, `Public Trial and Full evaluation editions`, `Standalone metronome interface` (+149 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 373 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Piloto3.9 rama puerto y datos propios` connect `Letras, referencias y repeticiones` to `Servicio local ASR`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart` to the rest of the system?**
  _154 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Sesión y datos personales` be split into smaller, more focused modules?**
  _Cohesion score 0.0684811237928007 - nodes in this community are weakly interconnected._
- **Why does `transcriptDocument()` connect `Letras, referencias y repeticiones` to `Cifrado, documento y transposición`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Reconocimiento armónico y runtime` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._
- **Should `Ruta de publicación y proveedores` be split into smaller, more focused modules?**
  _Cohesion score 0.03076923076923077 - nodes in this community are weakly interconnected._
- **Should `Navegación y catálogo remoto` be split into smaller, more focused modules?**
  _Cohesion score 0.07886904761904762 - nodes in this community are weakly interconnected._

## Verification · lyrics pilot3.9.0-pilot.4

150 current sources and43 semantic files are covered by source-hashes.json/manifest.json. Seven changed/new semantic sources (673 lines) were read fully;36 unchanged sources reused by content/prompt hash. Source AST:107 code files, no failed sources;14 anonymous/data files have no symbols. Third-party vendor/fonts/assets, private audio, models, venv, dependencies/build/cache remain excluded. graph-health.json records external boundary nodes, recursion and edge coalescing; all final endpoints resolve. Token usage is unavailable (null), not zero-cost. codebase-memory was independently refreshed (2222nodes/4189edges); consulted runtime coverage is recorded separately. Tests109/109 and build do not certify musical accuracy, physical devices or provider deployment. The editor investigation evaluated Tiptap/ProseMirror, Tabitha and Chordcharts; no code/dependency was incorporated.

graphify-out/ is in the Git working tree; shared exports/audits only are committed. Cache/temporary files remain ignored. No merge or production deployment.
