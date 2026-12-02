const B = (s) => {
  const c = String(s).replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/=]/g, "");
  const r = atob(c), o = new Uint8Array(r.length);
  for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
  return o;
};
const hex = (s) => { const o = new Uint8Array(s.length / 2); for (let i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16); return o; };
const IP=[58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,62,54,46,38,30,22,14,6,64,56,48,40,32,24,16,8,57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7];
const FP=[40,8,48,16,56,24,64,32,39,7,47,15,55,23,63,31,38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25];
const E=[32,1,2,3,4,5,4,5,6,7,8,9,8,9,10,11,12,13,12,13,14,15,16,17,16,17,18,19,20,21,20,21,22,23,24,25,24,25,26,27,28,29,28,29,30,31,32,1];
const P=[16,7,20,21,29,12,28,17,1,15,23,26,5,18,31,10,2,8,24,14,32,27,3,9,19,13,30,6,22,11,4,25];
const PC1=[57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,27,19,11,3,60,52,44,36,63,55,47,39,31,23,15,7,62,54,46,38,30,22,14,6,61,53,45,37,29,21,13,5,28,20,12,4];
const PC2=[14,17,11,24,1,5,3,28,15,6,21,10,23,19,12,4,26,8,16,7,27,20,13,2,41,52,31,37,47,55,30,40,51,45,33,48,44,49,39,56,34,53,46,42,50,36,29,32];
const SH=[1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1];
const SB=[14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7,0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8,4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0,15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13,
15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10,3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5,0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15,13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9,
10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8,13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1,13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7,1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12,
7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15,13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9,10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4,3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14,
2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9,14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6,4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14,11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3,
12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11,10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8,9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6,4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13,
4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1,13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6,1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2,6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12,
13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7,1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2,7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8,2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11];
const AS=[0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16];
const ASI=[0x52,0x09,0x6a,0xd5,0x30,0x36,0xa5,0x38,0xbf,0x40,0xa3,0x9e,0x81,0xf3,0xd7,0xfb,0x7c,0xe3,0x39,0x82,0x9b,0x2f,0xff,0x87,0x34,0x8e,0x43,0x44,0xc4,0xde,0xe9,0xcb,0x54,0x7b,0x94,0x32,0xa6,0xc2,0x23,0x3d,0xee,0x4c,0x95,0x0b,0x42,0xfa,0xc3,0x4e,0x08,0x2e,0xa1,0x66,0x28,0xd9,0x24,0xb2,0x76,0x5b,0xa2,0x49,0x6d,0x8b,0xd1,0x25,0x72,0xf8,0xf6,0x64,0x86,0x68,0x98,0x16,0xd4,0xa4,0x5c,0xcc,0x5d,0x65,0xb6,0x92,0x6c,0x70,0x48,0x50,0xfd,0xed,0xb9,0xda,0x5e,0x15,0x46,0x57,0xa7,0x8d,0x9d,0x84,0x90,0xd8,0xab,0x00,0x8c,0xbc,0xd3,0x0a,0xf7,0xe4,0x58,0x05,0xb8,0xb3,0x45,0x06,0xd0,0x2c,0x1e,0x8f,0xca,0x3f,0x0f,0x02,0xc1,0xaf,0xbd,0x03,0x01,0x13,0x8a,0x6b,0x3a,0x91,0x11,0x41,0x4f,0x67,0xdc,0xea,0x97,0xf2,0xcf,0xce,0xf0,0xb4,0xe6,0x73,0x96,0xac,0x74,0x22,0xe7,0xad,0x35,0x85,0xe2,0xf9,0x37,0xe8,0x1c,0x75,0xdf,0x6e,0x47,0xf1,0x1a,0x71,0x1d,0x29,0xc5,0x89,0x6f,0xb7,0x62,0x0e,0xaa,0x18,0xbe,0x1b,0xfc,0x56,0x3e,0x4b,0xc6,0xd2,0x79,0x20,0x9a,0xdb,0xc0,0xfe,0x78,0xcd,0x5a,0xf4,0x1f,0xdd,0xa8,0x33,0x88,0x07,0xc7,0x31,0xb1,0x12,0x10,0x59,0x27,0x80,0xec,0x5f,0x60,0x51,0x7f,0xa9,0x19,0xb5,0x4a,0x0d,0x2d,0xe5,0x7a,0x9f,0x93,0xc9,0x9c,0xef,0xa0,0xe0,0x3b,0x4d,0xae,0x2a,0xf5,0xb0,0xc8,0xeb,0xbb,0x3c,0x83,0x53,0x99,0x61,0x17,0x2b,0x04,0x7e,0xba,0x77,0xd6,0x26,0xe1,0x69,0x14,0x63,0x55,0x21,0x0c,0x7d];

