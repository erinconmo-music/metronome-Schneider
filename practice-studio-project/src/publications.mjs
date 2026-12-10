import { FORMAT_NAMES } from "./library-model.mjs";
const node = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const external = (label, url) => {
  const a = node("a", label, "site-button");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
};
export function renderPublication(
  root,
  song,
  { addToList, resolveAsset } = {},
) {
  const assetLink = (label, url, path) => {
    const a = external(label, url);
    if (path && resolveAsset)
      a.onclick = async (e) => {
        e.preventDefault();
        const tab = window.open("about:blank", "_blank");
        if (tab) tab.opener = null;
        try {
          const fresh = await resolveAsset(path);
          if (tab) tab.location.replace(fresh);
          else location.assign(fresh);
        } catch {
          tab?.close();
          a.textContent =
            "El archivo ya no está disponible. Recarga la biblioteca.";
        }
      };
    return a;
  };
  root.replaceChildren();
  root.dataset.publication = song.id;
  const back = node("a", "Biblioteca", "chart-back");
  back.href = "#library";
  const header = node("section", undefined, "publication-heading"),
    info = node("div");
  if (song.coverImage) {
    const img = node("img");
    img.src = song.coverImage;
    img.alt = "";
    img.className = "publication-cover";
    header.append(img);
  }
  info.append(
    node("h1", song.title),
    node("p", song.artist, "publication-artist"),
  );
  const facts = node("div", undefined, "chart-song-facts");
  for (const fact of [
    song.key && `Tonalidad ${song.key}`,
    song.bpm && `${song.bpm} BPM`,
    song.meter && `Compás ${song.meter}`,
    song.instrumentation,
    FORMAT_NAMES[song.format],
  ])
    if (fact) facts.append(node("span", fact));
  info.append(facts);
  header.append(info);
  const actions = node("div", undefined, "publication-actions");
  const list = node("button", "Añadir a mi lista");
  list.onclick = () => addToList?.(song.id);
  actions.append(list);
  const url = new URL(location.href);
  url.hash = `publication/${song.id}`;
  actions.append(
    external(
      "Compartir por WhatsApp",
      `https://wa.me/?${new URLSearchParams({ text: `${song.title} · ${song.artist}\n${url.href}` })}`,
    ),
  );
  root.append(back, header, actions);
  const layout = node("div", undefined, "publication-layout"),
    content = node("section", undefined, "publication-content"),
    aside = node("aside", undefined, "publication-access");
  if (song.description)
    content.append(
      node("h2", "Sobre este material"),
      node("p", song.description),
    );
  if (song.previewText) {
    const paper = node("article", undefined, "publication-paper");
    paper.append(
      node(
        "h2",
        song.access === "paid" ? "Muestra del chart" : "Chart Profesional",
      ),
      node("pre", song.previewText),
    );
    content.append(paper);
  }
  if (song.previewURL)
    content.append(
      assetLink("Abrir archivo de muestra", song.previewURL, song.previewPath),
    );
  aside.append(
    node(
      "h2",
      song.access === "paid" ? "Consigue este material" : "Material gratuito",
    ),
  );
  if (song.access === "paid") {
    if (song.price !== null)
      aside.append(
        node(
          "p",
          new Intl.NumberFormat("es", {
            style: "currency",
            currency: "USD",
          }).format(song.price),
          "publication-price",
        ),
      );
    if (song.gumroadURL) {
      const buy = external("Comprar en Gumroad", song.gumroadURL);
      buy.classList.add("primary");
      buy.dataset.buy = "";
      aside.append(buy);
    } else
      aside.append(
        node("p", "El enlace de compra todavía no está disponible."),
      );
    aside.append(
      node(
        "p",
        "El pago, recibo y entrega se realizan en Gumroad. La compra todavía no se sincroniza con una cuenta WLS.",
        "small-note",
      ),
    );
  } else if (song.url) {
    const a = assetLink(
      `Abrir ${song.resourceExtension?.toUpperCase() || "documento"} original`,
      song.url,
      song.documentPath,
    );
    a.classList.add("primary");
    aside.append(a);
  }
  if (song.resourceExtension === "pdf" || song.access === "paid")
    aside.append(
      node(
        "p",
        "La transposición del editor requiere una fuente editable. Un PDF conserva la tonalidad y el diseño de su edición.",
        "small-note",
      ),
    );
  if (song.youtube)
    aside.append(
      node("h3", "Versión de referencia"),
      external("Abrir en YouTube", song.youtube),
    );
  if (song.authors)
    content.append(node("h3", "Créditos"), node("p", song.authors));
  if (song.published)
    aside.append(node("p", `Publicado: ${song.published}`, "small-note"));
  layout.append(content, aside);
  root.append(layout);
}
