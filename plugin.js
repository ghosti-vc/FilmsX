const UA =
  "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
const BASE = "https://pelisxd.com";
const ID = "pelisxd";

function fail(code, detail, opts) {
  throw kino.error(code, detail, opts);
}

const t = (es, en) => (kino.lang === "en-US" ? en : es);

function unesc(s) {
  return String(s || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d));
}

function stripAccents(s) {
  return String(s || "")
    .replace(/[áàä]/g, "a")
    .replace(/[éèë]/g, "e")
    .replace(/[íìï]/g, "i")
    .replace(/[óòö]/g, "o")
    .replace(/[úùü]/g, "u");
}

const GENRES = {
  accion: "peliculas",
  comedia: "peliculas",
  drama: "peliculas",
  terror: "peliculas",
  suspenso: "peliculas",
  romance: "peliculas",
  fantasia: "peliculas",
  "ciencia ficcion": "peliculas",
  anime: "anime",
  "animacion e infantil": "infantil",
  documentales: "documentales",
  deporte: "deportes",
  deportes: "deportes",
};

function genreId(name) {
  return GENRES[stripAccents(name).toLowerCase().trim()];
}

async function get(url, extra) {
  const headers = Object.assign(
    { "User-Agent": UA, "Accept-Language": "es-MX,es;q=0.9,en;q=0.8" },
    extra || {}
  );
  const r = await kino.fetch(url, { headers });
  if (r.status === 404) fail("not_found", url);
  if (r.status === 403 || r.status === 429) fail("rate_limited", String(r.status));
  if (r.status >= 400) fail("unavailable", String(r.status));
  return r;
}

function cardList(html) {
  const out = [];
  const re =
    /<a[^>]*class="[^"]*\bMovieCard\w*\b[^"]*"[^>]*href="(?:https:\/\/pelisxd\.com)?\/pelicula\/([^"]+)"[^>]*>([\s\S]{0,1600}?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const chunk = m[2];
    const img = /src="([^"]+)"/.exec(chunk);
    const title = /<h[23][^>]*>([^<]+)<\/h[23]>/.exec(chunk);
    const year = /__year">(\d{4})</.exec(chunk);
    const rate = /⭐\s*(?:<!-- -->)?([\d.]+)/.exec(chunk);
    if (!title) continue;
    const item = {
      id: m[1],
      ref: m[1],
      title: unesc(title[1]).trim(),
      kind: "movie",
      url: BASE + "/pelicula/" + m[1],
    };
    if (img) item.poster = img[1];
    if (year) item.year = +year[1];
    if (rate) item.rating = +rate[1];
    out.push(item);
  }
  return out;
}

function pretty(slug) {
  const p = String(slug || "").replace(/-/g, " ").trim();
  return p.charAt(0).toUpperCase() + p.slice(1);
}

function linkList(html) {
  const out = [];
  const seen = {};
  const re =
    /<a[^>]*href="(?:https:\/\/pelisxd\.com)?\/pelicula\/([^"]+)"[^>]*>([\s\S]{0,1600}?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const slug = m[1];
    if (seen[slug]) continue;
    seen[slug] = 1;
    const chunk = m[2];
    const h3 = /<h3[^>]*>([^<]+)<\/h3>/.exec(chunk);
    const alt = /(?:alt|title)="([^"]{2,120})"/.exec(chunk);
    let title = h3 ? unesc(h3[1]) : alt ? unesc(alt[1]) : pretty(slug);
    title = title
      .replace(/^Ver\s+/i, "")
      .replace(/\s*\(\d{4}\)\s*$/, "")
      .trim();
    if (!title) title = pretty(slug);
    const img = /src="([^"]+)"/.exec(chunk);
    const year = /\b(19|20)\d{2}\b/.exec(chunk);
    const item = {
      id: slug,
      ref: slug,
      title: title,
      kind: "movie",
      url: BASE + "/pelicula/" + slug,
    };
    if (img) item.poster = img[1];
    if (year) item.year = +year[0];
    out.push(item);
  }
  return out;
}

// ---- Caché y resoluciones en curso -------------------------------------------------------------

const CACHE = new Map();
const PAGE = new Map();
const FLIGHT = new Map();
const CACHE_MS = 20 * 60 * 1000;
const PAGE_MS = 10 * 60 * 1000;
const CACHE_MAX = 40;

