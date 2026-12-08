import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const iconsDir = resolve(root, 'public', 'icons')
mkdirSync(iconsDir, { recursive: true })

const CRC_TABLE = new Uint32Array(256)
for (let n = 0; n < 256; n += 1) {
  let c = n
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  CRC_TABLE[n] = c
}

function crc32(buffer) {
  let crc = 0xffffffff
  for (const value of buffer) crc = CRC_TABLE[(crc ^ value) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const name = Buffer.from(type)
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])), 0)
  return Buffer.concat([length, name, data, checksum])
}

function png(size, paint) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y += 1) {
    const row = (size * 4 + 1) * y
    raw[row] = 0
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = paint(x, y, size)
      const index = row + 1 + x * 4
      raw[index] = r
      raw[index + 1] = g
      raw[index + 2] = b
      raw[index + 3] = a
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8
  header[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

function blend(base, over, alpha) {
  const t = alpha / 255
  return [
    Math.round(base[0] * (1 - t) + over[0] * t),
    Math.round(base[1] * (1 - t) + over[1] * t),
    Math.round(base[2] * (1 - t) + over[2] * t),
    255,
  ]
}

function paintIcon(x, y, size, inset) {
  const background = [24, 48, 72]
  const nx = x / (size - 1)
  const ny = y / (size - 1)
  if (nx < inset || ny < inset || nx > 1 - inset || ny > 1 - inset) return [...background, 255]
  const left = 0.28
  const right = 0.72
  const axis = 0.62
  const mid = (left + right) / 2
  const scale = 2.15
  const mathY = (nx - left) * (nx - right)
  const curveY = axis - mathY * scale * 4.2
  const width = 2.2 / size
  let pixel = background
  if (Math.abs(ny - axis) < 0.008) pixel = blend(pixel, [186, 198, 210], 180)
  if (Math.abs(nx - mid) < 0.007 && ny > 0.34 && ny < axis) pixel = blend(pixel, [217, 164, 65], 230)
  if (Math.abs(ny - curveY) < width + 0.004 && nx > left - 0.04 && nx < right + 0.04) {
    pixel = blend(pixel, [244, 241, 234], 255)
  }
  const dots = [
    [left, axis, [96, 165, 250]],
    [right, axis, [45, 212, 191]],
    [mid, axis - (mid - left) * (right - mid) * scale * 4.2, [196, 181, 253]],
  ]
  for (const [dx, dy, colour] of dots) {
    const distance = Math.hypot(nx - dx, ny - dy)
    if (distance < 0.034) pixel = blend(pixel, colour, 255)
    else if (distance < 0.048) pixel = blend(pixel, [244, 241, 234], 255)
  }
  return [...pixel, 255]
}

function write(name, size, inset) {
  writeFileSync(resolve(iconsDir, name), png(size, (x, y, s) => paintIcon(x, y, s, inset)))
}

write('icon-192.png', 192, 0)
write('icon-512.png', 512, 0)
write('icon-maskable-512.png', 512, 0.08)
writeFileSync(resolve(root, 'public', 'apple-touch-icon.png'), png(180, (x, y, s) => paintIcon(x, y, s, 0)))

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Finding the Unknown">
  <rect width="64" height="64" rx="14" fill="#183048"/>
  <path d="M10 42c8-18 14-22 22-22s14 4 22 22" fill="none" stroke="#f4f1ea" stroke-width="3" stroke-linecap="round"/>
  <path d="M32 20v22" stroke="#d9a441" stroke-width="2" stroke-dasharray="2 3"/>
  <circle cx="18" cy="42" r="4" fill="#60a5fa"/>
  <circle cx="46" cy="42" r="4" fill="#2dd4bf"/>
  <circle cx="32" cy="28" r="3.5" fill="#c4b5fd"/>
</svg>`
writeFileSync(resolve(root, 'public', 'favicon.svg'), favicon)
console.log('Icons written')