const bitsOf = (src, tbl, n) => { const o = new Uint8Array(n); for (let i = 0; i < n; i++) { const p = tbl[i] - 1; o[i] = (src[p >> 3] >> (7 - (p & 7))) & 1; } return o; };
const pick = (a, tbl, n) => { const o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = a[tbl[i] - 1]; return o; };
const pack = (a) => { const o = new Uint8Array((a.length + 7) >> 3); for (let i = 0; i < a.length; i++) if (a[i]) o[i >> 3] |= 1 << (7 - (i & 7)); return o; };
const rotl = (a, n) => { const o = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[(i + n) % a.length]; return o; };

function desSubkeys(key) {
  const cd = bitsOf(key, PC1, 56), ks = [];
  let c = cd.slice(0, 28), d = cd.slice(28, 56);
  for (let r = 0; r < 16; r++) {
    c = rotl(c, SH[r]); d = rotl(d, SH[r]);
    const cd2 = new Uint8Array(56); cd2.set(c); cd2.set(d, 28);
    ks.push(pack(pick(cd2, PC2, 48)));
  }
  return ks;
}

function desBlock(blk, ks, dec) {
  const ip = bitsOf(blk, IP, 64); let L = ip.slice(0, 32), R = ip.slice(32, 64);
  for (let r = 0; r < 16; r++) {
    const k = ks[dec ? 15 - r : r], er = pick(R, E, 48);
    for (let i = 0; i < 48; i++) er[i] ^= k[i];
    const s = new Uint8Array(32);
    for (let i = 0; i < 8; i++) {
      const b = er.subarray(i * 6, i * 6 + 6), row = (b[0] << 1) | b[5];
      const col = (b[1] << 3) | (b[2] << 2) | (b[3] << 1) | b[4];
      const v = SB[i * 64 + row * 16 + col];
      s[i * 4] = (v >> 3) & 1; s[i * 4 + 1] = (v >> 2) & 1; s[i * 4 + 2] = (v >> 1) & 1; s[i * 4 + 3] = v & 1;
    }
    const f = pick(s, P, 32), nR = new Uint8Array(32);
    for (let i = 0; i < 32; i++) nR[i] = L[i] ^ f[i];
    L = R; R = nR;
  }
  const pre = new Uint8Array(64); pre.set(R); pre.set(L, 32);
  return pack(pick(pre, FP, 64));
}