function prune(map, max) {
  if (map.size <= max) return;
  const first = map.keys().next();
  if (!first.done) map.delete(first.value);
}

async function page(slug) {
  const hit = PAGE.get(slug);
  if (hit && Date.now() < hit.until) return hit.html;
  const r = await get(BASE + "/pelicula/" + slug);
  const html = await r.text();
  PAGE.set(slug, { until: Date.now() + PAGE_MS, html });
  prune(PAGE, CACHE_MAX);
  return html;
}

// Deja la película resuelta mientras la persona lee la ficha. Si el play llega antes de que
// termine, se cuelga de esta misma promesa: un solo PoW, no dos compitiendo.
function warm(slug) {
  const hit = CACHE.get(slug);
  if (hit && Date.now() < hit.until) return;
  resolveFast(slug)
    .then(() => kino.log("warm: listo"))
    .catch((e) => kino.log("warm: falló " + String((e && e.code) || e)));
}

export async function home() {
  const rows = [
    { title: t("Estrenos", "New releases"), path: "/estrenos", genre: "peliculas" },
    { title: t("Tendencias", "Trending"), path: "/", genre: "peliculas" },
    { title: t("Acción", "Action"), path: "/genero/accion", genre: "peliculas" },
    { title: t("Comedia", "Comedy"), path: "/genero/comedia", genre: "peliculas" },
    { title: t("Drama", "Drama"), path: "/genero/drama", genre: "peliculas" },
    { title: t("Terror", "Horror"), path: "/genero/terror", genre: "peliculas" },
    { title: t("Anime", "Anime"), path: "/genero/anime", genre: "anime" },
    {
      title: t("Solo adultos", "Adults only"),
      path: "/genero/eroticas",
      genre: "peliculas",
      adult: true,
    },
  ];
  const results = await Promise.all(
    rows.map(async (row, idx) => {
      try {
        const r = await get(BASE + row.path);
        const items = cardList(await r.text()).slice(0, 30);
        if (row.adult) for (const it of items) it.adult = true;
        return items.length ? { id: "r" + idx, title: row.title, genre: row.genre, items } : null;
      } catch (e) {
        return null;
      }
    })
  );
  return results.filter(Boolean);
}

export async function search(q) {
  let term = "";
  if (typeof q === "string") term = q;
  else if (q && typeof q.q === "string" && q.q) term = q.q;
  else if (q && typeof q.query === "string" && q.query) term = q.query;
  else if (q && typeof q.text === "string" && q.text) term = q.text;
  else if (q && typeof q.term === "string" && q.term) term = q.term;
  else if (q && typeof q.originalTitle === "string") term = q.originalTitle;
  term = term.trim();
  if (!term) return [];
  const r = await get(BASE + "/buscar?q=" + encodeURIComponent(term));
  const html = await r.text();
  const seen = {};
  const out = [];
  for (const it of cardList(html).concat(linkList(html))) {
    if (seen[it.id]) continue;
    seen[it.id] = 1;
    out.push(it);
  }
  kino.log("búsqueda '" + term.slice(0, 40) + "': " + out.length + " resultados (bytes=" + html.length + ")");
  return out.slice(0, 100);
}

export async function details(id) {
  const slug = String(id).split(":")[1] || String(id);
  const html = await page(slug);
  const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  if (!ld) fail("not_found", slug);
  let data;
  try {
    const parsed = JSON.parse(ld[1]);
    const graph = parsed["@graph"] || [parsed];
    data = graph.find((x) => x["@type"] === "Movie") || graph[0];
  } catch (e) {
    fail("not_found", slug);
  }
  warm(slug);
  const item = {
    id: slug,
    ref: slug,
    title: unesc(data.name),
    kind: "movie",
    url: BASE + "/pelicula/" + slug,
  };
  if (data.image) item.poster = data.image;
  if (data.datePublished) item.year = +String(data.datePublished).slice(0, 4);
  if (data.aggregateRating && data.aggregateRating.ratingValue) {
    item.rating = +data.aggregateRating.ratingValue;
  }
  if (data.description) item.overview = unesc(data.description);
  const genres = (data.genre || []).map(genreId).filter(Boolean);
  if (genres.length) item.genres = genres;
  if (Array.isArray(data.actor) && data.actor.length) {
    item.cast = data.actor.slice(0, 12).map((p) => ({ name: unesc(p.name) }));
  }
  if (Array.isArray(data.director) && data.director.length) {
    item.director = unesc(data.director[0].name);
  }
  return item;
}

