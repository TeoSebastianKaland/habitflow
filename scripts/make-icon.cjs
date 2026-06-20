/*
  HabitFlow app-icon generator. Dependency-free: supersampled signed-distance
  rendering encoded to PNG with Node's built-in zlib. Produces a 1024x1024
  opaque, full-bleed icon (iOS applies its own squircle mask, so we do NOT
  round the corners ourselves).

  Mark: a single clean rounded checkmark (completion) in deep ink on a soft
  warm-paper background. Minimal and restrained — the app's neutral identity,
  colour held back rather than a flashy field.

  Usage: node scripts/make-icon.cjs <outfile.png>
*/
const fs = require("fs")
const zlib = require("zlib")

const W = 1024
const H = 1024
const SS = 4 // supersampling factor (SS*SS samples per pixel)

// ---- helpers --------------------------------------------------------------
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x)
const lerp = (a, b, t) => a + (b - a) * t
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}
function mix(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]
}
// distance from point to segment AB
function segDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax
  const vy = by - ay
  const wx = px - ax
  const wy = py - ay
  const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy), 0, 1)
  const cx = ax + vx * t
  const cy = ay + vy * t
  const dx = px - cx
  const dy = py - cy
  return Math.sqrt(dx * dx + dy * dy)
}

// ---- geometry / palette ---------------------------------------------------
// Checkmark as two thick, round-capped segments (union gives a round join).
// A calm, classic check with a gentle rise — centered, restrained, minimal.
const A = [296, 528]
const B = [452, 680]
const C = [756, 344]
const HW = 46 // stroke half-width -> ~92px stroke (clean, still reads when tiny)

function checkSDF(x, y) {
  const d = Math.min(
    segDist(x, y, A[0], A[1], B[0], B[1]),
    segDist(x, y, B[0], B[1], C[0], C[1]),
  )
  return d - HW
}

const TL = [247, 245, 239] // soft warm paper (top)
const BR = [233, 230, 221] // quiet paper (bottom)
const CHECK_TOP = [40, 36, 29] // deep ink (a hair lighter up top)
const CHECK_BOT = [33, 30, 24] // brand ink (#211E18)

function shade(x, y) {
  // very soft top->bottom paper gradient
  const t = y / H
  let col = mix(TL, BR, t)

  // barely-there center lift, so the field reads like paper, not flat fill
  const hx = x - 512
  const hy = y - 470
  const glow = smoothstep(620, 0, Math.sqrt(hx * hx + hy * hy))
  col = [col[0] + 6 * glow, col[1] + 6 * glow, col[2] + 7 * glow]

  // soft, light drop shadow under the check for a touch of depth
  const sd = checkSDF(x, y - 14)
  const shadow = smoothstep(34, -8, sd)
  col = [
    col[0] * (1 - 0.1 * shadow),
    col[1] * (1 - 0.1 * shadow),
    col[2] * (1 - 0.1 * shadow),
  ]

  // the checkmark itself — clean ink, no sparkles, no flash
  if (checkSDF(x, y) <= 0) {
    const ty = smoothstep(344, 680, y)
    col = mix(CHECK_TOP, CHECK_BOT, ty)
  }

  return col
}

// ---- render (supersampled) ------------------------------------------------
const raw = Buffer.alloc(H * (1 + W * 3))
for (let y = 0; y < H; y++) {
  const rowStart = y * (1 + W * 3)
  raw[rowStart] = 0 // PNG filter type 0 (None)
  for (let x = 0; x < W; x++) {
    let r = 0
    let g = 0
    let b = 0
    for (let sy = 0; sy < SS; sy++) {
      for (let sx = 0; sx < SS; sx++) {
        const px = x + (sx + 0.5) / SS
        const py = y + (sy + 0.5) / SS
        const c = shade(px, py)
        r += c[0]
        g += c[1]
        b += c[2]
      }
    }
    const n = SS * SS
    const o = rowStart + 1 + x * 3
    raw[o] = clamp(Math.round(r / n), 0, 255)
    raw[o + 1] = clamp(Math.round(g / n), 0, 255)
    raw[o + 2] = clamp(Math.round(b / n), 0, 255)
  }
}

// ---- PNG encode -----------------------------------------------------------
const crcTable = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, "ascii")
  const body = Buffer.concat([typeBuf, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([len, body, crc])
}
const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(W, 0)
ihdr.writeUInt32BE(H, 4)
ihdr[8] = 8 // bit depth
ihdr[9] = 2 // color type: truecolor RGB (no alpha -> opaque, App Store safe)
ihdr[10] = 0
ihdr[11] = 0
ihdr[12] = 0
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
])

const out = process.argv[2] || "icon.png"
fs.writeFileSync(out, png)
console.log(`wrote ${out} (${W}x${H}, ${png.length} bytes)`)
