import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { crc32, deflateRawSync } from 'node:zlib'

/**
 * Packs the one-motion lesson as a zip that opens from disk without a server.
 *
 * It reads the built pages, so the online and offline lessons share one source.
 * Links to packed pages and files become relative; every other site link points
 * at the public site.
 */

const SITE = 'https://gloomcheng.github.io'
const ROOT = 'motion-class'
const PAGES = {
  '/animation-lab/one-motion': 'index.html',
  '/animation-lab/one-motion/worksheet': 'worksheet.html',
  '/tool-lab/comfyui-finder': 'finder.html',
}
const RENAMED = { 'practice-images': '練習圖', 'worksheet.pdf': '作業卡.pdf' }

function listFiles(directory, prefix = '') {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const name = `${prefix}${entry.name}`
    return entry.isDirectory() ? listFiles(path.join(directory, entry.name), `${name}/`) : [name]
  })
}

function collect(dist, base) {
  const files = new Map()
  const assets = new Map()
  for (const name of listFiles(path.join(dist, ROOT))) {
    if (name.endsWith('.html') || name.endsWith('.zip')) continue
    const [top, ...rest] = name.split('/')
    const target = [RENAMED[top] ?? top, ...rest].join('/')
    assets.set(`/${ROOT}/${name}`, target)
    files.set(target, fs.readFileSync(path.join(dist, ROOT, name)))
  }
  const relink = (url) => {
    const [, route, hash] = url.match(/^([^#]*)(.*)$/)
    const local = PAGES[route.replace(/\/$/, '')] ?? assets.get(route)
    if (local) return `${local}${hash}`
    if (/^\/_astro\/.+\.css$/.test(route)) {
      const target = route.slice(1)
      files.set(target, fs.readFileSync(path.join(dist, target)))
      return target
    }
    return `${SITE}${base}${url}`
  }
  for (const [route, target] of Object.entries(PAGES)) {
    const html = fs
      .readFileSync(path.join(dist, route, 'index.html'), 'utf8')
      .replace(/<link[^>]+fonts\.(?:googleapis|gstatic)\.com[^>]*>/g, '')
      .replace(/\b(href|src)="([^"]*)"/g, (match, name, url) =>
        url === base || url.startsWith(`${base}/`)
          ? `${name}="${relink(url.slice(base.length))}"`
          : match
      )
    // Browsers refuse module scripts on file://, so a bundled one would break the page.
    if (/<script[^>]+type="module"/.test(html)) {
      throw new Error(`${route} uses a module script and cannot run offline`)
    }
    files.set(target, Buffer.from(html))
  }
  return files
}

function zip(files) {
  const bodies = []
  const directory = []
  let offset = 0
  for (const [name, data] of files) {
    const fileName = Buffer.from(`${ROOT}/${name}`)
    const packed = deflateRawSync(data)
    // Shared by both records: version, UTF-8 names, deflate, 1980-01-01, checksum, sizes.
    const meta = Buffer.alloc(26)
    meta.writeUInt16LE(20, 0)
    meta.writeUInt16LE(0x0800, 2)
    meta.writeUInt16LE(8, 4)
    meta.writeUInt16LE(0x0021, 8)
    meta.writeUInt32LE(crc32(data), 10)
    meta.writeUInt32LE(packed.length, 14)
    meta.writeUInt32LE(data.length, 18)
    meta.writeUInt16LE(fileName.length, 22)
    const tail = Buffer.alloc(14)
    tail.writeUInt32LE(offset, 10)
    bodies.push(Buffer.from('PK\x03\x04', 'latin1'), meta, fileName, packed)
    directory.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), meta, tail, fileName)
    offset += 30 + fileName.length + packed.length
  }
  const index = Buffer.concat(directory)
  const end = Buffer.alloc(22)
  end.write('PK\x05\x06', 'latin1')
  end.writeUInt16LE(files.size, 8)
  end.writeUInt16LE(files.size, 10)
  end.writeUInt32LE(index.length, 12)
  end.writeUInt32LE(offset, 16)
  return Buffer.concat([...bodies, index, end])
}

export default function offlineLesson() {
  let base = ''
  return {
    name: 'offline-lesson',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = config.base.replace(/\/$/, '')
      },
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir)
        const files = collect(dist, base)
        fs.writeFileSync(path.join(dist, ROOT, `${ROOT}.zip`), zip(files))
        logger.info(`packed ${files.size} files into ${ROOT}.zip`)
      },
    },
  }
}
