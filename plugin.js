
const UA =
  "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
const BASE = "https://pelisxd.com";

function fail(code, detail, opts) {
  try {
    kino.error(code, detail, opts);
  } catch (e) {
    throw e;
  }
  throw new Error(code + " " + (detail || ""));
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
  aventura: "peliculas",
  comedia: "peliculas",
  drama: "peliculas",
  terror: "peliculas",
  suspenso: "peliculas",
  romance: "peliculas",
  fantasia: "peliculas",
  "ciencia ficcion": "peliculas",
  animacion: "infantil",
  infantil: "infantil",
  documental: "documentales",
  documentales: "documentales",
  anime: "anime",
  erotica: "peliculas",
  eroticas: "peliculas",
};

function genreId(name) {
  const k = stripAccents(String(name || "").toLowerCase()).trim();
  return GENRES[k] || null;
}

async function get(url, extra) {
  const r = await kino.fetch(url, {
    headers: Object.assign(
      { "User-Agent": UA, "Accept-Language": "es-MX,es;q=0.9" },
      extra || {}
    ),
  });
  if (r.status === 404) fail("not_found", url);
  if (r.status === 403 || r.status === 429) fail("rate_limited", String(r.status));
  if (r.status >= 400) fail("unavailable", String(r.status));
  return r;
}

function cardList(html) {
  const out = [];
  const re =
    /<a[^>]*class="MovieCard[^"]*"[^>]*href="(?:https:\/\/pelisxd\.com)?\/pelicula\/([^"]+)"[^>]*>([\s\S]{0,1600}?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const chunk = m[2];
    const img = /src="([^"]+)"/.exec(chunk);
    const title = /<h3[^>]*>([^<]+)<\/h3>/.exec(chunk);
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
    if (img) item.image = img[1];
    if (year) item.year = +year[1];
    if (rate) item.rating = +rate[1];
    out.push(item);
  }
  return out;
}

function linkList(html) {
  const out = [];
  const seen = {};
  const re = /<a[^>]*href="(?:https:\/\/pelisxd\.com)?\/pelicula\/([^"]+)"[^>]*>([\s\S]{0,1600}?)<\/a>/g;
  let m;
  while ((m = re.exec(html))) {
    const slug = m[1];
    if (seen[slug]) continue;
    seen[slug] = 1;
    const chunk = m[2];
    const h3 = /<h3[^>]*>([^<]+)<\/h3>/.exec(chunk);
    const alt = /(?:alt|title)="([^"]{2,120})"/.exec(chunk);
    let title = h3 ? unesc(h3[1]) : alt ? unesc(alt[1]) : pretty(slug);
    title = title.replace(/^Ver\s+/i, "").replace(/\s*\(\d{4}\)\s*$/, "").trim();
    if (!title) title = pretty(slug);
    const img = /src="([^"]+)"/.exec(chunk);
    const year = /\b(19|20)\d{2}\b/.exec(chunk);
    const item = { id: slug, ref: slug, title: title, kind: "movie", url: BASE + "/pelicula/" + slug };
    if (img) item.image = img[1];
    if (year) item.year = +year[0];
    out.push(item);
  }
  return out;
}

function pretty(slug) {
  const s = String(slug).replace(/-/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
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
        if (!items.length) return null;
        if (row.adult) for (const it of items) it.adult = true;
        return { id: "r" + idx, title: row.title, genre: row.genre, items: items };
      } catch (e) {
        return null;
      }
    })
  );
  return results.filter(Boolean);
}

export async function search(q) {
  const term =
    typeof q === "string"
      ? q
      : q && typeof q.q === "string" && q.q
      ? q.q
      : q && typeof q.originalTitle === "string"
      ? q.originalTitle
      : "";
  if (!term) return [];
  const r = await get(BASE + "/buscar?q=" + encodeURIComponent(term));
  const html = await r.text();
  const out = [];
  const seen = {};
  for (const it of cardList(html)) {
    if (seen[it.id]) continue;
    seen[it.id] = 1;
    out.push(it);
  }
  for (const it of linkList(html)) {
    if (seen[it.id]) continue;
    seen[it.id] = 1;
    out.push(it);
  }
  return out.slice(0, 100);
}

