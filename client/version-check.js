(() => {
  "use strict";

  const RELEASE_API = "https://api.github.com/repos/Harzi66/Harzi-CnC-TA-Client/releases/latest";

  function checkClientRelease() {
    const top = document.getElementById("version-indicator-top");
    const bottom = document.getElementById("version-indicator-bottom");
    const indicators = [top, bottom].filter(Boolean);
    const versionNodes = [
      document.getElementById("current-client-version-top"),
      document.getElementById("current-client-version-bottom")
    ].filter(Boolean);
    const downloadButtons = [
      document.getElementById("download-client-button"),
      document.getElementById("download-client-button-bottom")
    ].filter(Boolean);

    indicators.forEach((element) => {
      element.classList.remove("is-current", "is-update-available", "is-unverified");
      element.classList.add("is-checking");
      element.title = "GitHub-Version wird geprüft …";
    });

    fetch(RELEASE_API, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store"
    })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub API HTTP " + response.status);
        return response.json();
      })
      .then((release) => {
        if (!release || release.draft || release.prerelease || !release.tag_name) {
          throw new Error("Kein gültiges stabiles Release gefunden");
        }

        const version = String(release.tag_name).replace(/^v/i, "");
        const asset = (release.assets || []).find((item) =>
          /^Harzi-CnC-TA-Client-Setup-[0-9.]+-x64\.exe$/i.test(item.name) &&
          item.state === "uploaded" &&
          item.browser_download_url
        );
        if (!asset) throw new Error("Windows-x64-Installationspaket fehlt im Release");

        downloadButtons.forEach((button) => {
          button.href = asset.browser_download_url;
        });

        const isCurrent = versionNodes.length === 2 &&
          versionNodes.every((node) => String(node.getAttribute("data-current-version")) === version);

        indicators.forEach((element) => {
          element.classList.remove("is-checking", "is-unverified");
          element.classList.toggle("is-current", isCurrent);
          element.classList.toggle("is-update-available", !isCurrent);
          element.title = isCurrent
            ? "GitHub-Version bestätigt: v" + version
            : "GitHub meldet Version v" + version + " – Website-Version prüfen";
        });

        console.info("[Harzi Projects] GitHub-Version geprüft:", version,
          isCurrent ? "(aktuell)" : "(Versionsabweichung)");
      })
      .catch((error) => {
        indicators.forEach((element) => {
          element.classList.remove("is-checking", "is-current", "is-update-available");
          element.classList.add("is-unverified");
          element.title = "GitHub-Version konnte nicht geprüft werden";
        });
        console.warn("[Harzi Projects] Versionsprüfung fehlgeschlagen:", error);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", checkClientRelease, { once: true });
  } else {
    checkClientRelease();
  }
})();