const add = (s, k) => { for (let i = 0; i < 16; i++) s[i] ^= k[i]; };
// El estado va en orden por columnas: s[4*c + r]. ShiftRows mueve la fila r.
const shift = (s) => { const t = s.slice(); for (let r = 1; r < 4; r++) for (let c = 0; c < 4; c++) s[4 * c + r] = t[4 * ((c + r) & 3) + r]; };
const invShift = (s) => { const t = s.slice(); for (let r = 1; r < 4; r++) for (let c = 0; c < 4; c++) s[4 * c + r] = t[4 * ((c - r + 4) & 3) + r]; };
const gm = (a, b) => { let p = 0; for (let i = 0; i < 8; i++) { if (b & 1) p ^= a; const h = a & 0x80; a = (a << 1) & 255; if (h) a ^= 0x1b; b >>= 1; } return p; };
const mix = (s) => { for (let c = 0; c < 4; c++) { const i = c * 4, a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3]; s[i] = gm(a0, 2) ^ gm(a1, 3) ^ a2 ^ a3; s[i + 1] = a0 ^ gm(a1, 2) ^ gm(a2, 3) ^ a3; s[i + 2] = a0 ^ a1 ^ gm(a2, 2) ^ gm(a3, 3); s[i + 3] = gm(a0, 3) ^ a1 ^ a2 ^ gm(a3, 2); } };
const invMix = (s) => { for (let c = 0; c < 4; c++) { const i = c * 4, a0 = s[i], a1 = s[i + 1], a2 = s[i + 2], a3 = s[i + 3]; s[i] = gm(a0, 14) ^ gm(a1, 11) ^ gm(a2, 13) ^ gm(a3, 9); s[i + 1] = gm(a0, 9) ^ gm(a1, 14) ^ gm(a2, 11) ^ gm(a3, 13); s[i + 2] = gm(a0, 13) ^ gm(a1, 9) ^ gm(a2, 14) ^ gm(a3, 11); s[i + 3] = gm(a0, 11) ^ gm(a1, 13) ^ gm(a2, 9) ^ gm(a3, 14); } };

function aesExpand(key) {
  const w = new Uint8Array(176); w.set(key); let r = 1; const t = new Uint8Array(4);
  for (let i = 16; i < 176; i += 4) {
    t.set(w.subarray(i - 4, i));
    if (i % 16 === 0) { const tmp = t[0]; t[0] = AS[t[1]] ^ r; t[1] = AS[t[2]]; t[2] = AS[t[3]]; t[3] = AS[tmp]; r = gm(r, 2); }
    for (let j = 0; j < 4; j++) w[i + j] = w[i - 16 + j] ^ t[j];
  }
  return w;
}

function aesDecBlock(blk, w) {
  const s = blk.slice(); add(s, w.subarray(160, 176));
  for (let r = 9; r > 0; r--) { invShift(s); for (let i = 0; i < 16; i++) s[i] = ASI[s[i]]; add(s, w.subarray(r * 16, r * 16 + 16)); invMix(s); }
  invShift(s); for (let i = 0; i < 16; i++) s[i] = ASI[s[i]]; add(s, w.subarray(0, 16));
  return s;
}

function aesEncBlock(blk, w) {
  const s = blk.slice(); add(s, w.subarray(0, 16));
  for (let r = 1; r <= 10; r++) { for (let i = 0; i < 16; i++) s[i] = AS[s[i]]; shift(s); if (r < 10) mix(s); add(s, w.subarray(r * 16, r * 16 + 16)); }
  return s;
}

const cbcDec = (d, iv, x, bs) => {
  let p = iv; const o = new Uint8Array(x.length);
  for (let i = 0; i < x.length; i += bs) {
    let b = x.subarray(i, i + bs);
    if (b.length < bs) { const t = new Uint8Array(bs); t.set(b); b = t; }
    const y = d(b);
    for (let j = 0; j < bs && i + j < o.length; j++) o[i + j] = y[j] ^ p[j];
    p = b;
  }
  return o;
};
const cfbDec = (e, iv, x, bs) => { let p = iv, o = new Uint8Array(x.length); for (let i = 0; i < x.length; i += bs) { const b = x.subarray(i, i + bs), k = e(p); for (let j = 0; j < b.length; j++) o[i + j] = b[j] ^ k[j]; p = b; } return o; };

const AW = aesExpand(hex("30313233343536373839313233343536"));
const IV_AES = hex("32303135303330313230313233343536");
const KEY_DES = hex("6473617764663334656562474648495452355554396b5330");
const DK = [0, 8, 16].map((o) => desSubkeys(KEY_DES.subarray(o, o + 8)));
const ad = (b) => aesDecBlock(b, AW), ae = (b) => aesEncBlock(b, AW);
const dd = (b) => desBlock(desBlock(desBlock(b, DK[0], true), DK[1], false), DK[2], true);
const de = (b) => desBlock(desBlock(desBlock(b, DK[2], false), DK[1], true), DK[0], false);