function rand(n) {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  for (let i = 0; i < n; i++) s += abc.charAt(Math.floor(Math.random() * abc.length));
  return s;
}

const BROWSER = {
  "User-Agent": UA,
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "es-MX,es;q=0.9,en;q=0.8",
  "sec-ch-ua": '"Chromium";v="120", "Not:A-Brand";v="99"',
  "sec-ch-ua-mobile": "?1",
  "sec-ch-ua-platform": '"Android"',
  "Upgrade-Insecure-Requests": "1",
};

async function resolveDood(url, allowBrowser) {
  const code = (/\/e\/([a-z0-9]+)/i.exec(url) || [])[1];
  if (!code) fail("not_found", url);
  const r1 = await kino.fetch(url, { headers: BROWSER });
  let html = await r1.text();
  if (r1.status >= 300 && r1.status < 400) {
    const h = r1.headers || {};
    const loc = typeof h.get === "function" ? h.get("location") : h.location;
    if (loc) {
      const next = /^https?:/.test(loc) ? loc : new URL(loc, url).href;
      const r2 = await kino.fetch(next, { headers: BROWSER });
      html = await r2.text();
    }
  }
  if (!/pass_md5\//.test(html)) {
    const r3 = await kino.fetch("https://playmogo.com/e/" + code, { headers: BROWSER });
    html = await r3.text();
  }
  if (!/pass_md5\//.test(html)) {
    if (!allowBrowser) fail("unavailable", "dood sin token");
    let cap = null;
    try {
      cap = await kino.browser.capture(url, {
        match: "pass_md5|\\.m3u8|\\.mp4",
        autoplay: true,
        timeoutMs: 12000,
      });
    } catch (e) {
      cap = null;
    }
    if (cap && cap.media && cap.media.length) {
      const m = cap.media[0];
      return { url: m.url, mime: m.mime || "video/mp4", headers: m.headers || {} };
    }
    const hit = cap && cap.requests ? cap.requests.find((r) => /pass_md5\//.test(r.url)) : null;
    if (hit) {
      const br2 = await kino.fetch(hit.url, { headers: hit.headers || BROWSER });
      const base2 = (await br2.text()).trim();
      const code2 = (/pass_md5\/[^/]+\/([a-z0-9]+)/i.exec(hit.url) || [])[2] || code;
      if (/^https?:\/\//.test(base2)) {
        return {
          url: base2 + rand(10) + "?token=" + code2 + "&expiry=" + Date.now(),
          mime: "video/mp4",
          headers: { Referer: "https://playmogo.com/", "User-Agent": UA },
        };
      }
    }
    fail("unavailable", "dood sin video");
  }
  const pm = /pass_md5\/([^"'/\s]+)\/([a-z0-9]+)/i.exec(html);
  if (!pm) fail("unavailable", "sin token");
  const ref = "https://playmogo.com/e/" + pm[2];
  const br = await kino.fetch("https://playmogo.com/pass_md5/" + pm[1] + "/" + pm[2], {
    headers: { "User-Agent": UA, Referer: ref },
  });
  if (br.status >= 400) fail("unavailable", String(br.status));
  const base = (await br.text()).trim();
  if (!/^https?:\/\//.test(base)) fail("unavailable", "base");
  return {
    url: base + rand(10) + "?token=" + pm[2] + "&expiry=" + Date.now(),
    mime: "video/mp4",
    headers: { Referer: "https://playmogo.com/", "User-Agent": UA },
  };
}

const BE = 512;
const LT = BE - 1;
const DR = 2;
const LR = 2654435761;
const HR = 2246822519;
const BUF = new Uint32Array(BE);
const OUT = new Uint32Array(8);

function rot(t, e) {
  return ((t << e) | (t >>> (32 - e))) >>> 0;
}

function mix(a0, a1, a2, a3) {
  a0 = (a0 + a1) >>> 0;
  a3 = rot(a3 ^ a0, 16);
  a2 = (a2 + a3) >>> 0;
  a1 = rot(a1 ^ a2, 12);
  a0 = (a0 + a1) >>> 0;
  a3 = rot(a3 ^ a0, 8);
  a2 = (a2 + a3) >>> 0;
  a1 = rot(a1 ^ a2, 7);
  return a1;
}

function digestState(str) {
  let a0 = 1779033703;
  let a1 = 3144134277;
  let a2 = 1013904242;
  let a3 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    a0 = (a0 + (str.charCodeAt(i) & 255)) >>> 0;
    a0 = rot(a0, 7);
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 16);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 12);
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 8);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 7);
  }
  return [a0, a1, a2, a3];
}