export async function details(id) {
  const slug = String(id).split(":")[1] || String(id);
  const r = await get(BASE + "/pelicula/" + slug);
  const html = await r.text();
  const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
  if (!ld) fail("not_found", slug);
  let data;
  try {
    const parsed = JSON.parse(ld[1]);
    const graph = parsed["@graph"] || [parsed];
    data = graph.filter((x) => x["@type"] === "Movie")[0] || graph[0];
  } catch (e) {
    fail("not_found", slug);
  }
  const item = {
    id: slug,
    ref: slug,
    title: unesc(data.name),
    kind: "movie",
    url: BASE + "/pelicula/" + slug,
  };
  if (data.image) item.image = data.image;
  if (data.datePublished) item.year = +String(data.datePublished).slice(0, 4);
  if (data.aggregateRating && data.aggregateRating.ratingValue) {
    item.rating = +data.aggregateRating.ratingValue;
  }
  if (data.description) item.synopsis = unesc(data.description);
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

async function resolveDood(url) {
  const code = (/\/e\/([a-z0-9]+)/i.exec(url) || [])[1];
  if (!code) fail("not_found", url);
  const BROWSER = {
    "User-Agent": UA,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "es-MX,es;q=0.9,en;q=0.8",
    Referer: "https://playmogo.com/",
  };
  let html = "";
  try {
    let r = await kino.fetch(url, { headers: BROWSER });
    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get("location");
      if (loc) {
        const next = /^https?:/.test(loc) ? loc : new URL(loc, url).href;
        r = await kino.fetch(next, { headers: BROWSER });
      }
    }
    if (r.status >= 400) fail("unavailable", String(r.status));
    html = await r.text();
  } catch (e) {
    html = "";
  }

  const pm = /pass_md5\/([^"'/\s]+)\/([a-z0-9]+)/i.exec(html);
  if (!pm && typeof kino.browser === "object" && kino.browser.capture) {
    const cap = await kino.browser.capture(url, {
      match: "pass_md5",
      autoplay: true,
      timeoutMs: 20000,
    });
    const reqs = (cap && cap.requests) || [];
    const hit = reqs.filter((q) => /pass_md5\//.test(q.url)).pop();
    if (hit) {
      const br = await kino.fetch(hit.url, { headers: hit.headers || BROWSER });
      const base = (await br.text()).trim();
      if (!/^https?:\/\//.test(base)) fail("unavailable", "base");
      const tok = (/pass_md5\/[^/]+\/([a-z0-9]+)/i.exec(hit.url) || [])[1] || code;
      return {
        url: base + rand(10) + "?token=" + tok + "&expiry=" + Date.now(),
        mime: "video/mp4",
        headers: { Referer: "https://playmogo.com/", "User-Agent": UA },
        expiresInSeconds: 3000,
      };
    }
  }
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
    expiresInSeconds: 3000,
  };
}

const BE = 512;
const LT = BE - 1;
const DR = 2;
const LR = 2654435761;
const HR = 2246822519;

function rot(t, e) {
  return ((t << e) | (t >>> (32 - e))) >>> 0;
}

function mix(t) {
  t[0] = (t[0] + t[1]) >>> 0;
  t[3] = rot(t[3] ^ t[0], 16);
  t[2] = (t[2] + t[3]) >>> 0;
  t[1] = rot(t[1] ^ t[2], 12);
  t[0] = (t[0] + t[1]) >>> 0;
  t[3] = rot(t[3] ^ t[0], 8);
  t[2] = (t[2] + t[3]) >>> 0;
  t[1] = rot(t[1] ^ t[2], 7);
}

const S0 = new Uint32Array([1779033703, 3144134277, 1013904242, 2773480762]);
const BUF = new Uint32Array(BE);
const OUT = new Uint32Array(8);

function digest(str) {
  const e = new Uint32Array(4);
  e[0] = S0[0];
  e[1] = S0[1];
  e[2] = S0[2];
  e[3] = S0[3];
  for (let i = 0; i < str.length; i++) {
    e[0] = (e[0] + (str.charCodeAt(i) & 255)) >>> 0;
    e[0] = rot(e[0], 7);
    mix(e);
  }
  for (let i = 0; i < 8; i++) mix(e);
  for (let i = 0; i < BE; i++) {
    mix(e);
    BUF[i] = (e[0] ^ e[2]) >>> 0;
  }
  for (let p = 0; p < DR; p++) {
    for (let s = 0; s < BE; s++) {
      const a = BUF[s] & LT;
      let c = (BUF[s] + BUF[a]) >>> 0;
      c = rot(c, 13);
      c = (c ^ Math.imul(BUF[(s + 1) & LT], LR)) >>> 0;
      BUF[s] = c;
      e[0] = (e[0] ^ c) >>> 0;
      mix(e);
    }
  }
  const o = BE / 8;
  for (let i = 0; i < 8; i++) {
    mix(e);
    let s = e[0];
    const a = i * o;
    for (let c = 0; c < o; c++) {
      const d = BUF[a + c];
      s = (s + d) >>> 0;
      s = rot(s, 5);
      s = (s ^ Math.imul(d, HR)) >>> 0;
    }
    OUT[i] = (s ^ e[2]) >>> 0;
  }
  return OUT;
}

function zeroBits(t) {
  let e = 0;
  for (let i = 0; i < t.length; i++) {
    const n = t[i];
    if (n === 0) {
      e += 32;
      continue;
    }
    return e + Math.clz32(n);
  }
  return e;
}

async function solvePow(nonce, bits) {
  if (bits <= 0) return "0";
  const prefix = nonce + ":";
  const limit = Date.now() + 15000;
  let i = 0;
  for (;;) {
    for (let c = 0; c < 256; c++) {
      if (zeroBits(digest(prefix + i)) >= bits) return String(i);
      i++;
    }
    if (Date.now() > limit) return null;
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
  const vj = await v.json();
  if (!vj || vj.status !== "ok" || !vj.token) fail("unavailable", "verify");
  const pb = await kino.fetch(api + "/playback", {
    method: "POST",
    headers: Object.assign({}, H, { "X-Captcha-Token": vj.token }),
    body: "{}",
  });
  if (pb.status >= 400) fail("unavailable", "playback");
  const pbj = await pb.json();
  const pl = pbj && pbj.playback;
  if (!pl || !pl.payload || !pl.key_parts) fail("unavailable", "sin payload");
  const ver = pl.version || 0;
  const kp = pl.key_parts;
  const p1 = kp[ver - 1];
  const p2 = kp[31 - ver - 1];
  if (!p1 || !p2) fail("unavailable", "sin clave");
  const key = b64hex(p1) + b64hex(p2);
  const iv = b64hex(pl.iv);
  const data = b64hex(pl.payload);
  const plain = kino.crypto.decrypt("aes-256-gcm", {
    key: key,
    iv: iv,
    data: data,
    keyEncoding: "hex",
    ivEncoding: "hex",
    inputEncoding: "hex",
    outputEncoding: "utf8",
  });
  let cfg;
  try {
    cfg = JSON.parse(plain);
  } catch (e) {
    fail("unavailable", "payload");
  }
  const m3u8 = findUrl(cfg, ".m3u8", 0) || findUrl(cfg, "m3u8", 0);
  if (!m3u8) fail("unavailable", "sin m3u8");
  return {
    url: m3u8,
    mime: "application/vnd.apple.mpegurl",
    headers: { Referer: origin + "/", "User-Agent": UA },
    expiresInSeconds: 3000,
  };
}

const RANK = { byse: 0, dood: 1, otro: 2 };

export async function resolve(ref) {
  const parts = String(ref).split("|");
  const slug = parts[0].split(":")[1] || parts[0];
  const want = parts[1] ? +parts[1] : 0;
  const r = await get(BASE + "/pelicula/" + slug);
  const html = await r.text();
  const urls = [];
  const re = /"v_source":"([A-Za-z0-9+/=]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    try {
      const u = atob(m[1]);
      if (/^https?:\/\//.test(u)) urls.push(u);
    } catch (e) {
      /* ignora */
    }
  }
  if (!urls.length) fail("not_found", slug);

  const list = [];
  for (const u of urls) {
    if (/byse|fpgvjbo|\/g03k\//i.test(u)) list.push({ kind: "byse", url: u });
    else if (/dood|playmogo|dooood/i.test(u)) list.push({ kind: "dood", url: u });
    else list.push({ kind: "otro", url: u });
  }
  list.sort((a, b) => RANK[a.kind] - RANK[b.kind]);

  const alternatives = [];
  for (let i = 0; i < list.length; i++) {
    if (i !== want) {
      alternatives.push({
        label: t("Servidor " + (i + 1), "Server " + (i + 1)),
        ref: slug + "|" + i,
      });
    }
  }

  const reasons = [];
  for (let i = want; i < list.length; i++) {
    const s = list[i];
    try {
      const st = s.kind === "byse" ? await resolveByse(s.url) : await resolveDood(s.url);
      if (alternatives.length) st.alternatives = alternatives;
      return st;
    } catch (e) {
      const why = String((e && e.code) || (e && e.message) || e);
      reasons.push(s.kind + ":" + why);
      kino.log("fallo " + s.kind + ": " + why);
    }
  }

  fail("unavailable", reasons.join(","), {
    userMessage: t(
      "Ningún servidor respondió. Prueba otro título o vuelve más tarde.",
      "No server answered. Try another title or come back later."
    ),
  });
}