const txt = (b, bs) => {
  let n = 0; const l = b[b.length - 1];
  if (l > 0 && l <= bs) { let ok = true; for (let i = 0; i < l; i++) if (b[b.length - 1 - i] !== l) { ok = false; break; } if (ok) n = l; }
  return new TextDecoder("utf-8").decode(b.subarray(0, b.length - n));
};

function decryptBody(raw) {
  const limpio = String(raw).replace(/\s+/g, "");
  let ultimo = "";
  for (const intento of [limpio, limpio.replace(/^SHOK/, "")]) {
    try {
      const p = txt(cbcDec(ad, IV_AES, B(intento), 16), 16);
      if (/^\s*[\[{]/.test(p)) return p;
      if (!ultimo) ultimo = p;
    } catch (e) {}
  }
  return ultimo;
}

const HOST = "https://movievn.z3azky.com";
const SALT = "47Q8tBqO4YqrMHf4";
const VERSION = "40000";
const PLAY_PATH = "/api/vod/play";

// MD5 propio (el sandbox no trae crypto). Devuelve el hash en hexadecimal.
function md5(str) {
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
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      const sh = R[(i >> 4) * 4 + (i % 4)];
      const x = (A + F + K[i] + (w[o + g] | 0)) | 0;
      A = D; D = C; C = B;
      B = (B + ((x << sh) | (x >>> (32 - sh)))) | 0;
    }
    a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
  }
  let out = "";
  [a0, b0, c0, d0].forEach((v) => { for (let i = 0; i < 4; i++) out += ("0" + ((v >>> (i * 8)) & 255).toString(16)).slice(-2); });
  return out;
}

const store = {
  async get(k) { return kino.storage.getItem ? kino.storage.getItem(k) : kino.storage.get(k); },
  async set(k, v) { return kino.storage.setItem ? kino.storage.setItem(k, v) : kino.storage.set(k, v); }
};

async function deviceId() {
  let d = await store.get("did");
  if (!d) {
    d = "";
    for (let i = 0; i < 16; i++) d += "0123456789abcdef"[Math.floor(Math.random() * 16)];
    await store.set("did", d);
  }
  return d;
}

