import { PianoSampler } from './piano-sampler.mjs';
import { vocalGuideState } from "./vocal-guide.mjs";
import {
  detectPitch,
  midiLabel,
  midiToHz,
  VocalRangeTracker,
  fittingTranspositions,
} from "./pitch.mjs";

const HISTORY_KEY = "schneider-vocal-history-v1";
export function setupVocal() {
  if (document.querySelector("#vocal-dialog")) return;
  const dialog = document.createElement("dialog");
  dialog.id = "vocal-dialog";
  dialog.className = "studio-dialog vocal-dialog";
  dialog.setAttribute("aria-labelledby", "vocal-title");
  dialog.innerHTML = `<button class="close" id="vocal-close" aria-label="Cerrar registro vocal">×</button>
    <h2 id="vocal-title">Encuentra tu registro vocal</h2>
    <p class="vocal-intro">Una voz, unos segundos por nota. Usa auriculares y canta sin forzar.</p>
    <section class="vocal-guide" aria-labelledby="vocal-guide-title"><ol class="vocal-steps" aria-label="Pasos de la medición"><li data-guide-step="0" aria-current="step">Tu grave</li><li data-guide-step="1">Tu agudo</li><li data-guide-step="2">Tu rango</li></ol><h3 id="vocal-guide-title">Empieza por una nota cómoda</h3><p id="vocal-guide-copy">Activa el micrófono. Baja poco a poco y sostén tu nota grave cómoda durante un segundo.</p><button id="vocal-guide-next" disabled>Continuar con los agudos</button><output id="vocal-answer" aria-live="polite"></output></section>
    <div class="vocal-controls"><button id="vocal-start" class="primary">Activar micrófono</button><button id="vocal-stop" disabled>Detener</button><button id="vocal-reset">Nuevo registro</button><details class="vocal-device-options"><summary>Elegir micrófono</summary><label>Micrófono <select id="vocal-device"><option value="">Predeterminado</option></select></label></details></div>
    <p id="vocal-status" role="status" aria-live="polite">El micrófono está apagado. Tu voz no se graba ni se envía a la nube.</p>
    <div class="vocal-meter"><div><span>Nota que estás cantando</span><strong id="vocal-note">—</strong><output id="vocal-hz">Sin señal</output></div><div><span>Afinación</span><strong id="vocal-cents">—</strong><meter id="vocal-tuning" min="-50" max="50" value="0" aria-label="Desviación en cents"></meter><output id="vocal-stability">Sostén una nota</output></div></div>
    <label class="vocal-input-level">Nivel de entrada<meter id="vocal-input-level" min="0" max="1" value="0" aria-label="Nivel del micrófono"></meter></label>
    <details class="vocal-file-option"><summary>Usar una grabación de voz</summary><p>Voz sola, sin música. Sube hasta 60 segundos cantando desde tu grave cómodo hasta tu agudo. El archivo se analiza aquí y no se sube a la nube.</p><input id="vocal-file" type="file" accept="audio/*" aria-label="Grabación de voz" /></details>
    <canvas id="vocal-trace" height="140" aria-label="Historial visual de las últimas notas detectadas" role="img"></canvas>
    <div class="vocal-range"><div><span>Tu grave</span><strong id="vocal-low">—</strong><button id="vocal-capture-low">Fijar grave actual</button></div><div><span>Extensión observada</span><strong id="vocal-span">—</strong><button id="vocal-save">Guardar resultado</button></div><div><span>Tu agudo</span><strong id="vocal-high">—</strong><button id="vocal-capture-high">Fijar agudo actual</button></div></div>
    <details class="vocal-measure-help"><summary>Cómo interpretar mi resultado</summary><p class="vocal-hint">Estas son tus notas observadas hoy, no una clasificación de voz. Repite con una sola voz, sin música de fondo y sin forzar los extremos. El ruido y otros instrumentos pueden alterar la medición.</p></details>
    <section class="vocal-piano" aria-labelledby="vocal-piano-heading"><h3 id="vocal-piano-heading">Piano de referencia</h3><label>Octava <select id="vocal-octave"><option value="2">2</option><option value="3" selected>3</option><option value="4">4</option><option value="5">5</option></select></label><div id="vocal-keyboard" class="vocal-keyboard"></div><p id="vocal-target">Toca una nota para escucharla. La captura se pausa mientras suena.</p><small>Piano acústico · Alexander Holm · <a href="./licenses.html">Créditos</a></small></section>
    <details><summary>Adaptar una melodía a tu registro</summary><p>Introduce las notas extremas de la melodía que conoces. Esto compara intervalos; no analiza una canción ni determina tu comodidad vocal.</p><div class="vocal-controls"><label>Grave de melodía <select id="vocal-song-low"></select></label><label>Agudo de melodía <select id="vocal-song-high"></select></label><button id="vocal-fit">Calcular transporte</button></div><p id="vocal-fit-result" role="status"></p></details>
    <details><summary>Mis registros guardados</summary><div id="vocal-history"></div><div class="vocal-controls"><button id="vocal-export">Descargar registros</button><button id="vocal-clear-history">Borrar historial</button></div></details>`;
  document.body.append(dialog);
  const $ = (id) => dialog.querySelector("#" + id),
    tracker = new VocalRangeTracker();
  let ctx = null,
    source = null,
    analyser = null,
    monitor = null,
    stream = null,
    frame = 0,
    sequence = 0,
    running = false,
    pending = false,
    current = null,
    lowOverride = null,
    highOverride = null,
    lastSample = 0,
    muteUntil = 0,
    lastAnnouncement = 0,
    guideStep = 0;
  const manual = document.createElement("details");
  manual.className = "vocal-manual";
  const manualTitle = document.createElement("summary");
  manualTitle.textContent = "Ajustar los extremos manualmente";
  manual.append(manualTitle);
  for (const id of ["vocal-capture-low", "vocal-capture-high"]) {
    manual.append($(id));
  }
  $("vocal-trace").after(manual);
  const guideActions = document.createElement("div");
  guideActions.className = "vocal-guide-actions";
  $("vocal-guide-next").before(guideActions);
  guideActions.append($("vocal-start"), $("vocal-guide-next"));
  const trace = [];
  let history = [];
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    if (Array.isArray(saved))
      history = saved
        .filter(
          (x) =>
            x &&
            Number.isInteger(x.low) &&
            Number.isInteger(x.high) &&
            x.low >= 0 &&
            x.high <= 127 &&
            x.low <= x.high &&
            typeof x.date === "string" &&
            x.date.length < 80,
        )
        .slice(0, 20);
  } catch {
    /* Invalid private history does not prevent a new measurement. */
  }
  const status = (message) => {
    $("vocal-status").textContent = message;
  };
  const range = () => ({
    low: lowOverride ?? tracker.low,
    high: highOverride ?? tracker.high,
  });
  function updateGuide() {
    const { low, high } = range();
    const state = vocalGuideState(guideStep, low, high);
    $("vocal-guide-title").textContent = state.title;
    $("vocal-guide-copy").textContent = state.copy;
    $("vocal-guide-next").textContent = state.action;
    $("vocal-guide-next").disabled = state.disabled;
    for (const li of dialog.querySelectorAll("[data-guide-step]")) {
      if (Number(li.dataset.guideStep) === guideStep)
        li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    }
    $("vocal-answer").textContent = state.answer;
    dialog.dataset.guide = String(guideStep);
  }
  $("vocal-guide-next").onclick = () => {
    if (guideStep === 2) {
      $("vocal-reset").click();
      return;
    }
    if (guideStep === 0) lowOverride = tracker.low;
    guideStep++;
    if (guideStep === 2)
      stop("Medición terminada. Puedes guardar tu rango o repetir la prueba.");
    updateGuide();
  };
  function showRange() {
    const { low, high } = range();
    $("vocal-low").textContent = midiLabel(low);
    $("vocal-high").textContent = midiLabel(high);
    $("vocal-span").textContent =
      low !== null && high !== null && high >= low
        ? `${Math.floor((high - low) / 12)} oct · ${(high - low) % 12} st`
        : "—";
    updateGuide();
  }
  function showHistory() {
    const root = $("vocal-history");
    root.replaceChildren();
    if (!history.length) {
      root.textContent = "Aún no hay registros guardados.";
      return;
    }
    for (const item of history) {
      const line = document.createElement("p");
      line.textContent = `${new Date(item.date).toLocaleString()} · ${midiLabel(item.low)} – ${midiLabel(item.high)} · ${item.high - item.low} semitonos`;
      root.append(line);
    }
  }
  function saveHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      return true;
    } catch {
      status(
        "No se pudo guardar en este navegador. Descarga tus registros para conservarlos.",
      );
      return false;
    }
  }
  function drawTrace() {
    const canvas = $("vocal-trace"),
      width = canvas.clientWidth,
      height = 140,
      ratio = Math.min(2, devicePixelRatio || 1);
    if (!width) return;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const g = canvas.getContext("2d");
    g.scale(ratio, ratio);
    g.fillStyle = "#15232d";
    g.fillRect(0, 0, width, height);
    const values = trace.filter(Number.isFinite),
      min = Math.min(48, ...values) - 2,
      max = Math.max(72, ...values) + 2;
    const y = (n) => height - 14 - ((n - min) / (max - min)) * (height - 28);
    g.font = "11px system-ui";
    for (let n = Math.ceil(min / 12) * 12; n <= max; n += 12) {
      g.fillStyle = "#a9bdd5";
      g.fillText(midiLabel(n), 5, y(n) - 3);
      g.strokeStyle = "#a9bdd522";
      g.beginPath();
      g.moveTo(30, y(n));
      g.lineTo(width, y(n));
      g.stroke();
    }
    g.strokeStyle = "#9dc5e8";
    g.lineWidth = 2;
    g.beginPath();
    let connected = false;
    trace.forEach((n, i) => {
      if (n === null) {
        connected = false;
        return;
      }
      const x = 35 + (i / 119) * (width - 40);
      if (connected) g.lineTo(x, y(n));
      else g.moveTo(x, y(n));
      connected = true;
    });
    g.stroke();
  }
  async function refreshDevices() {
    try {
      const devices = await navigator.mediaDevices?.enumerateDevices();
      if (!devices) return;
      const selected = $("vocal-device").value;
      $("vocal-device").replaceChildren(new Option("Predeterminado", ""));
      devices
        .filter((x) => x.kind === "audioinput")
        .forEach((d, i) =>
          $("vocal-device").add(
            new Option(d.label || `Micrófono ${i + 1}`, d.deviceId),
          ),
        );
      if ([...$("vocal-device").options].some((x) => x.value === selected))
        $("vocal-device").value = selected;
    } catch {
      /* Device labels may be hidden until permission is granted. */
    }
  }
  function stop(message) {
    sequence++;
    running = false;
    pending = false;
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    try {
      source?.disconnect();
      analyser?.disconnect();
      monitor?.disconnect();
    } catch {
      /* Already detached. */
    }
    source = analyser = monitor = null;
    const previous = ctx;
    ctx = null;
    if (previous && previous.state !== "closed")
      previous.close().catch(() => {});
    tracker.update(null, performance.now());
    current = null;
    $("vocal-start").disabled = false;
    $("vocal-stop").disabled = true;
    $("vocal-device").disabled = false;
    $("vocal-stability").textContent = "Micrófono apagado";
    $("vocal-input-level").value=0;
    if (message) status(message);
  }
  async function start() {
    if (running || pending) return;
    if (!isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      status(
        "El micrófono requiere HTTPS y un navegador compatible. Abre la versión publicada en Safari o Chrome.",
      );
      return;
    }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) {
      status("Este navegador no ofrece análisis de audio.");
      return;
    }
    const token = ++sequence;
    pending = true;
    $("vocal-start").disabled = true;
    $("vocal-stop").disabled = false;
    $("vocal-device").disabled = true;
    status("Autoriza el micrófono para comenzar. Puedes cancelar con Detener.");
    try {
      ctx = new Context();
      await ctx.resume();
      const device = $("vocal-device").value;
      const requested = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          ...(device ? { deviceId: { exact: device } } : {}),
        },
        video: false,
      });
      if (token !== sequence || !dialog.open) {
        requested.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = requested;
      source = ctx.createMediaStreamSource(stream);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      source.connect(analyser);
      // A silent destination branch keeps the analysis graph pulled without mic feedback.
      monitor=ctx.createGain();monitor.gain.value=0;analyser.connect(monitor);monitor.connect(ctx.destination);
      stream
        .getAudioTracks()
        .forEach((track) =>
          track.addEventListener(
            "ended",
            () =>
              stop(
                "El micrófono se desconectó. Selecciona otro y vuelve a activarlo.",
              ),
            { once: true },
          ),
        );
      pending = false;
      running = true;
      refreshDevices();
      status(
        "Escuchando en este dispositivo. Canta una nota, sostén y explora tu registro sin forzar.",
      );
      const samples = new Float32Array(analyser.fftSize);
      function tick(now) {
        if (!running) return;
        if (now - lastSample >= 60) {
          lastSample = now;
          analyser.getFloatTimeDomainData(samples);
          const rms=Math.sqrt(samples.reduce((sum,value)=>sum+value*value,0)/samples.length);
          $("vocal-input-level").value=Math.min(1,rms*5);
          current =
            now < muteUntil ? null : detectPitch(samples, ctx.sampleRate);
          const stable = tracker.update(current, now);
          $("vocal-note").textContent = current?.note || "—";
          for(const key of $("vocal-keyboard").children)key.classList.toggle('detected',Number(key.dataset.midi)===Math.round(current?.midi??-1));
          $("vocal-hz").textContent = current
            ? `${current.hz.toFixed(1)} Hz`
            : "Sin nota clara";
          $("vocal-cents").textContent = current
            ? `${current.cents > 0 ? "+" : ""}${current.cents} ¢`
            : "—";
          $("vocal-tuning").value = current?.cents || 0;
          $("vocal-stability").textContent = stable
            ? "Nota sostenida · registrada"
            : current
              ? "Mantén la nota…"
              : "Silencio o señal no estable";
          trace.push(current ? current.midi + current.cents / 100 : null);
          if (trace.length > 120) trace.shift();
          drawTrace();
          showRange();
          if (stable && now - lastAnnouncement > 2500) {
            lastAnnouncement = now;
            $("vocal-note").setAttribute("aria-label", `Nota ${current.note}`);
          }
        }
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    } catch (error) {
      if (token !== sequence) return;
      stop();
      const messages = {
        NotAllowedError:
          "Permiso de micrófono denegado. Habilítalo en los ajustes del sitio y vuelve a intentarlo.",
        NotFoundError: "No se encontró un micrófono.",
        NotReadableError:
          "El micrófono está ocupado o no puede abrirse. Cierra otras aplicaciones de audio.",
        OverconstrainedError:
          "Ese micrófono ya no está disponible. Selecciona Predeterminado.",
      };
      status(
        messages[error.name] ||
          "No se pudo iniciar el micrófono. Revisa el dispositivo y vuelve a intentarlo.",
      );
    }
  }
  async function analyzeFile(file) {
    if(!file)return;
    stop();
    if(!file.size || file.size>20*1024*1024){status("Usa una grabación de voz de hasta 20 MB y 60 segundos.");return;}
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context){status("Este navegador no permite decodificar el audio.");return;}
    const token=++sequence,decoder=new Context();
    pending=true;$("vocal-start").disabled=true;$("vocal-stop").disabled=false;
    try{
      status("Preparando la grabación de voz…");
      const buffer=await decoder.decodeAudioData(await file.arrayBuffer());
      if(token!==sequence)return;
      if(buffer.duration>60 || buffer.duration<1)throw Error("La grabación debe durar entre 1 y 60 segundos.");
      tracker.reset();lowOverride=highOverride=null;guideStep=0;trace.length=0;
      const windowSize=4096,hop=Math.round(buffer.sampleRate*.08),channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
      const samples=new Float32Array(windowSize);
      for(let at=0,frameIndex=0;at+windowSize<=buffer.length;at+=hop,frameIndex++){
        if(token!==sequence)return;
        for(let i=0;i<windowSize;i++){let value=0;for(const channel of channels)value+=channel[at+i];samples[i]=value/channels.length;}
        const pitch=detectPitch(samples,buffer.sampleRate);
        tracker.update(pitch,at/buffer.sampleRate*1000);
        trace.push(pitch?pitch.midi:null);if(trace.length>120)trace.shift();
        if(frameIndex%20===0){status(`Analizando tu voz… ${Math.round(at/buffer.length*100)}%`);await new Promise(resolve=>setTimeout(resolve,0));}
      }
      if(tracker.low===null||tracker.high===null){status("No se encontraron notas sostenidas. Graba una sola voz, sin acompañamiento, y sostén cada nota al menos un segundo.");return;}
      guideStep=tracker.high>tracker.low?2:0;showRange();drawTrace();
      status(guideStep===2?"Grabación analizada. Este es tu rango observado; puedes guardarlo o repetir la prueba.":"Solo se encontró una nota estable. Repite cantando notas graves y agudas cómodas.");
      return {low:tracker.low,high:tracker.high};
    }catch(error){if(token===sequence)status(error.message||"No se pudo leer la grabación.");}
    finally{
      if(decoder.state!=="closed")await decoder.close().catch(()=>{});
      if(token===sequence){pending=false;$("vocal-start").disabled=false;$("vocal-stop").disabled=true;}
    }
  }
  $("vocal-file").onchange=e=>{const file=e.target.files[0];e.target.value="";analyzeFile(file);};
  $("vocal-start").onclick = start;
  $("vocal-stop").onclick = () =>
    stop("Micrófono detenido. Tu registro sigue disponible.");
  $("vocal-close").onclick = () => dialog.close();
  dialog.addEventListener("close", () => stop("Micrófono apagado."));
  $("vocal-reset").onclick = () => {
    tracker.reset();
    guideStep = 0;
    lowOverride = highOverride = null;
    trace.length = 0;
    showRange();
    drawTrace();
    $("vocal-fit-result").textContent = "";
    status("Registro reiniciado. Explora tu rango cómodo sin forzar.");
  };
  for (const side of ["low", "high"])
    $("vocal-capture-" + side).onclick = () => {
      if (tracker.stable === null) {
        status("Primero canta y sostén una nota estable.");
        return;
      }
      if (side === "low") lowOverride = tracker.stable;
      else highOverride = tracker.stable;
      showRange();
      status(
        `Nota ${side === "low" ? "grave" : "aguda"} fijada: ${midiLabel(tracker.stable)}.`,
      );
    };
  $("vocal-save").onclick = () => {
    const { low, high } = range();
    if (low === null || high === null || low > high) {
      status("Registra primero los extremos grave y agudo en orden válido.");
      return;
    }
    history.unshift({ low, high, date: new Date().toISOString() });
    history = history.slice(0, 20);
    if (saveHistory())
      status("Resultado guardado en este navegador. No incluye audio.");
    showHistory();
  };
  $("vocal-clear-history").onclick = () => {
    if (!confirm("¿Borrar los registros vocales guardados en este navegador?"))
      return;
    history = [];
    saveHistory();
    showHistory();
  };
  $("vocal-export").onclick = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, records: history }, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "WorshipStudioLab-registro-vocal.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const piano = new PianoSampler();
  let referenceContext = null,
    oscillator = null;
  function stopReference() {
    try {
      oscillator?.stop();
    } catch {}
    oscillator = null;
    if (referenceContext && referenceContext.state !== "closed")
      referenceContext.close().catch(() => {});
    referenceContext = null;
  }
  async function reference(midi) {
    stopReference();
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    const ref = new Context();
    referenceContext = ref;
    try {
      await ref.resume();
      if (referenceContext !== ref) return;
      const osc = await piano.createVoice(ref, midi),
        gain = ref.createGain();
      if(referenceContext!==ref){osc.disconnect();return;}
      oscillator = osc;
      gain.gain.setValueAtTime(0, ref.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ref.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ref.currentTime + 0.7);
      osc.connect(gain).connect(ref.destination);
      muteUntil = performance.now() + 1100;
      tracker.update(null, performance.now());
      osc.start();
      osc.stop(ref.currentTime + 0.75);
      osc.onended = () => {
        if (referenceContext === ref) stopReference();
      };
      $("vocal-target").textContent =
        `Referencia ${midiLabel(midi)} · ${midiToHz(midi).toFixed(1)} Hz. Escucha y luego canta.`;
    } catch {
      if(referenceContext!==ref)return;
      stopReference();
      status("No se pudo cargar el piano acústico. Comprueba la conexión y vuelve a intentarlo.");
    }
  }
  function keyboard() {
    const root = $("vocal-keyboard");
    root.replaceChildren();
    const octave = Number($("vocal-octave").value);
    let whiteIndex=0;
    for (let i = 0; i <= 12; i++) {
      const midi = (octave + 1) * 12 + i,
        button = document.createElement("button");
      button.textContent = midiLabel(midi);
      button.className = [1, 3, 6, 8, 10].includes(i)
        ? "black-key"
        : "white-key";
      const black=[1,3,6,8,10].includes(i%12);
      button.style.left=(black?(whiteIndex-0.32)*12.5:whiteIndex*12.5)+'%';
      button.style.width=black?'8%':'12.5%';if(!black)whiteIndex++;
      button.dataset.midi=String(midi);
      button.setAttribute('aria-label',`Escuchar ${midiLabel(midi)} en piano acústico`);
      button.title = `Escuchar ${midiLabel(midi)}`;
      button.onclick = () => reference(midi);
      root.append(button);
    }
  }
  $("vocal-octave").onchange = keyboard;
  keyboard();
  for (let midi = 28; midi <= 96; midi++)
    for (const id of ["vocal-song-low", "vocal-song-high"])
      $(id).add(new Option(midiLabel(midi), midi));
  $("vocal-song-low").value = "60";
  $("vocal-song-high").value = "72";
  $("vocal-fit").onclick = () => {
    const { low, high } = range();
    if (low === null || high === null || low > high) {
      $("vocal-fit-result").textContent =
        "Primero registra tu extensión vocal.";
      return;
    }
    const songLow = Number($("vocal-song-low").value),
      songHigh = Number($("vocal-song-high").value);
    if (songLow > songHigh) {
      $("vocal-fit-result").textContent =
        "La nota grave debe estar debajo de la aguda.";
      return;
    }
    const shifts = fittingTranspositions(songLow, songHigh, low, high);
    $("vocal-fit-result").textContent = shifts.length
      ? `Transportes que caben en tu extensión: ${shifts.map((n) => (n > 0 ? "+" + n : String(n))).join(", ")} semitonos. Comprueba la comodidad al cantar.`
      : "La melodía no cabe en tu extensión con un transporte de ±12 semitonos. Revisa los extremos o adapta el arreglo.";
  };
  const clean = () => {
    stop();
    stopReference();
  };
  dialog.addEventListener("close", stopReference);
  window.addEventListener("pagehide", clean);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clean();
      status("Micrófono apagado al salir de la ventana.");
    }
  });
  window.addEventListener("resize", () => {
    if (dialog.open) requestAnimationFrame(drawTrace);
  });
  navigator.mediaDevices?.addEventListener?.("devicechange", refreshDevices);
  const openButton = document.querySelector("#openVocal");
  if (openButton) openButton.onclick = () => {
    dialog.show();
    refreshDevices();
    drawTrace();
  };
  showRange();
  showHistory();
  return {
    open() {
      if (!dialog.open) dialog.show();
      refreshDevices();
      drawTrace();
    },
    stop: clean,
    analyzeFile,
  };
}
