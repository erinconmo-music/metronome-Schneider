import { icon } from "./studio-shell.mjs";
import {
  normalizeDocument,
  migrateDocument,
  documentText,
  documentXML,
  documentLyrics,
  documentChords,
  isBlankPage,
} from "./rich-document.mjs";
import { chordLabel, transposeChord } from "./chart-format.mjs";
import { validChord } from "./chart-document.mjs";
const node = (tag, text) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  return n;
};
// Only normalized text/format data is persisted; pasted HTML never enters the editor.
export class RichChart {
  constructor(root, chart, save, status, persist = null) {
    Object.assign(this, {
      root,
      chart,
      save,
      status,
      persist,
      id: null,
      stamp: null,
      range: null,
    });
    this.toolbar = node("div");
    this.toolbar.className = "rich-tools";
    this.toolbar.setAttribute("aria-label", "Formato del documento");
    this.pages = node("div");
    this.pages.className = "rich-pages";
    root.replaceChildren(this.toolbar, this.pages);
    const button = (text, title, fn) => {
      const b = node("button", text);
      const commandIcons = {
        "↶": "undo",
        "↷": "redo",
        "⇤": "alignLeft",
        "↔": "alignCenter",
        "⇥": "alignRight",
        "☰": "alignFull",
      };
      if (commandIcons[text]) b.replaceChildren(icon(commandIcons[text]));
      b.type = "button";
      b.title = title;
      b.setAttribute("aria-label", title);
      b.onpointerdown = (e) => e.preventDefault();
      b.onclick = fn;
      this.toolbar.append(b);
      return b;
    };
    for (const [label, cmd, title] of [
      ["↶", "undo", "Deshacer"],
      ["↷", "redo", "Rehacer"],
      ["B", "bold", "Negrita"],
      ["U", "underline", "Subrayado"],
      ["I", "italic", "Cursiva"],
      ["⇤", "justifyLeft", "Alinear a la izquierda"],
      ["↔", "justifyCenter", "Centrar"],
      ["⇥", "justifyRight", "Alinear a la derecha"],
      ["☰", "justifyFull", "Justificar"],
    ])
      button(label, title, () => this.command(cmd));
    button("Acorde", "Añadir, editar o quitar un acorde sobre la sílaba seleccionada", () => {
      this.restore();
      if (!this.validRange()) return this.status("Selecciona la sílaba donde cambia el acorde o sitúa el cursor en el documento.");
      const anchor=getSelection().anchorNode;
      const wrap=(anchor?.nodeType===1?anchor:anchor?.parentElement)?.closest(".manual-chord");
      this.editChord(wrap && this.pages.contains(wrap) ? wrap : null);
    });
    button("Cortar", "Cortar selección", () => this.clipboard(true));
    button("Copiar", "Copiar selección", () => this.clipboard(false));
    button("Pegar", "Pegar texto sin formato", async () => {
      try {
        this.restore();
        this.insert(await navigator.clipboard.readText());
      } catch {
        this.status(
          "Usa Pegar del menú del dispositivo o ⌘/Ctrl+V dentro del documento.",
        );
      }
    });
    const sizeLabel = node("label", "Tamaño"),
      size = node("select");
    size.setAttribute("aria-label", "Tamaño de letra");
    for (const value of [8, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48]) {
      const option = node("option", `${value} pt`);
      option.value = value;
      size.append(option);
    }
    size.value = "14";
    size.onchange = () => {
      this.requestedFontSize = Number(size.value);
      this.command("fontSize", "7");
    };
    sizeLabel.append(size);
    this.toolbar.append(sizeLabel);
    for (const [label, command, value] of [
      ["Color de texto", "foreColor", "#202629"],
      ["Resaltado", "hiliteColor", "#fff2a8"],
    ]) {
      const wrapper = node("label", label),
        color = node("input");
      color.type = "color";
      color.value = value;
      color.setAttribute("aria-label", label);
      color.oninput = () => this.command(command, color.value);
      wrapper.append(color);
      this.toolbar.append(wrapper);
    }
    const chromatic = node("select"),
      chromaticLabel = node("label", "Paleta cromática");
    chromatic.setAttribute("aria-label", "Resaltado cromático");
    for (const [label, color] of [
      ["Sin resaltado", "transparent"],
      ["C · coral", "#ffd0c8"],
      ["C♯ · naranja", "#ffdab3"],
      ["D · ámbar", "#ffe8a3"],
      ["D♯ · amarillo", "#fff5a6"],
      ["E · lima", "#e4f5b3"],
      ["F · verde", "#c2ebcd"],
      ["F♯ · menta", "#b8eddf"],
      ["G · cian", "#bdebf1"],
      ["G♯ · azul", "#c8ddff"],
      ["A · violeta", "#dfd1ff"],
      ["A♯ · lavanda", "#edd1f4"],
      ["B · rosa", "#f7cfe2"],
    ]) {
      const option = node("option", label);
      option.value = color;
      chromatic.append(option);
    }
    chromatic.onchange = () => this.command("hiliteColor", chromatic.value);
    chromaticLabel.append(chromatic);
    this.toolbar.append(chromaticLabel);
    button("+ Página", "Añadir página al final", () => {
      if (this.pages.children.length >= 100) return;
      const p = this.makePage([]);
      this.pages.append(p);
      p.focus();
      this.commit();
    });
    const zoom = node("select");
    zoom.setAttribute("aria-label", "Zoom del documento");
    for (const v of [75, 100, 125, 150]) {
      const o = node("option", `${v}%`);
      o.value = v;
      zoom.append(o);
    }
    zoom.value = 100;
    zoom.onchange = () =>
      this.pages.style.setProperty(
        "--document-size",
        `${(14 * Number(zoom.value)) / 100}pt`,
      );
    this.toolbar.append(zoom);
    const editMenu = node("details");
    editMenu.className = "rich-menu";
    const editSummary = node("summary", "Editar"),
      editBody = node("div");
    for (const label of [
      "Deshacer",
      "Rehacer",
      "Cortar selección",
      "Copiar selección",
      "Pegar texto sin formato",
      "Quitar acorde de la selección",
      "Añadir página al final",
    ]) {
      const b = [...this.toolbar.querySelectorAll("button")].find(
        (b) => b.getAttribute("aria-label") === label,
      );
      if (b) {
        const action=b.onclick;
        b.onclick=(...args)=>{editMenu.open=false;return action?.(...args);};
        editBody.append(b);
      }
    }
    editMenu.append(editSummary, editBody);
    this.toolbar.prepend(editMenu);
    button("Limpiar páginas vacías", "Eliminar todas las páginas vacías", () => this.removeBlankPages());
    const host = root.closest("dialog") || root;
    host.addEventListener("wls-edit-chart-chord", (event) => {
      const index=event.detail?.index;
      if (!Number.isInteger(index) || index < 0) return;
      const wrap=this.pages.querySelectorAll(".manual-chord")[index];
      if(wrap)this.editChord(wrap);
    });
    document.addEventListener("selectionchange", () => this.remember());
  }
  editChord(wrap = null) {
    if (this.isReadonly) return this.status("Activa «Editar chart» para modificar los acordes.");
    const range = !wrap && this.validRange() ? getSelection().getRangeAt(0).cloneRange() : null;
    if (!wrap && !range) return;
    const blockOf=n=>(n.nodeType===1?n:n.parentElement)?.closest("p,div.rich-page,div,li");
    if (range && (blockOf(range.startContainer)!==blockOf(range.endContainer) || [...this.pages.querySelectorAll(".manual-chord")].some(n=>range.intersectsNode(n))))
      return this.status("Selecciona solo una sílaba sin otro acorde. Para cambiar uno existente, haz doble clic sobre él.");
    this.chordDialog?.remove();
    const dialog = node("dialog"),
      form = node("form"),
      heading = node("h3", wrap ? "Editar acorde" : "Añadir acorde"),
      label = node("label", "Cifrado americano"),
      input = node("input"),
      help = node(
        "p",
        "Por ejemplo C, F#m7 o G/B. Déjalo vacío para quitar el acorde.",
      ),
      error = node("p"),
      actions = node("div"),
      cancel = node("button", "Cancelar"),
      submit = node("button", "Guardar acorde");
    this.chordDialog = dialog;
    dialog.className = "chart-chord-dialog";
    dialog.setAttribute("aria-label", "Editar acorde del chart");
    input.value = wrap ? chordLabel(wrap.dataset.chord, {...this.chart(), notation:"american"}) : "";
    input.maxLength = 24;
    input.setAttribute("aria-label", "Cifrado americano del acorde");
    error.setAttribute("role", "alert");
    cancel.type = "button";
    submit.type = "submit";
    const trackId = this.id;
    let storing = false;
    const close = () => {
      if (dialog.open && dialog.close) dialog.close();
      dialog.remove();
      if(this.chordDialog===dialog)this.chordDialog = null;
      if (wrap?.isConnected && wrap.querySelector(".chord-token")) wrap.querySelector(".chord-token").focus();
    };
    cancel.onclick = () => {if(!storing)close();};
    dialog.oncancel = (e) => {
      e.preventDefault();
      if(!storing)close();
    };
    label.append(input);
    actions.append(cancel);
    if(wrap){const remove=node("button","Quitar acorde");remove.type="button";remove.onclick=()=>{input.value="";form.requestSubmit();};actions.append(remove);}
    actions.append(submit);
    form.append(heading, label, help, error, actions);
    dialog.append(form);
    form.onsubmit = async (event) => {
      event.preventDefault();
      if(storing)return;
      const value = input.value.trim();
      if (value && !validChord(value)) {
        error.textContent = "Usa un acorde válido, por ejemplo Cmaj7 o Dm7.";
        return;
      }
      if (
        this.id !== trackId ||
        (wrap ? !this.pages.contains(wrap) : !this.pages.contains(range.commonAncestorContainer)) ||
        this.isReadonly
      ) {
        close();
        return;
      }
      if (!wrap && value) {
        wrap=node("span");
        wrap.className="manual-chord";
        const syllable=node("strong");
        if(range.collapsed) syllable.textContent="\u00a0";
        else syllable.append(range.extractContents());
        wrap.append(syllable);
        range.insertNode(wrap);
        wrap.ondblclick=(e)=>{e.preventDefault();this.editChord(wrap);};
      }
      if (value && wrap) {
        // Store concert/source pitch so repeated transpositions never accumulate.
        wrap.dataset.chord = transposeChord(value, -(this.chart().shift || 0));
        this.decorateChord(wrap);
      } else if(wrap) {
        wrap.querySelector(".chord-token")?.remove();
        wrap.replaceWith(...wrap.childNodes);
      }
      this.commit();
      if(this.persist){
        storing=true;submit.disabled=true;cancel.disabled=true;
        error.textContent="Guardando cambios…";
        try {await this.persist();}
        catch {
          error.textContent="No se pudo guardar en este navegador. Reintenta o descarga un respaldo antes de cerrar.";
          storing=false;submit.disabled=false;cancel.disabled=false;return;
        }
      }
      close();
    };
    document.body.append(dialog);
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute("open", "");
    input.focus();
    input.select();
  }
  decorateChord(wrap) {
    const label=chordLabel(wrap.dataset.chord,this.chart());
    wrap.dataset.label=label;
    wrap.title="Pulsa el acorde para editarlo; el texto de debajo se escribe normalmente.";
    let token=wrap.querySelector(":scope > .chord-token");
    if(!token){
      token=node("span");token.className="chord-token";
      token.contentEditable="false";token.dataset.editorUi="chord";
      token.setAttribute("role","button");
      wrap.prepend(token);
    }
    token.textContent=label;
    token.tabIndex=this.isReadonly?-1:0;
    token.setAttribute("aria-label",`Editar acorde ${label}`);
    token.setAttribute("aria-disabled",String(!!this.isReadonly));
    token.title="Editar o quitar acorde. Conserva la transposición.";
    token.onpointerdown=e=>e.preventDefault();
    token.onclick=e=>{e.preventDefault();e.stopPropagation();this.editChord(wrap);};
    token.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();this.editChord(wrap);}};
  }
  lyricText(element) {
    const copy=element.cloneNode(true);
    copy.querySelectorAll("[data-editor-ui]").forEach(n=>n.remove());
    return copy.textContent;
  }
  updatePageActions(doc) {
    const pages=[...this.pages.children];
    const data=doc || pages.map(page=>this.readPage(page));
    pages.forEach((page,i)=>{
      let actions=page.querySelector(":scope > .rich-page-actions");
      if(!actions){
        actions=node("div");actions.className="rich-page-actions";
        actions.dataset.editorUi="page";actions.contentEditable="false";
        const label=node("span"),remove=node("button","Eliminar página vacía");
        remove.type="button";
        remove.onpointerdown=e=>e.preventDefault();
        remove.onclick=()=>this.removeBlankPage(page);
        actions.append(label,remove);page.append(actions);
      }
      actions.querySelector("span").textContent=`Página ${i+1} de ${pages.length}`;
      const remove=actions.querySelector("button");
      remove.disabled=!!this.isReadonly||pages.length===1||!isBlankPage(data[i]);
      remove.setAttribute("aria-label",`Eliminar página vacía ${i+1}`);
      remove.title=pages.length===1?"Se conserva una página para escribir":isBlankPage(data[i])?"Eliminar esta página; puedes deshacerlo":"Esta página contiene texto o acordes";
    });
  }
  removeBlankPage(page) {
    if(this.isReadonly||!this.pages.contains(page))return false;
    if(!isBlankPage(this.readPage(page)))return this.status("La página contiene texto o acordes. No se eliminó."),false;
    if(this.pages.children.length===1)return this.status("Se conserva una página vacía para seguir escribiendo."),false;
    const index=[...this.pages.children].indexOf(page);
    page.remove();this.range=null;this.commit();
    this.pages.children[Math.min(index,this.pages.children.length-1)]?.focus();
    this.persistPageChange("Página vacía eliminada. Puedes usar Deshacer.");
    return true;
  }
  removeBlankPages() {
    if(this.isReadonly)return;
    let removed=0;
    for(const page of [...this.pages.children]){
      if(this.pages.children.length>1 && isBlankPage(this.readPage(page))){page.remove();removed++;}
    }
    if(!removed)return this.status("No hay páginas vacías que eliminar. Se conserva al menos una página.");
    this.range=null;this.commit();
    this.persistPageChange(`${removed} ${removed===1?"página vacía eliminada":"páginas vacías eliminadas"}. Puedes usar Deshacer.`);
  }
  persistPageChange(message) {
    if(!this.persist)return this.status(message);
    const id=this.id;
    this.status("Guardando cambios…");
    this.persist().then(()=>{if(this.id===id)this.status(message);}).catch(()=>{
      if(this.id===id)this.status("No se pudo guardar. Reintenta o descarga un respaldo antes de cerrar.");
    });
  }
  pageOf(n) {
    return (n?.nodeType === 1 ? n : n?.parentElement)?.closest(".rich-page");
  }
  validRange() {
    const s = getSelection();
    return !!(
      s?.rangeCount &&
      this.pages.contains(s.anchorNode) &&
      this.pages.contains(s.focusNode) &&
      !(s.anchorNode.nodeType===1?s.anchorNode:s.anchorNode.parentElement)?.closest("[data-editor-ui]") &&
      !(s.focusNode.nodeType===1?s.focusNode:s.focusNode.parentElement)?.closest("[data-editor-ui]") &&
      this.pageOf(s.anchorNode) === this.pageOf(s.focusNode)
    );
  }
  remember() {
    if (this.validRange())
      this.range = getSelection().getRangeAt(0).cloneRange();
  }
  restore() {
    if (this.range && this.pages.contains(this.range.commonAncestorContainer)) {
      const s = getSelection();
      this.pageOf(this.range.startContainer)?.focus();
      s.removeAllRanges();
      s.addRange(this.range);
    }
  }
  command(cmd, value = null) {
    if (cmd === "undo" || cmd === "redo") {
      this.travel(cmd === "undo" ? -1 : 1);
      return;
    }
    this.restore();
    if (!this.validRange()) {
      this.status("Toca primero el documento o selecciona el texto.");
      return;
    }
    if (!document.execCommand(cmd, false, value))
      this.status(
        "Usa el menú de edición o el atajo del dispositivo para esta acción.",
      );
    this.applyFontSize();
    this.commit();
    this.remember();
  }
  async clipboard(cut) {
    this.restore();
    if (!this.validRange()) return;
    const text = this.lyricText(getSelection().getRangeAt(0).cloneContents());
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if (cut) this.command("delete");
    } catch {
      this.status("Usa Cortar/Copiar del menú del dispositivo o ⌘/Ctrl+X/C.");
    }
  }
  insert(text) {
    if (!this.validRange()) return;
    const n = String(text).slice(
      0,
      Math.max(
        0,
        95000 -
          this.lyricText(this.pages).length +
          getSelection().toString().length,
      ),
    );
    document.execCommand("insertText", false, n);
    this.commit();
    this.remember();
  }
  applyFontSize() {
    if (!this.requestedFontSize) return;
    for (const font of this.pages.querySelectorAll('font[size="7"]')) {
      font.style.fontSize = this.requestedFontSize + "pt";
      font.removeAttribute("size");
    }
  }
  readPage(page) {
    const blocks = [];
    const seen = new WeakSet();
    let current = { align: "left", runs: [] };
    const push = () => {
      blocks.push(current);
      current = { align: "left", runs: [] };
    };
    const visit = (n, style = {}) => {
      if (n.nodeType === 3) {
        if (n.textContent) {
          const { anchor, ...format } = style;
          current.runs.push({
            text: n.textContent,
            ...format,
            chord: anchor && !seen.has(anchor) ? anchor.dataset.chord : "",
          });
          if (anchor) seen.add(anchor);
        }
        return;
      }
      if (
        n.nodeType !== 1 ||
        (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "IMG"].includes(n.tagName) || n.hasAttribute("data-editor-ui"))
      )
        return;
      if (n.tagName === "BR") {
        push();
        return;
      }
      const block = ["P", "DIV", "H1", "H2", "H3", "H4", "LI"].includes(
        n.tagName,
      );
      if (block && current.runs.length) push();
      if (block)
        current.align = ["left", "right", "center", "justify"].includes(
          n.style.textAlign,
        )
          ? n.style.textAlign
          : "left";
      const cssColor = (value) => {
        if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
        const rgb = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(
          value || "",
        );
        return rgb
          ? "#" +
              rgb
                .slice(1)
                .map((n) =>
                  Math.max(0, Math.min(255, Number(n)))
                    .toString(16)
                    .padStart(2, "0"),
                )
                .join("")
          : undefined;
      };
      const rawSize = parseFloat(n.style.fontSize),
        size = Number.isFinite(rawSize)
          ? rawSize * (n.style.fontSize.endsWith("px") ? 0.75 : 1)
          : style.size;
      const next = {
        ...style,
        ...(size ? { size } : {}),
        ...(cssColor(n.style.color || n.getAttribute("color"))
          ? { color: cssColor(n.style.color || n.getAttribute("color")) }
          : {}),
        ...(n.style.backgroundColor
          ? { highlight: cssColor(n.style.backgroundColor) }
          : {}),
        ...(style.italic ||
        ["I", "EM"].includes(n.tagName) ||
        n.style.fontStyle === "italic"
          ? { italic: true }
          : {}),
        bold:
          style.bold ||
          ["B", "STRONG", "H1", "H2", "H3", "H4"].includes(n.tagName) ||
          Number(n.style.fontWeight) >= 700,
        underline:
          style.underline ||
          n.tagName === "U" ||
          n.style.textDecoration.includes("underline"),
      };
      if (validChord(n.dataset.chord)) {
        next.anchor = n;
        if (!this.lyricText(n)) {
          current.runs.push({
            text: "",
            chord: n.dataset.chord,
            bold: !!next.bold,
            underline: !!next.underline,
          });
          seen.add(n);
        }
      }
      for (const child of n.childNodes) visit(child, next);
      if (block) push();
    };
    for (const n of page.childNodes) visit(n);
    if (current.runs.length || !blocks.length) push();
    // Pack consecutive chord-only paragraphs horizontally without deleting repetitions.
    const packed=[];
    for(const p of blocks){
      const instrumental=p.runs.some(r=>r.chord)&&p.runs.every(r=>!r.text.trim());
      const last=packed.at(-1);
      if(instrumental && last?.runs.some(r=>r.chord)&&last.runs.every(r=>!r.text.trim())&&last.runs.length+p.runs.length<=8)last.runs.push(...p.runs);
      else packed.push(p);
    }
    return packed;
  }
  travel(delta) {
    if (!this.history) return;
    const next = this.historyIndex + delta;
    if (next < 0 || next >= this.history.length) return;
    this.historyIndex = next;
    this.chart().document = JSON.parse(this.history[next]);
    this.chart().text = documentText(this.chart().document);
    this.stamp = null;
    this.replaying = true;
    this.load(this.id);
    this.replaying = false;
    this.save();
  }
  commit() {
    const c = this.chart();
    if (!c) return;
    c.document = normalizeDocument(
      [...this.pages.children].map((p) => this.readPage(p)),
    );
    c.text = documentText(c.document);
    this.stamp = JSON.stringify([
      this.id,
      c.document,
      c.shift,
      c.key,
      c.notation,
    ]);
    const snapshot = JSON.stringify(c.document);
    if (this.history?.[this.historyIndex] !== snapshot) {
      this.history = (this.history || []).slice(
        0,
        (this.historyIndex ?? -1) + 1,
      );
      this.history.push(snapshot);
      if (this.history.length > 100) this.history.shift();
      this.historyIndex = this.history.length - 1;
    }
    this.updatePageActions(c.document);
    this.save();
  }
  makePage(paragraphs) {
    const page = node("div");
    page.className = "rich-page";
    page.contentEditable = String(!this.isReadonly);
    page.spellcheck = true;
    page.setAttribute("role", "textbox");
    page.setAttribute("aria-multiline", "true");
    page.setAttribute("aria-label", "Página editable del chart");
    for (const data of paragraphs) {
      const p = node("p");
      p.style.textAlign = data.align;
      if(data.runs.some(r=>r.chord) && data.runs.every(r=>!r.text.trim())) p.className="instrumental-row";
      for (const r of data.runs) {
        let part = node(r.bold ? "strong" : "span", r.text);
        if (r.size) part.style.fontSize = r.size + "pt";
        if (r.color) part.style.color = r.color;
        if (r.highlight) part.style.backgroundColor = r.highlight;
        if (r.italic) part.style.fontStyle = "italic";
        if (r.underline) {
          const u = node("u");
          u.append(part);
          part = u;
        }
        if (r.chord) {
          const wrap = node("span");
          wrap.className = "manual-chord";
          wrap.title =
            "Selecciona y usa Editar acorde; también puedes hacer doble clic.";
          wrap.ondblclick = (event) => {
            event.preventDefault();
            this.editChord(wrap);
          };
          wrap.dataset.chord = r.chord;
          wrap.append(part);
          this.decorateChord(wrap);
          part = wrap;
        }
        p.append(part);
      }
      if (!p.childNodes.length) p.append(node("br"));
      page.append(p);
    }
    if (!page.childNodes.length) page.append(node("p"));
    page.onbeforeinput = (e) => {
      if (e.data && this.lyricText(this.pages).length + e.data.length > 95000) {
        e.preventDefault();
        this.status("Máximo 95.000 caracteres por documento.");
      }
    };
    page.onkeydown = (e) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        ["z", "y"].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
        this.travel(e.key.toLowerCase() === "y" || e.shiftKey ? 1 : -1);
      }
    };
    page.oninput = () => {
      this.applyFontSize();
      this.commit();
    };
    page.onpaste = (e) => {
      e.preventDefault();
      this.insert(e.clipboardData.getData("text/plain"));
    };
    page.ondrop = (e) => {
      e.preventDefault();
      this.status("Pega texto sin formato o usa Importar letra.");
    };
    return page;
  }
  load(id) {
    const c = this.chart();
    if (!c) return;
    const doc = c.document
      ? normalizeDocument(c.document)
      : migrateDocument(c.text);
    const stamp = JSON.stringify([id, doc, c.shift, c.key, c.notation]);
    if (stamp === this.stamp) return;
    if (!this.replaying && (this.id !== id || !this.history)) {
      this.history = [JSON.stringify(doc)];
      this.historyIndex = 0;
    }
    this.chordDialog?.remove();
    this.chordDialog=null;
    this.id = id;
    this.stamp = stamp;
    this.range = null;
    this.pages.replaceChildren(
      ...(doc?.length ? doc : [[]]).map((p) => this.makePage(p)),
    );
    this.updatePageActions(doc);
    if (!c.document) {
      c.document = doc;
      this.save();
    }
  }
  readonly(on) {
    this.isReadonly = on;
    for (const p of this.pages.children) p.contentEditable = String(!on);
    this.toolbar.hidden = on;
    for(const wrap of this.pages.querySelectorAll(".manual-chord"))this.decorateChord(wrap);
    this.updatePageActions();
  }
  text() {
    this.commit();
    const c=this.chart(),mode=this.root.closest("[data-chart-mode]")?.dataset.chartMode;
    return mode==="lyrics"?documentLyrics(c.document):mode==="professional"?documentChords(c.document,c).reduce((rows,label,i)=>{if(i%6===0)rows.push([]);rows.at(-1).push(label);return rows;},[]).map(row=>row.join("    ")).join("\n"):documentText(c.document,c);
  }
  exportDocument(){
    const c=this.chart(),mode=this.root.closest("[data-chart-mode]")?.dataset.chartMode;
    if(mode==="lyrics")return [[...documentLyrics(c.document).split("\n").map(text=>({align:"left",runs:[{text}]}))]];
    if(mode==="professional"){
      const chords=(normalizeDocument(c.document)||[]).flat().flatMap(p=>p.runs.filter(r=>r.chord));
      const rows=[];for(let i=0;i<chords.length;i+=6)rows.push({align:"left",runs:chords.slice(i,i+6).map(r=>({text:"       ",chord:r.chord}))});
      return [rows];
    }
    return c.document;
  }
  docx() {
    this.commit();
    if (!window.fflate?.zipSync)
      throw Error(
        "No se pudo cargar la exportación Word. Puedes descargar TXT o PDF.",
      );
    const encoder = new TextEncoder(),
      files = {
        "[Content_Types].xml":
          '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
        "_rels/.rels":
          '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
        "word/document.xml": documentXML(this.exportDocument(), this.chart()),
      };
    return new Blob(
      [
        window.fflate.zipSync(
          Object.fromEntries(
            Object.entries(files).map(([k, v]) => [k, encoder.encode(v)]),
          ),
        ),
      ],
      {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      },
    );
  }
}