async function raw(path, form, signedForm, sess) {
  const d = await deviceId();
  const ct = String(Date.now());
  const sign = md5(SALT + d + ct).toUpperCase();
  if (signedForm) form += "&cur_time=" + ct + "&sign=" + sign;
  const res = await kino.fetch(HOST + path, {
    method: "POST",
    headers: {
      "User-Agent": "okhttp/4.9.3",
      app_id: "movievn", package_name: "com.movievn.cinevi", version: VERSION,
      sys_platform: "2", mob_mfr: "xiaomi", mobmodel: "M2101K7AG", sysrelease: "12",
      device_id: d, androidid: d, gaid: "00000000-0000-0000-0000-000000000000",
      channel_code: "movievn_1006", cur_time: ct, sign,
      token: sess ? sess.token : "", user_id: sess ? String(sess.uid) : "",
      is_vvv: "0", is_language: "es", is_display: "es", app_language: "es", en_al: "0",
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: form,
    timeoutMs: 15000
  });
  if (!res.ok) throw kino.error("unavailable", "http " + res.status, { userMessage: "CineVN no respondió. Inténtalo de nuevo en un momento." });
  const crudo = String(await res.text());
  const vista = (t) => String(t).slice(0, 48).replace(/[^\x20-\x7e]/g, "?");
  let texto = "";
  if (/^\s*[\[{]/.test(crudo)) {
    texto = crudo; // respuesta sin cifrar (por ejemplo un aviso de error)
  } else {
    try { texto = decryptBody(crudo); } catch (e) {
      kino.log("cinevn " + path + ": no se pudo descifrar; http " + res.status + "; largo " + crudo.length + "; inicio: " + vista(crudo));
      throw kino.error("unavailable", "respuesta ilegible", { userMessage: "CineVN respondió algo que no se puede leer." });
    }
  }
  try {
    return JSON.parse(texto);
  } catch (e) {
    kino.log("cinevn " + path + ": no es JSON; http " + res.status + "; largo crudo " + crudo.length + "; inicio crudo: " + vista(crudo) + "; inicio descifrado: " + vista(texto));
    throw kino.error("unavailable", "respuesta no válida", { userMessage: "CineVN respondió algo que no se puede leer." });
  }
}

async function session() {
  const c = await store.get("sess");
  if (c) return JSON.parse(c);
  const j = await raw("/api/public/init", "invited_by=&is_install=0", false, null);
  const u = (j.result && j.result.user_info) || {};
  const s = { token: u.token || "", uid: u.user_id || 0 };
  if (s.token) await store.set("sess", JSON.stringify(s));
  return s;
}

async function post(path, form, signedForm, retry) {
  const s = path === "/api/public/init" ? null : await session();
  const j = await raw(path, form, signedForm, s);
  if (j.code === 40001 && !retry) { await store.set("sess", ""); return post(path, form, signedForm, true); }
  if (j.code !== 10000) throw kino.error(j.code === 40001 ? "auth_required" : "unavailable", "código " + j.code, { userMessage: "CineVN rechazó la petición. Inténtalo más tarde." });
  return j.result !== undefined ? j.result : j;
}

const arr = (j) => Array.isArray(j) ? j : (j && (j.list || j.data || j.vod_list || j.items)) || [];
const one = (o, ...k) => { for (const n of k) if (o[n] !== undefined && o[n] !== null && o[n] !== "") return o[n]; return ""; };

// No se sabe con certeza qué campo marca una serie: se usan pistas.
function esSerie(v) {
  const total = Number(one(v, "vod_total", "total")) || 0;
  const nota = String(one(v, "vod_remarks", "remarks", "netCineVarListVod_remarks"));
  return total > 1 || /\b(ep|eps|cap|capitulo|episodio)s?\b\.?\s*\d+|\d+\s*(eps|episodios|capitulos)|集|season|temporada|\bS\d+/i.test(nota);
}

function claves(o) {
  try { return Object.keys(o || {}).slice(0, 40).join(","); } catch (e) { return "?"; }
}

function toItem(v) {
  const vid = String(one(v, "vod_id", "id", "netCineVarListVod_id"));
  const serie = esSerie(v);
  return {
    id: vid,
    ref: vid,
    kind: serie ? "series" : "movie",
    genres: serie ? ["series"] : ["peliculas"],
    title: String(one(v, "vod_name", "name", "netCineVarListVod_name")),
    poster: String(one(v, "vod_pic", "pic", "netCineVarListVod_pic")),
    year: one(v, "vod_year", "year"),
    plot: String(one(v, "vod_blurb", "blurb", "vod_content"))
  };
}

export async function search(arg) {
  await kino.sleep(0);
  const o = arg && typeof arg === "object" ? arg : { query: arg };
  const q = String(o.query != null ? o.query : (o.q != null ? o.q : "")).trim();
  const page = Number(o.cursor) || 1;
  if (!q) return { items: [] };
  const j = await post("/api/search/result", "kw=" + encodeURIComponent(q) + "&page=" + page + "&psize=20");
  const lista = arr(j);
  try { kino.log("cinevn búsqueda: " + lista.length + " resultados; campos: " + claves(lista[0])); } catch (e) {}
  const items = lista.map(toItem).filter((i) => i.id);
  const out = { items };
  if (items.length >= 20) out.next = String(page + 1);
  return out;
}

export async function home() {
  await kino.sleep(0);
  const j = await post("/api/public/init", "invited_by=&is_install=0");
  const conf = (j && j.sys_conf) || {};
  const palabras = [];
  const push = (s) => { s = String(s || "").trim(); if (s && palabras.indexOf(s) < 0) palabras.push(s); };
  String(conf.eye_search_keyword || "").split(",").forEach(push);
  String(conf.vod_tags || "").split(",").forEach(push);
  const filas = [];
  for (let i = 0; i < palabras.length && filas.length < 6; i++) {
    try {
      const r = await post("/api/search/result", "kw=" + encodeURIComponent(palabras[i]) + "&page=1&psize=20");
      const items = arr(r).map(toItem).filter((x) => x.id);
      if (items.length) filas.push({ id: "f" + filas.length, title: palabras[i], genre: "peliculas", items });
    } catch (e) {}
  }
  if (!filas.length) {
    const l = arr(j);
    if (l.length) filas.push({ id: "recientes", title: "Recién agregado", genre: "peliculas", items: l.map(toItem).filter((x) => x.id) });
  }
  return filas;
}

export async function details(ref) {
  const j = await post("/api/vod/info_new", "vod_id=" + encodeURIComponent(ref), true);
  const v = Array.isArray(j) ? j[0] || {} : j;
  const item = toItem(v);
  const srcs = arr(v.tk_list || v.list || v.play_list || []).map((t) => ({
    label: String(one(t, "netCineVarListVod_name", "name", "show")),
    ref: String(one(t, "netCineVarListVod_url", "vod_url", "url"))
  })).filter((s) => s.ref);
  const direct = one(v, "vod_url", "netCineVarListVod_url");
  if (!srcs.length && direct) srcs.push({ label: "Directo", ref: String(direct) });
  return { item, sources: srcs };
}

export async function episodes(ref) {
  await kino.sleep(0);
  const j = await post("/api/vod/info_new", "vod_id=" + encodeURIComponent(String(ref || "")), true);
  const v = Array.isArray(j) ? j[0] || {} : j;
  let lista = arr(v.tk_list || v.list || v.play_list || []);
  try { kino.log("cinevn info campos: " + claves(v) + " | entradas: " + lista.length + " | campos de una entrada: " + claves(lista[0])); } catch (e) {}
  if (!lista.length && typeof v.vod_play_url === "string" && v.vod_play_url) {
    lista = v.vod_play_url.split("$$$")[0].split("#").map((x) => { const p = x.split("$"); return { name: p[0], url: p[1] || p[0] }; });
  }
  const out = [];
  for (let i = 0; i < lista.length && out.length < 3000; i++) {
    const t = lista[i];
    const u = String(one(t, "netCineVarListVod_url", "vod_url", "url"));
    if (!u) continue;
    const nombre = String(one(t, "netCineVarListVod_name", "name", "show")) || ("Episodio " + (i + 1));
    const n = Number((/\d+/.exec(nombre) || [])[0]) || (i + 1);
    out.push({ season: 1, number: n, ref: u, title: nombre.slice(0, 120) });
  }
  if (!out.length) throw kino.error("not_found", "sin episodios", { userMessage: "CineVN no trae episodios para este título." });
  return { episodes: out };
}

export async function resolve(ref) {
  await kino.sleep(0);
  ref = String(ref || "");
  if (/^https?:/.test(ref)) return { url: ref, mime: ref.indexOf(".m3u8") > -1 ? "application/vnd.apple.mpegurl" : "video/mp4" };
  const j = await post(PLAY_PATH, "vod_id=" + encodeURIComponent(ref) + "&audio_type=0", true);
  const u = (j && (j.url || j.vod_url || (j.data && (j.data.url || j.data.vod_url)))) || "";
  if (!u) throw kino.error("not_found", "sin enlace", { userMessage: "CineVN no tiene video para este título." });
  return { url: String(u), mime: String(u).indexOf(".m3u8") > -1 ? "application/vnd.apple.mpegurl" : "video/mp4" };
}