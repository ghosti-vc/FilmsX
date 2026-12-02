const API = "https://albd.h4c5.com";
const APP_ID = "ppcinewebes";
const CHANNEL = "ppcinewebb_1000";
const VERSION = "30006";
const DOMAIN = "escc.k5ca.com";
const SALT = "ppcineweb123";
const KEY = "0123456789123456";
const IV = "2015030120123456";

const enc = new TextEncoder();
const es = () => String(kino.lang || "es").toLowerCase().indexOf("en") !== 0;
const T = (a, b) => (es() ? a : b);

/* ---------- AES-128-CBC (solo descifrado) ---------- */
const IP = [58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,62,54,46,38,30,22,14,6,64,56,48,40,32,24,16,8,57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7];
const FP = [40,8,48,16,56,24,64,32,39,7,47,15,55,23,63,31,38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25];
const AS = [0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16];
const ASI = [0x52,0x09,0x6a,0xd5,0x30,0x36,0xa5,0x38,0xbf,0x40,0xa3,0x9e,0x81,0xf3,0xd7,0xfb,0x7c,0xe3,0x39,0x82,0x9b,0x2f,0xff,0x87,0x34,0x8e,0x43,0x44,0xc4,0xde,0xe9,0xcb,0x54,0x7b,0x94,0x32,0xa6,0xc2,0x23,0x3d,0xee,0x4c,0x95,0x0b,0x42,0xfa,0xc3,0x4e,0x08,0x2e,0xa1,0x66,0x28,0xd9,0x24,0xb2,0x76,0x5b,0xa2,0x49,0x6d,0x8b,0xd1,0x25,0x72,0xf8,0xf6,0x64,0x86,0x68,0x98,0x16,0xd4,0xa4,0x5c,0xcc,0x5d,0x65,0xb6,0x92,0x6c,0x70,0x48,0x50,0xfd,0xed,0xb9,0xda,0x5e,0x15,0x46,0x57,0xa7,0x8d,0x9d,0x84,0x90,0xd8,0xab,0x00,0x8c,0xbc,0xd3,0x0a,0xf7,0xe4,0x58,0x05,0xb8,0xb3,0x45,0x06,0xd0,0x2c,0x1e,0x8f,0xca,0x3f,0x0f,0x02,0xc1,0xaf,0xbd,0x03,0x01,0x13,0x8a,0x6b,0x3a,0x91,0x11,0x41,0x4f,0x67,0xdc,0xea,0x97,0xf2,0xcf,0xce,0xf0,0xb4,0xe6,0x73,0x96,0xac,0x74,0x22,0xe7,0xad,0x35,0x85,0xe2,0xf9,0x37,0xe8,0x1c,0x75,0xdf,0x6e,0x47,0xf1,0x1a,0x71,0x1d,0x29,0xc5,0x89,0x6f,0xb7,0x62,0x0e,0xaa,0x18,0xbe,0x1b,0xfc,0x56,0x3e,0x4b,0xc6,0xd2,0x79,0x20,0x9a,0xdb,0xc0,0xfe,0x78,0xcd,0x5a,0xf4,0x1f,0xdd,0xa8,0x33,0x88,0x07,0xc7,0x31,0xb1,0x12,0x10,0x59,0x27,0x80,0xec,0x5f,0x60,0x51,0x7f,0xa9,0x19,0xb5,0x4a,0x0d,0x2d,0xe5,0x7a,0x9f,0x93,0xc9,0x9c,0xef,0xa0,0xe0,0x3b,0x4d,0xae,0x2a,0xf5,0xb0,0xc8,0xeb,0xbb,0x3c,0x83,0x53,0x99,0x61,0x17,0x2b,0x04,0x7e,0xba,0x77,0xd6,0x26,0xe1,0x69,0x14,0x63,0x55,0x21,0x0c,0x7d];

