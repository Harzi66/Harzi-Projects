const EXTENSION_ID = "nckefhocnenlagelcbfifbkhedaclmnf";
const CACHE_TTL = 3600;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/ghostfinder-version") {
      if (request.method !== "GET") return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET" } });
      const cache = caches.default;
      const cacheKey = new Request("https://harzi-projects-cache.invalid/ghostfinder-version");
      const cached = await cache.match(cacheKey);
      if (cached) return withCors(cached);
      try {
        const upstream = await fetch("https://raw.githubusercontent.com/Harzi66/CnC-TA-Ghostfinder-HE/main/CnC-TA-Ghostfinder-HE.user.js", {
          headers: { "User-Agent": "HarziProjects-VersionCheck/1.0" },
          signal: AbortSignal.timeout(8000)
        });
        if (!upstream.ok) throw new Error("Ghostfinder source returned " + upstream.status);
        const source = await upstream.text();
        const version = source.match(/^\\s*\/\/\\s*@version\\s+([0-9]+(?:\\.[0-9]+){1,3})\\s*$/m)?.[1];
        if (!version) throw new Error("No @version found in Ghostfinder userscript header");
        const response = Response.json({ version, source: "Ghostfinder userscript header", checkedAt: new Date().toISOString() }, {
          headers: { "Cache-Control": "public, max-age=" + CACHE_TTL }
        });
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
        return withCors(response);
      } catch (error) {
        return Response.json({ error: "Version currently unavailable", detail: String(error?.message || error) }, {
          status: 502, headers: { "Cache-Control": "no-store" }
        });
      }
    }
    if (url.pathname === "/api/firefox-addon-version") {
      if (request.method !== "GET") return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET" } });
      const cache = caches.default;
      const cacheKey = new Request("https://harzi-projects-cache.invalid/firefox-addon-version");
      const cached = await cache.match(cacheKey);
      if (cached) return withCors(cached);
      try {
        const upstream = await fetch("https://addons.mozilla.org/api/v5/addons/addon/harzi-s-c-c-ta-script-pack/", {
          headers: { "Accept": "application/json", "User-Agent": "HarziProjects-VersionCheck/1.0" },
          signal: AbortSignal.timeout(8000)
        });
        if (!upstream.ok) throw new Error("Mozilla Add-ons API returned " + upstream.status);
        const data = await upstream.json();
        const version = data?.current_version?.version;
        if (typeof version !== "string" || !/^\d+(?:\.\d+){1,3}$/.test(version)) {
          throw new Error("No public version found in Mozilla Add-ons response");
        }
        const response = Response.json({ version, source: "Mozilla Add-ons API", checkedAt: new Date().toISOString() }, {
          headers: { "Cache-Control": "public, max-age=" + CACHE_TTL }
        });
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
        return withCors(response);
      } catch (error) {
        return Response.json({ error: "Version currently unavailable", detail: String(error?.message || error) }, {
          status: 502, headers: { "Cache-Control": "no-store" }
        });
      }
    }
    if (url.pathname === "/api/chrome-extension-version") {
      if (request.method !== "GET") return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET" } });
      const cache = caches.default;
      const cacheKey = new Request("https://harzi-projects-cache.invalid/chrome-extension-version");
      const cached = await cache.match(cacheKey);
      if (cached) return withCors(cached);
      const params = new URLSearchParams({ response: "updatecheck", prodversion: "120.0.0.0", acceptformat: "crx3", x: "id=" + EXTENSION_ID + "&uc" });
      try {
        const upstream = await fetch("https://clients2.google.com/service/update2/crx?" + params.toString(), { headers: { "User-Agent": "HarziProjects-VersionCheck/1.0" }, signal: AbortSignal.timeout(8000) });
        if (!upstream.ok) throw new Error("Google update service returned " + upstream.status);
        const xml = await upstream.text();
        const appStart = xml.indexOf('<app appid="' + EXTENSION_ID + '"');
        const appEnd = appStart >= 0 ? xml.indexOf("</app>", appStart) : -1;
        const appXml = appEnd > appStart ? xml.slice(appStart, appEnd) : "";
        const update = appXml.match(/<updatecheck\b[^>]*>/i)?.[0] || "";
        const status = update.match(/\bstatus=["']([^"']+)["']/i)?.[1];
        const version = update.match(/\bversion=["']([0-9]+(?:\.[0-9]+){1,3})["']/i)?.[1];
        if (status !== "ok" || !version) throw new Error("No published version found in Google update response");
        const response = Response.json({ version, source: "Google Chrome Update Service", checkedAt: new Date().toISOString() }, { headers: { "Cache-Control": "public, max-age=" + CACHE_TTL } });
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
        return withCors(response);
      } catch (error) {
        return Response.json({ error: "Version currently unavailable", detail: String(error?.message || error) }, { status: 502, headers: { "Cache-Control": "no-store" } });
      }
    }
    return env.ASSETS.fetch(request);
  }
};

function withCors(response) {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