// Estado por argumentos: un array menos por intento, y en un millón de intentos eso pesa.
function digestFrom(s0, s1, s2, s3, str, words) {
  let a0 = s0;
  let a1 = s1;
  let a2 = s2;
  let a3 = s3;
  for (let i = 0; i < str.length; i++) {
    a0 = (a0 + (str.charCodeAt(i) & 255)) >>> 0;
    a0 = rot(a0, 7);
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 16);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 12);
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 8);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 7);
  }
  for (let i = 0; i < 8; i++) {
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 16);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 12);
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 8);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 7);
  }
  for (let i = 0; i < BE; i++) {
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 16);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 12);
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 8);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 7);
    BUF[i] = (a0 ^ a2) >>> 0;
  }
  for (let p = 0; p < DR; p++)
    for (let s = 0; s < BE; s++) {
      const idx = BUF[s] & LT;
      let c = (BUF[s] + BUF[idx]) >>> 0;
      c = rot(c, 13);
      c = (c ^ Math.imul(BUF[(s + 1) & LT], LR)) >>> 0;
      BUF[s] = c;
      a0 = (a0 ^ c) >>> 0;
      a0 = (a0 + a1) >>> 0;
      a3 = rot(a3 ^ a0, 16);
      a2 = (a2 + a3) >>> 0;
      a1 = rot(a1 ^ a2, 12);
      a0 = (a0 + a1) >>> 0;
      a3 = rot(a3 ^ a0, 8);
      a2 = (a2 + a3) >>> 0;
      a1 = rot(a1 ^ a2, 7);
    }
  const o = BE / 8;
  for (let i = 0; i < words; i++) {
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 16);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 12);
    a0 = (a0 + a1) >>> 0;
    a3 = rot(a3 ^ a0, 8);
    a2 = (a2 + a3) >>> 0;
    a1 = rot(a1 ^ a2, 7);
    let s = a0;
    const base = i * o;
    for (let c = 0; c < o; c++) {
      const d = BUF[base + c];
      s = (s + d) >>> 0;
      s = rot(s, 5);
      s = (s ^ Math.imul(d, HR)) >>> 0;
    }
    OUT[i] = (s ^ a2) >>> 0;
  }
  return OUT;
}

function zeroBits(t, n) {
  let e = 0;
  for (let i = 0; i < n; i++) {
    const v = t[i];
    if (v === 0) {
      e += 32;
      continue;
    }
    return e + Math.clz32(v);
  }
  return e;
}

async function solvePow(nonce, bits) {
  if (bits <= 0) return "0";
  const prefix = nonce + ":";
  const words = bits > 32 ? 8 : 1;
  const st = digestState(prefix);
  const t0 = Date.now();
  const limit = t0 + 15000;
  let i = 0;
  for (;;) {
    for (let c = 0; c < 1024; c++) {
      if (zeroBits(digestFrom(st[0], st[1], st[2], st[3], String(i), words), words) >= bits) {
        kino.log("pow bits=" + bits + " intentos=" + i + " ms=" + (Date.now() - t0));
        return String(i);
      }
      i++;
    }
    if (Date.now() > limit) {
      kino.log("pow: agotado bits=" + bits + " intentos=" + i);
      return null;
    }
  }
}

function findUrl(obj, suffix, depth) {
  if (!obj || depth > 6) return null;
  if (typeof obj === "string") return obj.indexOf(suffix) > -1 ? obj : null;
  if (Array.isArray(obj)) {
    for (const v of obj) {
      const r = findUrl(v, suffix, depth + 1);
      if (r) return r;
    }
    return null;
  }
  if (typeof obj === "object") {
    for (const k in obj) {
      const r = findUrl(obj[k], suffix, depth + 1);
      if (r) return r;
    }
  }
  return null;
}

