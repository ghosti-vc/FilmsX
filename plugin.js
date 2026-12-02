// FilmsX para Kino. Películas y series en español.
const BASE = "https://movievn.z3azky.com";
const SALT = "47Q8tBqO4YqrMHf4";
const KEY = "dsawdf634eebGFHITR5UT9kS";
const IV = "32456738";

function idSeguro(s) { return String(s || "").replace(/[^A-Za-z0-9._~-]/g, "-").slice(0, 110) || "x"; }
function enc(v) { return encodeURIComponent(String(v)); }

async function did() {
  let d = await kino.storage.get("device_id");
  if (!d) {
    d = await kino.crypto.randomBytes(8);
    await kino.storage.set("device_id", d);
  }
  return d;
}

async function sign(d, ct) {
  return String(await kino.crypto.hash("md5", SALT + d + ct)).toUpperCase();
}

async function dec(text) {
  const raw = String(text || "").trim();
  if (!raw || raw.charAt(0) === "{" || raw.charAt(0) === "[") return raw;
  const body = raw.indexOf("SHOK") === 0 ? raw.slice(4) : raw;
  try {
    return await kino.crypto.decrypt("des-ede3-cbc", {
      key: KEY, iv: IV, data: body,
      keyEncoding: "utf8", ivEncoding: "utf8",
      inputEncoding: "base64", outputEncoding: "utf8"
    });
  } catch (e) {
    kino.log("dec " + String((e && (e.code || e.message)) || e).slice(0, 60));
    return raw;
  }
}

async function api(path, form) {
  const d = await did();
  const ct = String(Date.now());
  const s = await sign(d, ct);
  const campos = form || {};
  const body = Object.keys(campos).map((k) => enc(k) + "=" + enc(campos[k])).join("&");
  const res = await kino.fetch(BASE + path, {
    method: "POST",
    headers: {
      "User-Agent": "okhttp/4.9.3",
      "Content-Type": "application/x-www-form-urlencoded",
      app_id: "movievn",
      package_name: "com.movievn.cinevi",
      version: "40000",
      sys_platform: "2",
      mob_mfr: "xiaomi",
      mobmodel: "M2101K7AG",
      sysrelease: "12",
      device_id: d,
      androidid: d,
      gaid: "00000000-0000-0000-0000-000000000000",
      channel_code: "movievn_1006",
      cur_time: ct,
      sign: s,
      token: "",
      is_vvv: "0",
      is_language: "es",
      is_display: "es",
      app_language: "es",
      en_al: "0"
    },
    body,
    timeoutMs: 15000
  });
  if (!res.ok) throw kino.error("unavailable", path + " http " + res.status);
  const txt = await dec(await res.text());
  let j;
  try { j = JSON.parse(txt); } catch (e) {
    kino.log("raw " + path + " " + String(txt).slice(0, 120));
    throw kino.error("unavailable", "respuesta no válida");
  }
  if (j && j.code && j.code !== 1 && j.code !== 200) throw kino.error("unavailable", "code " + j.code);
  return j && j.data !== undefined ? j.data : j;
}

function https(u) {
  if (!u) return undefined;
  let s = String(u).trim();
  if (!s) return undefined;
  if (s.indexOf("//") === 0) s = "https:" + s;
  if (/^http:\/\//i.test(s)) s = "https://" + s.slice(7);
  return /^https:\/\//i.test(s) ? s : undefined;
}

function esSerie(v) {
  return v.type_id === 1 || v.videoType === 1 || v.type_id === "1" || v.videoType === "1";
}

function item(v) {
  if (!v) return null;
  const vid = v.videoId || v.id || v.vod_id;
  if (!vid) return null;
  const serie = esSerie(v);
  const it = {
    id: (serie ? "s-" : "m-") + idSeguro(vid),
    ref: (serie ? "s:" : "m:") + vid,
    title: String(v.name || v.vod_name || v.title || "Sin título"),
    kind: serie ? "series" : "movie"
  };
  const p = https(v.coverUrl || v.vod_pic);
  if (p) it.poster = p;
  const y = Number(v.year);
  if (y > 1880) it.year = y;
  return it;
}

function list(arr) {
  const out = [];
  const vistos = {};
  for (const v of Array.isArray(arr) ? arr : []) {
    const it = item(v);
    if (it && !vistos[it.id]) { vistos[it.id] = 1; out.push(it); }
  }
  return out;
}

export async function home() {
  await did();
  const rows = [];
  try {
    const ch = await api("/api/channel/get_list", {});
    const arr = Array.isArray(ch) ? ch : [];
    for (const c of arr.slice(0, 20)) {
      const vs = list(c.vod_list || c.list || c.videos);
      if (vs.length) rows.push({ id: "row-" + rows.length, title: String(c.name || c.channel_name || "Películas"), genre: "peliculas", items: vs.slice(0, 60) });
    }
  } catch (e) {
    kino.log("home: " + String((e && (e.code || e.message)) || e).slice(0, 80));
  }
  if (!rows.length) {
    const rec = list(await api("/api/search/recommend", { psize: 40 }));
    if (rec.length) rows.push({ id: "recomendadas", title: "Recomendadas", genre: "peliculas", items: rec });
  }
  if (!rows.length) throw kino.error("unavailable", "sin catálogo", { userMessage: "No pude cargar el catálogo ahora." });
  return rows;
}

export async function search(arg) {
  await did();
  const o = arg && typeof arg === "object" ? arg : { query: arg };
  const q = String(o.query != null ? o.query : (o.q != null ? o.q : "")).trim();
  if (!q) return { items: [] };
  const page = Number(o.cursor || o.page) || 1;
  const data = await api("/api/search/result", { keyword: q, page, psize: 20 });
  const items = list(data).slice(0, 100);
  const out = { items };
  if (items.length >= 20) out.next = String(page + 1);
  return out;
}

async function detail(id) {
  const d = await did();
  const ct = String(Date.now());
  const s = await sign(d, ct);
  return api("/api/vod/info_new", { video_id: id, audio_type: 1, cur_time: ct, sign: s });
}

function idDe(ref) {
  const p = String(ref || "").split(":");
  return p.length > 1 ? p.slice(1).join(":") : p[0];
}

export async function episodes(ref) {
  await did();
  const v = await detail(idDe(ref));
  const arr = (v && (v.vod_collection || v.vod_serial_list)) || [];
  if (arr[0]) kino.log("campos de episodio: " + Object.keys(arr[0]).slice(0, 25).join(","));
  const out = [];
  let pos = 0;
  for (const e of Array.isArray(arr) ? arr : []) {
    pos++;
    const eid = e.videoId || e.id || e.vod_id;
    if (!eid) continue;
    const num = Math.min(Math.max(Number(e.serial || e.vod_serial || e.episode || e.num || e.number) || pos, 1), 99999);
    const ep = { season: Number(e.season) > 0 ? Number(e.season) : 1, number: num, ref: "e:" + eid };
    const nombre = e.name || e.vod_name || e.title;
    if (nombre) ep.title = String(nombre);
    out.push(ep);
    if (out.length >= 3000) break;
  }
  if (!out.length) throw kino.error("not_found", "sin episodios", { userMessage: "No encontré episodios para esta serie." });
  return { episodes: out };
}

export async function resolve(ref) {
  await did();
  const v = await detail(idDe(ref));
  const url = https(v && (v.vod_url || v.netCineVarListVod_url));
  if (!url) throw kino.error("unavailable", "sin video", { userMessage: "Este título no tiene video disponible." });
  const stream = { url };
  if (url.indexOf(".m3u8") > -1) stream.mime = "application/x-mpegURL";
  return stream;
}
