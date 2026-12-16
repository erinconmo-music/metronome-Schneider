# Graph Report - wls  (2026-12-16)

## Corpus Check
- 145 files · ~95,108 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 4, .command 3, .example 1)

## Summary
- 761 nodes · 1650 edges · 45 communities (30 shown, 15 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 59 edges (avg confidence: 0.86)
- Token cost: unavailable (null in cost.json); host extraction usage is not exposed.

## Community Hubs (Navigation)
- Pruebas, letras y documentos
- Sesión y biblioteca personal
- Análisis armónico ONNX
- Motor local de transcripción
- Administración editorial y archivos
- Herramientas modales y jazz
- Onda, revisión y sincronía
- Portada, catálogo y listas
- Registro vocal y piano
- Chart Studio y cifrado
- Cuentas y catálogo remoto
- Dependencias de aplicación
- Permisos SQL y almacenamiento
- Editor de texto enriquecido
- Administrador editorial
- Histórico de sincronía y pilotos
- Reproducción de audio
- Publicación editorial privada
- Verificación de audio
- Estado y continuidad
- Decisiones de ingeniería
- Histórico del reconocedor armónico
- Producto y navegación
- Metrónomo independiente
- Ruta de tareas
- Superficie de práctica
- Chart, cifrado y MusicXML
- Histórico de cambios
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
- `Audio temporal y frontera loopback` --conceptually_related_to--> `process_job()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → tools/lyrics-server.py
- `Whisper-small local con tiempos` --conceptually_related_to--> `run()`  [INFERRED]
  tasks/lyrics-chart-pilot.md → tools/lyrics-worker.py
- `Named practice markers and session backups` --semantically_similar_to--> `Preserve manually corrected harmonic timeline`  [INFERRED] [semantically similar]
  src/index.html → DECISIONS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Persistent project continuity** — agents_continuity_protocol, status_current_pilot [EXTRACTED 1.00]
- **Editorial publication evolution** — tasks_admin_local_local_editorial_admin, tasks_release_3_6_public_projection, tasks_admin_online_private_storage, tasks_publishing_collections_catalog [INFERRED 0.95]
- **Human verification of harmonic suggestions** — tasks_lv_chordia_pilot_preserve_corrections, tasks_research_chord_recognition_evaluation_2026_12_14_independent_benchmark, tasks_release_3_8_pilot2_decoder_stability [INFERRED 0.85]

## Communities (45 total, 15 thin omitted)

### Community 0 - "Pruebas, letras y documentos"
Cohesion: 0.07
Nodes (36): jsdom, editText(), putChord(), readChart(), SECTIONS, validChord(), writeChart(), clamp() (+28 more)

### Community 1 - "Sesión y biblioteca personal"
Cohesion: 0.07
Nodes (47): alignedClick, applyTempo(), badge, change(), current(), detailWave, draw(), engine (+39 more)

### Community 2 - "Análisis armónico ONNX"
Cohesion: 0.05
Nodes (29): { version }, setupSongAnalysis(), analyze(), cancel(), renderChoices(), prepareAnalysisPCM(), DEGREES, estimateKeyFromChords() (+21 more)

### Community 3 - "Motor local de transcripción"
Cohesion: 0.06
Nodes (14): Audio temporal y frontera loopback, Piloto3.9 rama puerto y datos propios, Whisper-small local con tiempos, Backend autenticado y corpus pendientes, LRCLIB seleccionado y corrección1a1, Conservar repeticiones reconocidas, Mezcla completa270palabras y149acordes al editor, Pruebas hablada y cantada no acreditan precisión anotada (+6 more)

### Community 4 - "Administración editorial y archivos"
Cohesion: 0.09
Nodes (31): lacuerdaSearchURL(), publicationExtras(), readCatalog(), youtubeLink(), asset(), commerceSettings(), FORMATS, gumroadLink() (+23 more)

### Community 5 - "Herramientas modales y jazz"
Cohesion: 0.10
Nodes (39): graph(), processorUrl, renderAudio(), filterCatalog(), Metronome, make(), setupMusicLab(), beat() (+31 more)

### Community 6 - "Onda, revisión y sincronía"
Cohesion: 0.10
Nodes (34): alignChordsForward(), audioAttacks(), setupChordAlignment(), deleteChord(), dragTime(), insertChord(), MIN_CHORD_SPAN, moveChordStart() (+26 more)

### Community 7 - "Portada, catálogo y listas"
Cohesion: 0.10
Nodes (30): exploreSongs(), fold(), FORMAT_NAMES, readSetlists(), SAMPLE_SONGS, sampleChart(), sampleScore(), youtubeReference() (+22 more)

### Community 8 - "Registro vocal y piano"
Cohesion: 0.12
Nodes (22): PianoSampler, detectPitch(), fittingTranspositions(), midiLabel(), midiToHz(), pitchInfo(), VocalRangeTracker, vocalGuideState() (+14 more)

### Community 9 - "Chart Studio y cifrado"
Cohesion: 0.13
Nodes (22): el(), setupAdvanced(), chart(), draw(), refresh(), renderChart(), renderHarmony(), renderPreview() (+14 more)

### Community 10 - "Cuentas y catálogo remoto"
Cohesion: 0.16
Nodes (21): message(), render(), run(), accountAccess(), getCloud(), loadCommerce(), remoteCatalog(), requireAdmin() (+13 more)

### Community 11 - "Dependencias de aplicación"
Cohesion: 0.09
Nodes (24): dependencies, onnxruntime-web@1.23.2, @soundtouchjs/audio-worklet@2.1.1, @supabase/supabase-js@2.120.0, devDependencies, @electric-sql/pglite@0.6.3, jsdom@31.0.1, name (+16 more)

### Community 12 - "Permisos SQL y almacenamiento"
Cohesion: 0.20
Nodes (14): public.wls_access_audit, public.wls_asset_path(), public.wls_catalog, public.wls_commerce, public.wls_editorial, public.wls_has_access(), public.wls_is_admin(), public.wls_list_members() (+6 more)

### Community 14 - "Administrador editorial"
Cohesion: 0.22
Nodes (13): ../online-editorial.mjs, download(), el(), fileValue(), form, items, labels, message() (+5 more)

### Community 15 - "Histórico de sincronía y pilotos"
Cohesion: 0.20
Nodes (6): WorshipStudioLab pilot.3 release, Visible acoustic vocal piano, Local and online editorial administration, Current Graphify reindex and evidence, Modal and jazz harmony tools, WorshipStudioLab pilot.4 release

### Community 17 - "Publicación editorial privada"
Cohesion: 0.18
Nodes (9): Gumroad product preparation, Local editorial administration, Online editorial administration 3.7, Private document storage, Public catalog JSON, Monthly editorial collection publishing, WLS 3.6 local editorial administration, Real online activation requirements (+1 more)

### Community 19 - "Estado y continuidad"
Cohesion: 0.22
Nodes (8): Codebase-memory final bloqueado por coordinación de daemon, Estado vigente piloto3.9 local, Auditoría Graphify por versión, WAV ASR LRCLIB editor verificados, Corpus cantado y dispositivos pendientes, Históricos3.7 y3.8 conservados, Supabase HTTPS SMTP Gumroad pendientes, Mezcla cantada importada en4páginas y149acordes

### Community 20 - "Decisiones de ingeniería"
Cohesion: 0.22
Nodes (9): Continuidad entre agentes, D22 piloto separado CPU int8, D24 servicio loopback no comercial, Preservar documento manual y correcciones, Herramientas jazz separadas del vocabulario ONNX, Supabase Auth RLS y Storage privado, D23 orden y repeticiones de grabación, Rebuild reproducible libsoxr (+1 more)

### Community 21 - "Histórico del reconocedor armónico"
Cohesion: 0.22
Nodes (6): LV-Chordia harmonic recognizer, LV-Chordia pilot 3.8.0-pilot.1, Pilot-specific Graphify index, WorshipStudioLab 3.8.0-pilot.2, Reproducible libsoxr replacement, Mixed-license runtime inventory

### Community 22 - "Producto y navegación"
Cohesion: 0.25
Nodes (5): Chord construction and tertian jazz harmony, Metronome, acoustic piano and chord tools, Local transcription service request preparation, Home, library and public product pages, Filtered song explorer and rehearsal setlists

### Community 23 - "Metrónomo independiente"
Cohesion: 0.33
Nodes (4): metro, render(), restart(), taps

### Community 24 - "Ruta de tareas"
Cohesion: 0.29
Nodes (7): C01 a C12 lanzamiento y cobros, LP06 corpus cantado anotado pendiente, LP09 índices con evidencia, LV y H evaluación armónica histórica, LP07 backend autenticado pendiente, LP01 a LP05 implementadas, LP08 pruebas y auditoría ejecutadas

### Community 25 - "Superficie de práctica"
Cohesion: 0.33
Nodes (4): Independent synchronized click level, Connected detailed and full-song waveforms, Named practice markers and session backups, Audio practice studio shell

### Community 26 - "Chart, cifrado y MusicXML"
Cohesion: 0.40
Nodes (5): Enlaces externos y referencias autorizadas, Chart Studio manual y MusicXML, PDF TXT Word, Entrada opcional Letra y acordes piloto, Transposición y seis sistemas de cifrado

### Community 27 - "Histórico de cambios"
Cohesion: 0.50
Nodes (4): Transcripción local temporizada, Histórico3.7 y3.8 sin despliegue, Piloto separado letra y acordes, Importación reversible a Chart Studio

### Community 28 - "Verificación histórica y límites"
Cohesion: 0.50
Nodes (3): Browser practice studio and local data, Public Trial and Full evaluation editions, Historical verification evidence and limits

### Community 29 - "Pruebas adaptativas"
Cohesion: 0.50
Nodes (4): Browser-only practice studio plan, Browser studio and 3.1 completed checklist, Tablet and phone layout check page, Real audio verification page

### Community 30 - "Evaluación armónica"
Cohesion: 0.50
Nodes (3): Chordotomy analysis and editing reference, LV-Chordia and Chordotomy technical evaluation, LV-Chordia JS candidate

### Community 31 - "Dependencias Python fijadas"
Cohesion: 0.50
Nodes (4): PyAV19.1.0 y NumPy, HuggingFaceHub tokenizer y red, Entorno Python de23paquetes fijados, faster-whisper1.2.1 y CTranslate2

### Community 32 - "Licencias y fuentes"
Cohesion: 0.67
Nodes (3): Verified corresponding libsoxr source rebuild, Salamander Grand Piano by Alexander Holm, Third-party credits and licenses

## Knowledge Gaps
- **65 isolated node(s):** `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart`, `Public Trial and Full evaluation editions`, `Standalone metronome interface` (+60 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 246 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Piloto3.9 rama puerto y datos propios` connect `Motor local de transcripción` to `Pruebas, letras y documentos`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `setupAdvanced()` (e.g. with `refresh()` and `setStatus()`) actually correct?**
  _`setupAdvanced()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../online-editorial.mjs`, `Approved light visual system 3.5`, `Import, practice and prepare a chart` to the rest of the system?**
  _65 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Pruebas, letras y documentos` be split into smaller, more focused modules?**
  _Cohesion score 0.06639839034205232 - nodes in this community are weakly interconnected._
- **Why does `Añadir páginas con acordes actuales y deshacer` connect `Pruebas, letras y documentos` to `Motor local de transcripción`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `Sesión y biblioteca personal` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Should `Análisis armónico ONNX` be split into smaller, more focused modules?**
  _Cohesion score 0.05222734254992319 - nodes in this community are weakly interconnected._

## Verification · lyrics pilot3.9

Current sources, AST and39semantic files are covered by source-hashes.json/manifest.json. Five final changed semantic sources were read fully;34unchanged sources were reused by content/prompt hash. Earlier pilot extraction also refreshed its seven original changed sources. Excluded: third-party vendor, fonts/assets, private audio, model/venv/dependency/build/cache files. Raw graph-health.json documents vendor boundary references, recursive loops and relation coalescing in an undirected graph; final exported endpoints all resolve. Data/CSS and anonymous test functions may yield no AST symbols. New document concepts were fully re-extracted; intentional export replaces prior semantic detail, historical releases remain in source. Token counts are unavailable, not zero-cost.

graphify-out/ is in the Git working tree; shared exports/audits only are intended for commit. Cache/temporary files remain ignored. No deployment or musical accuracy is certified by this graph.