function b64hex(s) {
  const b = atob(String(s).replace(/-/g, "+").replace(/_/g, "/"));
  let h = "";
  for (let i = 0; i < b.length; i++) {
    h += (b.charCodeAt(i) < 16 ? "0" : "") + b.charCodeAt(i).toString(16);
  }
  return h;
}

async function resolveByse(url) {
  const code = (/\/e\/([a-z0-9]+)/i.exec(url) || [])[1];
  if (!code) fail("not_found", url);
  const emb = await kino.fetch(url, { headers: { "User-Agent": UA } });
  if (emb.status >= 400) fail("unavailable", String(emb.status));
  const html = await emb.text();
  const m = /src="(https?:\/\/[^"]+)\/g03k\//.exec(html);
  const origin = m ? m[1] : "https://fpgvjbo5k8c8rd.org";
  const api = origin + "/api/videos/" + code;
  const H = {
    "Content-Type": "application/json",
    "User-Agent": UA,
    Origin: origin,
    Referer: origin + "/g03k/" + code,
  };
  const ch = await kino.fetch(api + "/captcha", { method: "POST", headers: H, body: "{}" });
  if (ch.status >= 400) fail("unavailable", "captcha");
  const j = await ch.json();
  if (!j || !j.pow_nonce) fail("unavailable", "captcha");
  const sol = await solvePow(j.pow_nonce, j.pow_difficulty || 16);
  if (sol === null) fail("unavailable", "pow");
  const v = await kino.fetch(api + "/captcha/verify", {
    method: "POST",
    headers: H,
    body: JSON.stringify({ pow_token: j.pow_token, solution: sol }),
  });
  if (v.status >= 400) fail("unavailable", "verify");
  const vtxt = await v.text();
  let vj = null;
  try {
    vj = JSON.parse(vtxt);
  } catch (e) {
    vj = null;
  }
  if (!vj || vj.status !== "ok" || !vj.token) fail("unavailable", "verify");
  const pb = await kino.fetch(api + "/playback", {
    method: "POST",
    headers: Object.assign({}, H, { "X-Captcha-Token": vj.token }),
    body: JSON.stringify({ fingerprint: {} }),
  });
  const pbtxt = await pb.text();
  if (pb.status >= 400) fail("unavailable", "playback " + pb.status);
  let pbj = null;
  try {
    pbj = JSON.parse(pbtxt);
  } catch (e) {
    pbj = null;
  }
  const cfg = pbj && pbj.playback ? pbj.playback : null;
  if (!cfg || !Array.isArray(cfg.key_parts)) fail("unavailable", "playback vacio");
  const ver = +cfg.version || 0;
  const ka = cfg.key_parts[ver - 1];
  const kb = cfg.key_parts[31 - ver - 1];
  if (!ka || !kb) fail("unavailable", "clave");
  let claro = "";
  try {
    claro = kino.crypto.decrypt("aes-256-gcm", {
      key: b64hex(ka) + b64hex(kb),
      iv: b64hex(cfg.iv),
      data: b64hex(cfg.payload),
      keyEncoding: "hex",
      ivEncoding: "hex",
      inputEncoding: "hex",
      outputEncoding: "utf8",
    });
  } catch (e) {
    fail("unavailable", "descifrado: " + String((e && e.message) || e));
  }
  let m3u8 = null;
  try {
    m3u8 = findUrl(JSON.parse(claro), ".m3u8", 0);
  } catch (e) {
    kino.log("claro=" + String(claro).slice(0, 200));
  }
  if (!m3u8) fail("unavailable", "sin m3u8");
  return {
    url: m3u8,
    mime: "application/vnd.apple.mpegurl",
    expiresInSeconds: 3000,
    headers: { Referer: origin + "/", "User-Agent": UA },
  };
}

