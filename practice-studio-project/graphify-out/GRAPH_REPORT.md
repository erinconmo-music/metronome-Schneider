# Graph Report - wls  (2026-12-16)

## Corpus Check
- 146 files · ~97,218 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 4, .command 3, .example 1)

## Summary
- 780 nodes · 1668 edges · 48 communities (35 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.86)
- Token cost: unavailable (null in cost.json); host extraction usage is not exposed.

## Community Hubs (Navigation)
- Sesión y datos personales
- Análisis armónico ONNX
- Administración y pruebas editoriales
- Chart Studio y revisión de acordes
- Herramientas modales y jazz
- Navegación, portada y biblioteca
- Motor local de transcripción
- Registro vocal y piano
- Editor de documentos y exportación
- Letras y referencias online
- Nodos y sincronía temporal
- Cuentas y catálogo remoto
- Dependencias de aplicación
- Permisos SQL y almacenamiento
- Reproducción de audio
- Administrador editorial
- Histórico de pilotos y sincronía
- Decisiones de ingeniería
- Publicación editorial privada
- Verificación de audio
- Estado y continuidad
- Click sincronizado
- Histórico del reconocedor armónico
- Ruta de tareas
- Reparación de análisis y navegación
- Metrónomo independiente
- Superficie de práctica
- Portada y biblioteca pública
- Servicios y herramientas musicales
- Histórico de cambios
- Chart, cifrado y MusicXML
- Verificación histórica y límites
- Pruebas adaptativas
- Evaluación armónica
- Dependencias Python fijadas
- Licencias y fuentes
- Compatibilidad de biblioteca
- Diseño de documentos
- Prueba de layout
- Preparación Gumroad
- Interfaz del metrónomo
- Flujo de práctica
- Cuenta sin contraseña
- Identidad gráfica
- Histórico3.2
- Histórico3.3
- Histórico3.5

