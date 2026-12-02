const out = document.querySelector("#results");
try {
  await new Promise((resolve) =>
    window.addEventListener("load", resolve, { once: true }),
  );
  await new Promise((resolve) => setTimeout(resolve, 500));
  const results = [];
  for (const f of document.querySelectorAll("iframe")) {
    const d = f.contentDocument,
      width = f.clientWidth,
      actual = d.documentElement.scrollWidth;
    results.push({
      viewport: width,
      scrollWidth: actual,
      pass: actual <= width,
      controls: d.querySelectorAll("button").length,
      externalEngineButtons: !!d.querySelector("#stems-open,#analyze-song"),
    });
  }
  out.textContent = JSON.stringify(results, null, 2);
} catch (error) {
  out.textContent = error.stack;
}