// Un solo trabajo por película: si el warm ya lo arrancó, el play espera ese, no abre otro.
function resolveFast(slug) {
  const hit = CACHE.get(slug);
  if (hit && Date.now() < hit.until) return Promise.resolve(hit.stream);
  const running = FLIGHT.get(slug);
  if (running) return running;

  const p = (async () => {
    const html = await page(slug);
    const urls = [];
    const re = /\\?"v_source\\?":\\?"([A-Za-z0-9+/=]+)\\?"/g;
    let m;
    while ((m = re.exec(html))) {
      try {
        const u = atob(m[1]);
        if (/^https?:\/\//.test(u)) urls.push(u);
      } catch (e) {
        /* ignora */
      }
    }
    kino.log("servidores=" + urls.length);
    if (!urls.length) {
      fail("not_found", slug, {
        userMessage: t("Este título no tiene servidores.", "This title has no servers."),
      });
    }

    const dood = [];
    const byse = [];
    for (const u of urls) {
      if (/dood|playmogo|dooood/i.test(u)) dood.push(u);
      else if (/byse|fpgvjbo|\/g03k\//i.test(u)) byse.push(u);
    }
    if (!dood.length && !byse.length) fail("unavailable", "sin servidores conocidos");

    const list = dood
      .slice(0, 1)
      .map((u) => ({ kind: "dood", url: u }))
      .concat(byse.slice(0, 2).map((u) => ({ kind: "byse", url: u })))
      .slice(0, 3);

    const deadline = Date.now() + 18000;
    const reasons = [];
    const jobs = list.map((s) => ({
      s,
      p: (s.kind === "dood" ? resolveDood(s.url, false) : resolveByse(s.url))
        .then((st) => ({ ok: true, st }))
        .catch((e) => {
          const why = String((e && e.code) || (e && e.message) || e);
          reasons.push(s.kind + ":" + why);
          kino.log("fallo " + s.kind + ": " + why);
          return { ok: false };
        }),
    }));
    const got = [];
    let graceUntil = null;
    const sleep = typeof kino.sleep === "function" ? kino.sleep : null;
    while (got.length < 2 && jobs.length) {
      const left = (graceUntil || deadline) - Date.now();
      if (left <= 0) break;
      const race = sleep
        ? await Promise.race([
            Promise.race(jobs.map((j, i) => j.p.then((r) => ({ i, r })))),
            sleep(Math.min(left, 250)).then(() => ({ timeout: true })),
          ])
        : await Promise.race(jobs.map((j, i) => j.p.then((r) => ({ i, r }))));
      if (race.timeout) continue;
      jobs.splice(race.i, 1);
      if (race.r.ok) {
        got.push(race.r.st);
        if (!graceUntil) graceUntil = Math.min(deadline, Date.now() + 250);
      }
    }
    if (!got.length) fail("unavailable", reasons.join(",") || "sin servidores");

    const first = got.shift();
    if (got.length) {
      first.alternatives = got.map((g, i) => ({
        url: g.url,
        mime: g.mime,
        headers: g.headers,
        label: t("Servidor " + (i + 2), "Server " + (i + 2)),
      }));
    }
    CACHE.set(slug, { until: Date.now() + CACHE_MS, stream: first });
    prune(CACHE, CACHE_MAX);
    return first;
  })();

  FLIGHT.set(slug, p);
  p.then(
    () => FLIGHT.delete(slug),
    () => FLIGHT.delete(slug)
  );
  return p;
}

export async function resolve(ref) {
  const slug = String(ref).split("|")[0];
  try {
    return await resolveFast(slug);
  } catch (e) {
    // Dood con captcha: último recurso, solo cuando ya no queda nada. El navegador no se
    // puede usar desde el warm, así que este intento vive solo aquí.
    if (typeof kino.browser !== "object") throw e;
    const html = await page(slug).catch(() => "");
    const dood = [];
    const re = /\\?"v_source\\?":\\?"([A-Za-z0-9+/=]+)\\?"/g;
    let m;
    while ((m = re.exec(html))) {
      try {
        const u = atob(m[1]);
        if (/dood|playmogo|dooood/i.test(u)) dood.push(u);
      } catch (err) {
        /* ignora */
      }
    }
    if (!dood.length) throw e;
    kino.log("último recurso: navegador");
    try {
      const st = await resolveDood(dood[0], true);
      CACHE.set(slug, { until: Date.now() + CACHE_MS, stream: st });
      prune(CACHE, CACHE_MAX);
      return st;
    } catch (err) {
      kino.log("navegador: " + String((err && err.code) || err));
      throw e;
    }
  }
}