const bitsOf = (s, t, n) => { const o = new Uint8Array(n); for (let i = 0; i < n; i++) { const p = t[i] - 1; o[i] = (s[p >> 3] >> (7 - (p & 7))) & 1; } return o; };
const pick = (a, t, n) => { const o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = a[t[i] - 1]; return o; };
const pack = (a) => { const o = new Uint8Array((a.length + 7) >> 3); for (let i = 0; i < a.length; i++) if (a[i]) o[i >> 3] |= 1 << (7 - (i & 7)); return o; };
const add = (s, k) => { for (let i = 0; i < 16; i++) s[i] ^= k[i]; };
const invShift = (s) => { const t = s.slice(); for (let r = 1; r < 4; r++) for (let c = 0; c < 4; c++) s[4 * c + r] = t[4 * ((c - r + 4) & 3) + r]; };
const gm = (a, b) => { let p = 0; for (let i = 0; i < 8; i++) { if (b & 1) p ^= a; const h = a & 0x80; a = (a << 1) & 255; if (h) a ^= 0x1b; b >>= 1; } return p; };
const invMix = (s) => { for (let c = 0; c < 4; c++) { const i = c * 4, a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3]; s[i] = gm(a0, 14) ^ gm(a1, 11) ^ gm(a2, 13) ^ gm(a3, 9); s[i + 1] = gm(a0, 9) ^ gm(a1, 14) ^ gm(a2, 11) ^ gm(a3, 13); s[i + 2] = gm(a0, 13) ^ gm(a1, 9) ^ gm(a2, 14) ^ gm(a3, 11); s[i + 3] = gm(a0, 11) ^ gm(a1, 13) ^ gm(a2, 9) ^ gm(a3, 14); } };

function aesExpand(k) {
  const w = new Uint8Array(176); w.set(k); let r = 1; const t = new Uint8Array(4);
  for (let i = 16; i < 176; i += 4) {
    t.set(w.subarray(i - 4, i));
    if (i % 16 === 0) { const tmp = t[0]; t[0] = AS[t[1]] ^ r; t[1] = AS[t[2]]; t[2] = AS[t[3]]; t[3] = AS[tmp]; r = gm(r, 2); }
    for (let j = 0; j < 4; j++) w[i + j] = w[i - 16 + j] ^ t[j];
  }
  return w;
}
function aesDecBlock(b, w) {
  const s = b.slice(); add(s, w.subarray(160, 176));
  for (let r = 9; r > 0; r--) { invShift(s); for (let i = 0; i < 16; i++) s[i] = ASI[s[i]]; add(s, w.subarray(r * 16, r * 16 + 16)); invMix(s); }
  invShift(s); for (let i = 0; i < 16; i++) s[i] = ASI[s[i]]; add(s, w.subarray(0, 16));
  return s;
}
const AW = aesExpand(enc.encode(KEY));
const IVA = enc.encode(IV);
const ad = (b) => aesDecBlock(b, AW);

const B = (s) => {
  const c = String(s).replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/=]/g, "");
  const r = atob(c), o = new Uint8Array(r.length);
  for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
  return o;
};

function txt(b, bs) {
  let n = 0; const l = b[b.length - 1];
  if (l > 0 && l <= bs) { let ok = true; for (let i = 0; i < l; i++) if (b[b.length - 1 - i] !== l) { ok = false; break; } if (ok) n = l; }
  return new TextDecoder("utf-8").decode(b.subarray(0, b.length - n));
}

