(() => {
  "use strict";
  const RELEASE_API = "https://api.github.com/repos/Harzi66/Harzi-CnC-TA-Client/releases/latest";
  const indicators = [
    document.querySelector("#version-indicator-top"),
    document.querySelector("#version-indicator-bottom")
  ].filter(Boolean);
  const versionNodes = [
    document.querySelector("#current-client-version-top"),
    document.querySelector("#current-client-version-bottom")
  ].filter(Boolean);
  const downloadButtons = [
    document.querySelector("#download-client-button"),
    document.querySelector("#download-client-button-bottom")
  ].filter(Boolean);

  // Never show green before a successful GitHub response.
  indicators.forEach((item) => {
    item.classList.remove("is-current", "is-update-available");
    item.title = "GitHub-Version wird geprüft …";
  });

  async function verifyLatestRelease() {
    try {
      const response = await fetch(RELEASE_API, {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("GitHub API HTTP " + response.status);
      const release = await response.json();
      if (!release || release.draft || release.prerelease || !release.tag_name) {
        throw new Error("Kein gültiges stabiles Release gefunden");
      }

      const version = String(release.tag_name).replace(/^v/i, "");
      const asset = (release.assets || []).find((item) =>
        /^Harzi-CnC-TA-Client-Setup-.*-x64\.exe$/i.test(item.name) &&
        item.state === "uploaded" &&
        item.browser_download_url
      );
      if (!asset) throw new Error("Windows-x64-Installationspaket fehlt im Release");

      downloadButtons.forEach((button) => {
        button.href = asset.browser_download_url;
      });

      const isCurrent = versionNodes.length > 0 &&
        versionNodes.every((node) => node.dataset.currentVersion === version);
      indicators.forEach((item) => {
        item.classList.toggle("is-current", isCurrent);
        item.classList.toggle("is-update-available", !isCurrent);
        item.title = isCurrent
          ? "GitHub-Version bestätigt: v" + version
          : "GitHub meldet Version v" + version + " – Website-Version prüfen";
      });
      console.info("[Harzi Projects] GitHub-Version geprüft:", version,
        isCurrent ? "(aktuell)" : "(Versionsabweichung)");
    } catch (error) {
      indicators.forEach((item) => {
        item.classList.remove("is-current", "is-update-available");
        item.title = "GitHub-Version konnte nicht geprüft werden";
      });
      console.warn("[Harzi Projects] Versionsprüfung fehlgeschlagen:", error);
    }
  }

  verifyLatestRelease();
})();