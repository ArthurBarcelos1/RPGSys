if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("Não foi possível registrar o service worker:", error);
    });
  });
}

window.addEventListener("load", () => {
  const buildVersion = document.getElementById("build-version");
  if (!buildVersion) return;

  fetch("./sw.js", { cache: "no-store" })
    .then((response) => response.ok ? response.text() : "")
    .then((source) => {
      const match = source.match(/const\s+CACHE_NAME\s*=\s*["']rpgsys-shell-(v[^"']+)["']/);
      if (match) {
        buildVersion.textContent = match[1];
      }
    })
    .catch(() => {});
});