function decrypt(raw) {
  const limpio = String(raw).replace(/\s+/g, "");
  for (const intento of [limpio, limpio.replace(/^SHOK/, "")]) {
    try {
      const x = B(intento);
      let prev = IVA; const out = new Uint8Array(x.length);
      for (let i = 0; i < x.length; i += 16) {
        const blk = x.subarray(i, i + 16);
        const y = ad(blk);
        for (let j = 0; j < 16 && i + j < out.length; j++) out[i + j] = y[j] ^ prev[j];
        prev = blk;
      }
      const p = txt(out, 16);
      if (/^\s*[\[{]/.test(p)) return p;
    } catch (e) {}
  }
  return "";
}

/* ---------- MD5 ---------- */
function md5Local(str) {
  const u = unescape(encodeURIComponent(String(str)));
  const n = u.length, w = [];
  for (let i = 0; i < n; i++) w[i >> 2] |= u.charCodeAt(i) << ((i % 4) * 8);
  w[n >> 2] |= 0x80 << ((n % 4) * 8);
  const len = (((n + 8) >> 6) + 1) * 16;
  for (let i = w.length; i < len; i++) w[i] = 0;
  w[len - 2] = n * 8;
  const K = [], R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0;
  let a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476;
  for (let o = 0; o < len; o += 16) {
    let A = a0, Bb = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (Bb & C) | (~Bb & D); g = i; }
      else if (i < 32) { F = (D & Bb) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = Bb ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (Bb | ~D); g = (7 * i) % 16; }
      const sh = R[(i >> 4) * 4 + (i % 4)];
      const x = (A + F + K[i] + (w[o + g] | 0)) | 0;
      A = D; D = C; C = Bb;
      Bb = (Bb + ((x << sh) | (x >>> (32 - sh)))) | 0;
    }
    a0 = (a0 + A) | 0; b0 = (b0 + Bb) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
  }
  let out = "";
  [a0, b0, c0, d0].forEach((v) => { for (let i = 0; i < 4; i++) out += ("0" + ((v >>> (i * 8)) & 255).toString(16)).slice(-2); });
  return out;
}
async function md5(s) {
  if (kino.crypto && typeof kino.crypto.hash === "function") {
    try { return await kino.crypto.hash("md5", s); } catch (e) {}
  }
  return md5Local(s);
}

/* ---------- almacenamiento y aparato ---------- */
const st = {
  async get(k) { return kino.storage.getItem ? kino.storage.getItem(k) : kino.storage.get(k); },
  async set(k, v) { return kino.storage.setItem ? kino.storage.setItem(k, v) : kino.storage.set(k, v); }
};

let DID = "";
async function devId() {
  if (DID) return DID;
  const fijo = (await md5("1111111")).toLowerCase();
  DID = fijo;
  return DID;
}

function azar(n) {
  let s = "";
  for (let i = 0; i < n; i++) s += "0123456789abcdef"[Math.floor(Math.random() * 16)];
  return s;
}

function shDate() {
  const d = new Date(Date.now() + 8 * 3600000);
  const p = (n) => String(n).padStart(2, "0");
  return String(d.getUTCFullYear()) + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + p(d.getUTCHours()) + Math.floor(d.getUTCMinutes() / 10);
}