## God Nodes (most connected - your core abstractions)
1. `setupMusicLab()` - 36 edges
2. `setupAdvanced()` - 31 edges
3. `setupSite()` - 26 edges
4. `RichChart` - 23 edges
5. `setupVocal()` - 23 edges
6. `normalizeDocument()` - 18 edges
7. `chordLabel()` - 16 edges
8. `setupHarmonyReview()` - 16 edges
9. `setupLyricsPilot()` - 14 edges
10. `unwrap()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `LRCLIB seleccionado y corrección1a1` --conceptually_related_to--> `compareReference()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → src/lyrics-pilot-core.mjs
- `Añadir páginas con acordes actuales y deshacer` --conceptually_related_to--> `transcriptDocument()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → src/lyrics-pilot-core.mjs
- `Whisper-small local con tiempos` --conceptually_related_to--> `run()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → tools/lyrics-worker.py
- `Audio temporal y frontera loopback` --conceptually_related_to--> `process_job()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → tools/lyrics-server.py
- `harness()` --calls--> `setupSongAnalysis()`  [EXTRACTED]
  tests/analysis-controller.test.mjs → src/analysis-controller.mjs

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persistent project continuity** — agents_continuity_protocol, status_current_pilot [EXTRACTED 1.00]
- **Editorial publication evolution** — tasks_admin_local_local_editorial_admin, tasks_release_3_6_public_projection, tasks_admin_online_private_storage, tasks_publishing_collections_catalog [INFERRED 0.95]
- **Human verification of harmonic suggestions** — tasks_lv_chordia_pilot_preserve_corrections, tasks_research_chord_recognition_evaluation_2026_12_14_independent_benchmark, tasks_release_3_8_pilot2_decoder_stability [INFERRED 0.85]

## Communities (48 total, 13 thin omitted)

### Community 0 - "Sesión y datos personales"
Cohesion: 0.07
Nodes (49): alignedClick, applyTempo(), badge, change(), current(), detailWave, draw(), engine (+41 more)

### Community 1 - "Análisis armónico ONNX"
Cohesion: 0.06
Nodes (28): setupSongAnalysis(), analyze(), cancel(), renderChoices(), summary(), prepareAnalysisPCM(), DEGREES, estimateKeyFromChords() (+20 more)

### Community 2 - "Administración y pruebas editoriales"
Cohesion: 0.07
Nodes (35): { version }, lacuerdaSearchURL(), publicationExtras(), readCatalog(), youtubeLink(), validateCloudConfig(), asset(), commerceSettings() (+27 more)

### Community 3 - "Chart Studio y revisión de acordes"
Cohesion: 0.09
Nodes (39): jsdom, el(), setupAdvanced(), chart(), draw(), refresh(), renderChart(), renderHarmony() (+31 more)

### Community 4 - "Herramientas modales y jazz"
Cohesion: 0.11
Nodes (36): filterCatalog(), Metronome, make(), setupMusicLab(), beat(), drawPiano(), keyboard(), loadCatalog() (+28 more)

### Community 5 - "Navegación, portada y biblioteca"
Cohesion: 0.10
Nodes (31): exploreSongs(), fold(), FORMAT_NAMES, readSetlists(), SAMPLE_SONGS, sampleChart(), sampleScore(), youtubeReference() (+23 more)

### Community 6 - "Motor local de transcripción"
Cohesion: 0.07
Nodes (6): Audio temporal y frontera loopback, LocalServerTests, Handler, process_job(), emit(), run()

### Community 7 - "Registro vocal y piano"
Cohesion: 0.12
Nodes (22): PianoSampler, detectPitch(), fittingTranspositions(), midiLabel(), midiToHz(), pitchInfo(), VocalRangeTracker, vocalGuideState() (+14 more)

### Community 8 - "Editor de documentos y exportación"
Cohesion: 0.16
Nodes (13): editText(), putChord(), readChart(), SECTIONS, validChord(), writeChart(), node(), RichChart (+5 more)

### Community 9 - "Letras y referencias online"
Cohesion: 0.11
Nodes (28): lyricsChart(), normalizeName(), compareReference(), fold(), normalizeTranscript(), similarity(), stamp(), transcriptDocument() (+20 more)

### Community 10 - "Nodos y sincronía temporal"
Cohesion: 0.11
Nodes (16): alignChordsForward(), audioAttacks(), setupChordAlignment(), dragTime(), insertChord(), MIN_CHORD_SPAN, moveChordStart(), setupWaveTimeline() (+8 more)

### Community 11 - "Cuentas y catálogo remoto"
Cohesion: 0.17
Nodes (19): message(), render(), run(), accountAccess(), getCloud(), loadCommerce(), remoteCatalog(), requireAdmin() (+11 more)

### Community 12 - "Dependencias de aplicación"
Cohesion: 0.09
Nodes (24): dependencies, onnxruntime-web@1.23.2, @soundtouchjs/audio-worklet@2.1.1, @supabase/supabase-js@2.120.0, devDependencies, @electric-sql/pglite@0.6.3, jsdom@31.0.1, name (+16 more)

### Community 13 - "Permisos SQL y almacenamiento"
Cohesion: 0.20
Nodes (14): public.wls_access_audit, public.wls_asset_path(), public.wls_catalog, public.wls_commerce, public.wls_editorial, public.wls_has_access(), public.wls_is_admin(), public.wls_list_members() (+6 more)

### Community 14 - "Reproducción de audio"
Cohesion: 0.20
Nodes (4): Engine, graph(), processorUrl, renderAudio()

### Community 15 - "Administrador editorial"
Cohesion: 0.22
Nodes (13): ../online-editorial.mjs, download(), el(), fileValue(), form, items, labels, message() (+5 more)

### Community 16 - "Histórico de pilotos y sincronía"
Cohesion: 0.20
Nodes (6): WorshipStudioLab pilot.3 release, Visible acoustic vocal piano, Local and online editorial administration, Current Graphify reindex and evidence, Modal and jazz harmony tools, WorshipStudioLab pilot.4 release

### Community 17 - "Decisiones de ingeniería"
Cohesion: 0.18
Nodes (11): D26 arranque temprano caché y watchdog, D27 acceso único y formulario semántico, Continuidad entre agentes, D22 piloto separado CPU int8, D24 servicio loopback no comercial, Preservar documento manual y correcciones, Herramientas jazz separadas del vocabulario ONNX, Supabase Auth RLS y Storage privado (+3 more)

### Community 18 - "Publicación editorial privada"
Cohesion: 0.18
Nodes (9): Gumroad product preparation, Local editorial administration, Online editorial administration 3.7, Private document storage, Public catalog JSON, Monthly editorial collection publishing, WLS 3.6 local editorial administration, Real online activation requirements (+1 more)

### Community 20 - "Estado y continuidad"
Cohesion: 0.22
Nodes (8): Estado vigente3.9pilot2 local, Auditoría Graphify por versión, Refresco codebase-memory bloqueado por coordinación, WAV ASR LRCLIB editor verificados, Corpus cantado y dispositivos pendientes, Históricos3.7 y3.8 conservados, Supabase HTTPS SMTP Gumroad pendientes, Navegador90.01BPM8acordes y149acordes reales

### Community 21 - "Click sincronizado"
Cohesion: 0.33
Nodes (3): expandBeats(), AlignedClick, clickBuffer()

### Community 22 - "Histórico del reconocedor armónico"
Cohesion: 0.22
Nodes (6): LV-Chordia harmonic recognizer, LV-Chordia pilot 3.8.0-pilot.1, Pilot-specific Graphify index, WorshipStudioLab 3.8.0-pilot.2, Reproducible libsoxr replacement, Mixed-license runtime inventory

### Community 23 - "Ruta de tareas"
Cohesion: 0.25
Nodes (8): C01 a C12 lanzamiento y cobros, LP06 corpus cantado anotado pendiente, LP09 índices con evidencia, LV y H evaluación armónica histórica, N01 a N04 análisis navegación formulario reparados, LP07 backend autenticado pendiente, LP01 a LP05 implementadas, Pruebas100aprobadas de pilot2

### Community 24 - "Reparación de análisis y navegación"
Cohesion: 0.25
Nodes (8): Reparación de análisis visible e independiente del BPM, Viewport390 sin desbordamiento no certifica dispositivo, Acceso canónico al estudio y cuenta Google opcional, HTTPS Supabase Gumroad y corpus pendientes, Servicios agrupados y adaptativos sin transacción simulada, Arranque tras importación temprana y caché incompleta, Watchdog10min sin perder correcciones, 100pruebas y flujo real90.01BPM8acordes149reales

### Community 25 - "Metrónomo independiente"
Cohesion: 0.33
Nodes (4): metro, render(), restart(), taps

### Community 26 - "Superficie de práctica"
Cohesion: 0.29
Nodes (7): Mi cuenta conserva biblioteca y edición, Superficie de práctica musical local, Respaldo local y límites de Prueba Full, Click independiente y descargaWAV, Audio original y WAV procesado, Reproducción tempo afinación bucle y marcadores, Ondas detalle y vista general conectadas

### Community 27 - "Portada y biblioteca pública"
Cohesion: 0.29
Nodes (7): Abrir estudio y Mi cuenta sin demo duplicada, Suscripción y cobros aún inactivos, Filtros tonalidad artista género instrumentación formato, Chart Profesional PDF TXT Word, Portada y biblioteca pública, Listas personales guardadas en navegador, Solicitar chart mediante formulario

### Community 28 - "Servicios y herramientas musicales"
Cohesion: 0.33
Nodes (6): Letra4.99USD o Chart Profesional19.99USD, Tríadas séptimas y26tipos de acorde, Metrónomo piano y constructor de acordes, Resumen local copiar descargar sin envío ni cobro, Mis charts colecciones y transcripciones, Servicios en3fieldset semánticos

### Community 29 - "Histórico de cambios"
Cohesion: 0.40
Nodes (5): Transcripción local temporizada, Histórico3.7 y3.8 sin despliegue, Piloto separado letra y acordes, Piloto2 análisis visible y navegación reparados, Importación reversible a Chart Studio

### Community 30 - "Chart, cifrado y MusicXML"
Cohesion: 0.40
Nodes (5): Enlaces externos y referencias autorizadas, Chart Studio manual y MusicXML, PDF TXT Word, Entrada opcional Letra y acordes piloto, Transposición y seis sistemas de cifrado

### Community 31 - "Verificación histórica y límites"
Cohesion: 0.50
Nodes (3): Browser practice studio and local data, Public Trial and Full evaluation editions, Historical verification evidence and limits

### Community 32 - "Pruebas adaptativas"
Cohesion: 0.50
Nodes (4): Browser-only practice studio plan, Browser studio and 3.1 completed checklist, Tablet and phone layout check page, Real audio verification page

### Community 33 - "Evaluación armónica"
Cohesion: 0.50
Nodes (3): Chordotomy analysis and editing reference, LV-Chordia and Chordotomy technical evaluation, LV-Chordia JS candidate

### Community 34 - "Dependencias Python fijadas"
Cohesion: 0.50
Nodes (4): PyAV19.1.0 y NumPy, HuggingFaceHub tokenizer y red, Entorno Python de23paquetes fijados, faster-whisper1.2.1 y CTranslate2

### Community 35 - "Licencias y fuentes"
Cohesion: 0.67
Nodes (3): Verified corresponding libsoxr source rebuild, Salamander Grand Piano by Alexander Holm, Third-party credits and licenses

## Knowledge Gaps
- **90 isolated node(s):** `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart`, `Public Trial and Full evaluation editions`, `Standalone metronome interface` (+85 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 267 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Piloto3.9 rama puerto y datos propios` connect `Letras y referencias online` to `Motor local de transcripción`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `setupAdvanced()` (e.g. with `refresh()` and `setStatus()`) actually correct?**
  _`setupAdvanced()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart` to the rest of the system?**
  _90 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Sesión y datos personales` be split into smaller, more focused modules?**
  _Cohesion score 0.068997668997669 - nodes in this community are weakly interconnected._
- **Why does `transcriptDocument()` connect `Letras y referencias online` to `Editor de documentos y exportación`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `Análisis armónico ONNX` be split into smaller, more focused modules?**
  _Cohesion score 0.055523085914669784 - nodes in this community are weakly interconnected._
- **Should `Administración y pruebas editoriales` be split into smaller, more focused modules?**
  _Cohesion score 0.07259528130671507 - nodes in this community are weakly interconnected._

## Verification · lyrics pilot3.9.0-pilot.2

Current sources, AST and40semantic files are covered by source-hashes.json/manifest.json. Eight changed/new semantic sources (1570 lines) were read fully;32 unchanged sources were reused by content/prompt hash. Excluded: third-party vendor, fonts/assets, private audio, model/venv/dependency/build/cache files. Raw graph-health.json documents vendor boundary references, recursive loops and relation coalescing in an undirected graph; final exported endpoints all resolve. Data/CSS and anonymous test functions may yield no AST symbols. New document concepts were fully re-extracted; intentional export replaces prior semantic detail, historical releases remain in source. Token counts are unavailable, not zero-cost.

graphify-out/ is in the Git working tree; shared exports/audits only are intended for commit. Cache/temporary files remain ignored. No deployment or musical accuracy is certified by this graph.
