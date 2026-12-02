const BASE = "https://movievn.z3azky.com";
const SALT = "47Q8tBqO4YqrMHf4";
const KEY = "dsawdf634eebGFHITR5UT9kS";
const IV = "32456738";

async function did() {
  let d = await kino.storage.get("device_id");
  if (!d) {
    d = await kino.crypto.randomBytes(8);
    await kino.storage.set("device_id", d);
  }
  return d;
}

async function sign(d, ct) {
  return (await kino.crypto.hash("md5", SALT + d + ct)).toUpperCase();
}

async function dec(text) {
  const raw = String(text || "").trim();
  if (!raw || raw.charAt(0) === "{") return raw;
  const body = raw.indexOf("SHOK") === 0 ? raw.slice(4) : raw;
  try {
    const out = await kino.crypto.decrypt("des-ede3-cbc", {
      key: KEY, iv: IV, data: body
    });
    return out;
  } catch (e) {
    kino.log("dec", String(e && e.code));
    return raw;
  }
}

async function api(path, form) {
  const d = await did();
  const ct = String(Date.now());
  const s = await sign(d, ct);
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
    body: new URLSearchParams(form || {}).toString()
  });
  const txt = await dec(await res.text());
  let j;
  try { j = JSON.parse(txt); } catch (e) {
    kino.log("raw", path, txt.slice(0, 120));
    kino.error("unavailable");
  }
  if (j.code && j.code !== 1 && j.code !== 200) kino.error("unavailable", "code " + j.code);
  return j.data === undefined ? j : j.data;
}

function item(v) {
  const id = v.videoId || v.id;
  if (!id) return null;
  return {
    id: String(id),
    title: v.name || v.vod_name || "",
    type: v.type_id === 1 || v.videoType === 1 ? "series" : "movie",
    poster: v.coverUrl || v.vod_pic || undefined,
    year: v.year ? Number(v.year) : undefined
  };
}

function list(arr) {
  return (Array.isArray(arr) ? arr : []).map(item).filter(Boolean);
}

export async function home() {
  await did();
  let rows = [];
  try {
    const ch = await api("/api/channel/get_list", {});
    const arr = Array.isArray(ch) ? ch : [];
    for (const c of arr.slice(0, 20)) {
      const vs = list(c.vod_list || c.list || c.videos);
      if (vs.length) rows.push({ title: c.name || c.channel_name || "", genre: "peliculas", items: vs.slice(0, 60) });
    }
  } catch (e) {}
  if (!rows.length) {
    const rec = list(await api("/api/search/recommend", { psize: 40 }));
    if (rec.length) rows.push({ title: "Recomendadas", genre: "peliculas", items: rec });
  }
  return rows;
}

export async function search({ query, page }) {
  await did();
  const q = (query || "").trim();
  if (!q) return [];
  const data = await api("/api/search/result", { keyword: q, page: page || 1, psize: 20 });
  return list(data).slice(0, 100);
}

async function detail(id) {
  const d = await did();
  const ct = String(Date.now());
  const s = await sign(d, ct);
  return api("/api/vod/info_new", {
    video_id: id, audio_type: 1, cur_time: ct, sign: s
  });
}

export async function details({ id }) {
  await did();
  const v = await detail(id);
  const it = item(v) || { id: String(id), title: "", type: "movie" };
  const eps = list(v.vod_collection || v.vod_serial_list);
  return {
    ...it,
    description: v.vod_blurb || v.simpleDesc || v.videoDesc || "",
    episodes: eps.length ? eps : undefined
  };
}

export async function resolve({ id }) {
  await did();
  const v = await detail(id);
  const url = v.vod_url || v.netCineVarListVod_url;
  if (!url) kino.error("unavailable");
  return {
    url: url,
    mime: url.indexOf(".m3u8") > -1 ? "application/vnd.apple.mpegurl" : undefined
  };
}