/* ---------- red ---------- */
async function call(path, form, get) {
  const did = await devId();
  const ct = String(Date.now());
  const sign = (await md5(SALT + did + ct)).toUpperCase();
  const headers = {
    "User-Agent": "Mozilla/5.0 (Linux; Android 12)",
    app_id: APP_ID, channel_code: CHANNEL, device_id: did, cur_time: ct, sign: sign,
    token: "", version: VERSION, sys_platform: "3", mobmodel: "", sysrelease: "", mob_mfr: "",
    app_language: "es", domain: DOMAIN, en_al: "1"
  };
  let url = API + path;
  const init = { headers: headers, timeoutMs: 15000 };
  if (get) { init.method = "GET"; if (form) url += "?" + form; }
  else { init.method = "POST"; headers["Content-Type"] = "application/x-www-form-urlencoded"; init.body = form || ""; }
  const res = await kino.fetch(url, init);
  const crudo = String(await res.text());
  let texto = crudo;
  if (!/^\s*[\[{]/.test(crudo)) texto = decrypt(crudo);
  if (!texto) throw kino.error("unavailable", "respuesta ilegible", { userMessage: T("FilmsX respondió algo que no se puede leer.", "FilmsX sent something unreadable.") });
  let j;
  try { j = JSON.parse(texto); } catch (e) {
    throw kino.error("unavailable", "respuesta no válida", { userMessage: T("FilmsX respondió algo que no se puede leer.", "FilmsX sent something unreadable.") });
  }
  if (j.code !== undefined && j.code !== 10000) {
    throw kino.error(j.code === 40001 ? "auth_required" : "unavailable", "código " + j.code, { userMessage: T("FilmsX rechazó la petición. Inténtalo más tarde.", "FilmsX refused the request. Try again later.") });
  }
  return j.result !== undefined ? j.result : j;
}

const arr = (j) => (Array.isArray(j) ? j : (j && (j.list || j.data || j.vod_list || j.items)) || []);
const one = (o, ...k) => { for (const n of k) if (o && o[n] !== undefined && o[n] !== null && o[n] !== "") return o[n]; return ""; };

function esSerie(v) {
  if (Number(one(v, "type_pid")) === 2) return true;
  const total = Number(one(v, "vod_total", "total")) || 0;
  const nota = String(one(v, "vod_remarks", "remarks"));
  return total > 1 || /temporada|season|episodio|cap[ií]tulo/i.test(nota);
}

function toItem(v) {
  const id = String(one(v, "vod_id", "id"));
  if (!id) return null;
  const serie = esSerie(v);
  return {
    id: id,
    ref: id,
    type: serie ? "series" : "movie",
    kind: serie ? "series" : "movie",
    genres: serie ? ["series"] : ["peliculas"],
    title: String(one(v, "vod_name", "name")),
    poster: String(one(v, "vod_pic", "pic")),
    year: one(v, "vod_year", "year"),
    plot: String(one(v, "vod_blurb", "vod_content", "vod_actor")).slice(0, 400)
  };
}

const parseRef = (ref) => {
  const p = String(ref || "").split(":");
  return { id: p[0], col: Number(p[1]) || 1, audio: Number(p[2]) || 1 };
};
const mkRef = (id, col, audio) => id + ":" + col + ":" + audio;

async function info(id, audio) {
  return call("/api/vod/info_web_get", "vod_id=" + encodeURIComponent(id) + "&audio_type=" + (audio || 1) + "&date=" + shDate(), true);
}

/* ---------- exports ---------- */
export async function search(arg) {
  await kino.sleep(0);
  const o = arg && typeof arg === "object" ? arg : { query: arg };
  const q = String(o.query != null ? o.query : (o.q != null ? o.q : "")).trim();
  const page = Number(o.cursor) || 1;
  if (!q) return { items: [] };
  const j = await call("/api/search/result", "kw=" + encodeURIComponent(q) + "&page=" + page + "&psize=20");
  const items = arr(j).map(toItem).filter(Boolean);
  const out = { items: items };
  if (items.length >= 20) out.next = String(page + 1);
  return out;
}

export async function home() {
  await kino.sleep(0);
  const filas = [];
  const vistos = {};
  const meter = async (titulo, form, genre) => {
    if (filas.length >= 6) return;
    try {
      const items = arr(await call("/api/search/result", form)).map(toItem).filter(Boolean);
      const nuevos = items.filter((i) => !vistos[i.id]).slice(0, 30);
      nuevos.forEach((i) => { vistos[i.id] = 1; });
      if (nuevos.length >= 3) filas.push({ id: "f" + filas.length, title: titulo, genre: genre || "peliculas", items: nuevos });
    } catch (e) {}
  };
  try {
    const rec = arr(await call("/api/search/recommend", "psize=20"));
    const items = rec.map(toItem).filter(Boolean).slice(0, 30);
    items.forEach((i) => { vistos[i.id] = 1; });
    if (items.length) filas.push({ id: "reco", title: T("Recomendadas", "Recommended"), genre: "peliculas", items: items });
  } catch (e) {}
  const claves = [];
  try {
    arr(await call("/api/search/hot_search", "")).forEach((k) => {
      const t = String(one(k, "kw", "keyword", "name") || k).trim();
      if (t && claves.indexOf(t) < 0) claves.push(t);
    });
  } catch (e) {}
  for (let i = 0; i < claves.length && filas.length < 6; i++) {
    await meter(claves[i], "kw=" + encodeURIComponent(claves[i]) + "&page=1&psize=20");
  }
  if (!filas.length) {
    for (const t of ["estreno", "accion", "comedia", "drama"]) {
      await meter(T(t, t), "kw=" + encodeURIComponent(t) + "&page=1&psize=20");
    }
  }
  return filas;
}

export async function details(ref) {
  await kino.sleep(0);
  const p = parseRef(ref);
  const v = await info(p.id, p.audio);
  const item = toItem(v) || { id: p.id, ref: p.id, type: "movie", title: "", genres: ["peliculas"] };
  const fuentes = [];
  const opciones = Array.isArray(v.audio_type_option) ? v.audio_type_option : [];
  if (opciones.length) {
    for (const op of opciones) {
      fuentes.push({ label: String(one(op, "type_name") || "Español"), ref: mkRef(p.id, 1, Number(one(op, "type")) || 1) });
    }
  } else {
    fuentes.push({ label: "Español", ref: mkRef(p.id, 1, 1) });
  }
  return { item: item, sources: fuentes };
}

export async function episodes(ref) {
  await kino.sleep(0);
  const p = parseRef(ref);
  const v = await info(p.id, p.audio);
  const out = [];
  const temporadas = Array.isArray(v.series_info) ? v.series_info : [];
  if (temporadas.length) {
    let s = 0;
    for (const t of temporadas.slice(0, 8)) {
      s++;
      try {
        const d = await info(String(one(t, "vod_id")), p.audio);
        const lista = arr(d.vod_collection);
        for (const c of lista) {
          out.push({ season: s, number: Number(one(c, "collection")) || out.length + 1, ref: mkRef(String(one(t, "vod_id")), Number(one(c, "collection")) || 1, p.audio), title: String(one(c, "title") || "") });
        }
      } catch (e) {}
    }
  }
  if (!out.length) {
    const lista = arr(v.vod_collection);
    for (const c of lista) {
      out.push({ season: 1, number: Number(one(c, "collection")) || out.length + 1, ref: mkRef(p.id, Number(one(c, "collection")) || 1, p.audio), title: String(one(c, "title") || "") });
    }
  }
  if (!out.length) out.push({ season: 1, number: 1, ref: mkRef(p.id, 1, p.audio), title: "1" });
  return { episodes: out };
}

export async function resolve(ref) {
  await kino.sleep(0);
  const p = parseRef(ref);
  const ajuste = (k) => {
    try { const v = kino.config.get(k); if (v) return String(v).trim(); } catch (e) {}
    try { const v = (kino.settings || {})[k]; if (v) return String(v).trim(); } catch (e) {}
    return "";
  };
  const port = ajuste("port");
  if (!port) {
    throw kino.error("auth_required", "sin puerto", { userMessage: T("Abre FilmsX, reproduce un capítulo y escribe el puerto en los ajustes del plugin.", "Open FilmsX, play an episode and type the port in the plugin settings.") });
  }
  let did = ajuste("did");
  if (!did) {
    did = (await st.get("did")) || "";
    if (!did) { did = azar(22); await st.set("did", did); }
  }
  const base = "http://127.0.0.1:" + port;
  const url = base + "/control?msg=verify&device_id=" + encodeURIComponent(did) + p.col + "&ts=" + Date.now();
  try {
    const r = await kino.fetch(url, { timeoutMs: 8000 });
    const cuerpo = String(await r.text());
    if (cuerpo.indexOf("#EXTM3U") > -1) return { url: url, mime: "application/vnd.apple.mpegurl" };
    const m = /"(?:url|play_url|m3u8|src)"\s*:\s*"([^"]+)"/.exec(cuerpo);
    if (m) {
      let u = m[1].replace(/\\\//g, "/");
      if (u.charAt(0) === "/") u = base + u;
      if (/^https?:/.test(u)) return { url: u, mime: u.indexOf(".m3u8") > -1 ? "application/vnd.apple.mpegurl" : "video/mp4" };
    }
  } catch (e) {
    kino.log("filmsx verify: " + (e && e.message ? e.message : e));
  }
  return { url: url, mime: "application/vnd.apple.mpegurl" };
} 