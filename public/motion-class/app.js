// Motion class tools. Everything runs in the browser; no file leaves the computer.
const $ = (id) => document.getElementById(id)
const canvas = $('cv')
const ctx = canvas.getContext('2d')
const W = canvas.width
const H = canvas.height
const drops = Array.from({ length: 170 }, (_, i) => ({
  x: (i * 197.3) % (W + 200),
  y: (i * 91.7) % H,
  len: 16 + (i % 5) * 6,
  speed: 2 + (i % 3),
}))

let background = null
let layer = null
let startedAt = performance.now()
let recording = false

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('這個檔案打不開，請換成 PNG 或 JPG。'))
    img.src = src
  })

// Turn the white area connected to the border transparent; inner whites stay.
function cutWhite(img) {
  const scale = Math.min(1, 1200 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * scale)
  c.height = Math.round(img.height * scale)
  const g = c.getContext('2d')
  g.drawImage(img, 0, 0, c.width, c.height)
  const data = g.getImageData(0, 0, c.width, c.height)
  const px = data.data
  const w = c.width
  const h = c.height
  const seen = new Uint8Array(w * h)
  const stack = []
  for (let x = 0; x < w; x++) stack.push(x, x + (h - 1) * w)
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1)
  while (stack.length) {
    const p = stack.pop()
    if (seen[p]) continue
    seen[p] = 1
    const i = p * 4
    if (px[i + 3] !== 0 && Math.min(px[i], px[i + 1], px[i + 2]) < 236) continue
    px[i + 3] = 0
    const x = p % w
    if (x > 0) stack.push(p - 1)
    if (x < w - 1) stack.push(p + 1)
    if (p >= w) stack.push(p - w)
    if (p < w * (h - 1)) stack.push(p + w)
  }
  g.putImageData(data, 0, 0)
  return c
}

function draw(progress) {
  const t = progress * progress * (3 - 2 * progress)
  const amount = Number($('amount').value) / 100
  const move = $('move').value
  ctx.fillStyle = '#14294d'
  ctx.fillRect(0, 0, W, H)
  if (!background) return
  const pan = move === 'left' || move === 'right'
  let zoom = 1
  if (move === 'in') zoom = 1 + amount * t
  if (move === 'out') zoom = 1 + amount * (1 - t)
  if (pan) zoom = 1 + amount
  const cover = Math.max(W / background.width, H / background.height) * zoom
  const bw = background.width * cover
  const bh = background.height * cover
  let fx = Number($('fx').value) / 100
  const fy = Number($('fy').value) / 100
  if (pan) fx = move === 'right' ? t : 1 - t
  ctx.drawImage(background, (W - bw) * fx, (H - bh) * fy, bw, bh)
  if (layer) {
    const lh = H * (Number($('ls').value) / 100) * (pan ? 1 : zoom)
    const lw = (layer.width / layer.height) * lh
    // The nearer layer travels twice as far as the background.
    const shift = pan ? (move === 'right' ? 0.5 - t : t - 0.5) * W * amount * 2 : 0
    const lx = (W - lw) * (Number($('lx').value) / 100) + shift
    ctx.drawImage(layer, lx, (H - lh) * (Number($('ly').value) / 100), lw, lh)
  }
  if ($('rain').checked) {
    const s = progress * Number($('secs').value)
    ctx.strokeStyle = 'rgba(225,238,250,.62)'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (const d of drops) {
      const y = (d.y + s * d.speed * 260) % (H + 60)
      const x = d.x - y * 0.16
      ctx.moveTo(x, y - 30)
      ctx.lineTo(x - d.len * 0.16, y - 30 + d.len)
    }
    ctx.stroke()
  }
  const text = $('nocap').checked ? '' : $('cap').value.trim()
  if (text) {
    let size = 44
    const font = () => `600 ${size}px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif`
    ctx.font = font()
    while (ctx.measureText(text).width > W - 160 && size > 22) {
      size -= 2
      ctx.font = font()
    }
    const tw = ctx.measureText(text).width
    ctx.fillStyle = 'rgba(251,246,234,.92)'
    ctx.fillRect((W - tw) / 2 - 28, H - 106, tw + 56, 72)
    ctx.fillStyle = '#14294d'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, W / 2, H - 69)
  }
}

function frame(now) {
  const ms = Number($('secs').value) * 1000
  const elapsed = now - startedAt
  draw(Math.min(1, Math.max(0, elapsed / ms)))
  if (!recording && elapsed > ms + 900) startedAt = now
  requestAnimationFrame(frame)
}

const replay = () => {
  if (!recording) startedAt = performance.now()
}

async function useSample(id) {
  const s = window.SAMPLES.find((item) => item.id === id)
  background = await loadImage(s.src)
  layer = s.layer ? cutWhite(await loadImage(s.layer)) : null
  $('fx').value = s.fx ?? 50
  $('fy').value = s.fy ?? 50
  $('cap').value = s.caption
  $('move').value = s.move
  replay()
}

async function fromFile(input, apply) {
  const file = input.files[0]
  if (!file) return
  const url = URL.createObjectURL(file)
  try {
    apply(await loadImage(url))
    $('cam-status').textContent = `已放進 ${file.name}`
    replay()
  } catch (error) {
    $('cam-status').textContent = error.message
  } finally {
    URL.revokeObjectURL(url)
  }
}

function saveVideo() {
  if (!window.MediaRecorder || !canvas.captureStream) {
    $('cam-status').textContent = '這個瀏覽器不能存影片，請改用電腦版 Chrome。'
    return
  }
  const type = [
    'video/mp4;codecs=avc1.42E01F',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm',
  ].find((t) => MediaRecorder.isTypeSupported(t))
  const seconds = Number($('secs').value)
  const recorder = new MediaRecorder(canvas.captureStream(30), {
    mimeType: type,
    videoBitsPerSecond: 8_000_000,
  })
  const chunks = []
  const controls = [...$('cam').elements]
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  recorder.onstop = () => {
    recording = false
    for (const el of controls) el.disabled = false
    const video = new Blob(chunks, { type })
    // A busy computer can deliver no frames; never hand over an empty file.
    if (video.size < 10_000) {
      $('cam-status').textContent = '電腦太忙，沒有錄到。請關掉其他分頁，再按一次「存成影片」。'
      replay()
      return
    }
    const ext = type.startsWith('video/mp4') ? 'mp4' : 'webm'
    const a = document.createElement('a')
    a.href = URL.createObjectURL(video)
    a.download = `鏡頭機${$('nocap').checked ? '_盲選版' : ''}.${ext}`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000)
    $('cam-status').textContent = `存好了，在「下載」資料夾：${a.download}`
    replay()
  }
  recording = true
  for (const el of controls) el.disabled = true
  $('cam-status').textContent = `錄影中，請等 ${seconds} 秒，不要切換分頁。`
  startedAt = performance.now()
  recorder.start()
  setTimeout(() => recorder.stop(), seconds * 1000 + 300)
}

for (const s of window.SAMPLES) $('sample').add(new Option(s.name, s.id))
$('sample').onchange = (e) => useSample(e.target.value)
$('bg').onchange = (e) =>
  fromFile(e.target, (img) => {
    background = img
    layer = null
    $('cap').value = ''
  })
$('layer').onchange = (e) =>
  fromFile(e.target, (img) => {
    layer = cutWhite(img)
  })
$('drop-layer').onclick = () => {
  layer = null
  $('layer').value = ''
}
$('amount').oninput = () => {
  $('amount-out').textContent = `${$('amount').value}%`
}
$('nocap').onchange = () => {
  if ($('nocap').checked) $('secs').value = '3'
  replay()
}
$('move').onchange = replay
$('secs').onchange = replay
$('play').onclick = replay
$('save').onclick = saveVideo
useSample(window.SAMPLES[0].id)
requestAnimationFrame(frame)

const makePrompt = () => {
  $('prompt').textContent =
    `以這張圖當第一格。只有一件事在動：${$('w1').value.trim()}。\n` +
    `鏡頭固定不動。${$('w2').value.trim()}全程保持不變，維持原本的繪本畫風。不要增加新的人物、物件或文字。\n` +
    '請用影片模型 Omni 1.2 Flash 生成 1 支 3 秒、360p、最低點數的版本。'
  $('copied').textContent = ''
}
$('make').onclick = makePrompt
makePrompt()
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('prompt').textContent)
    $('copied').textContent = '複製好了'
  } catch {
    getSelection().selectAllChildren($('prompt'))
    $('copied').textContent = '已選取，請按 Ctrl+C 或 ⌘C'
  }
}

const clips = [null, null]
let flipped = false
const names = ['鏡頭機版', 'AI 版']
function seat() {
  flipped = Math.random() < 0.5
  const order = flipped ? [1, 0] : [0, 1]
  ;[$('va'), $('vb')].forEach((v, i) => {
    if (clips[order[i]]) v.src = clips[order[i]]
    else v.removeAttribute('src')
  })
  $('ca').textContent = 'A'
  $('cb').textContent = 'B'
}
;['v1', 'v2'].forEach((id, i) => {
  $(id).onchange = (e) => {
    if (clips[i]) URL.revokeObjectURL(clips[i])
    clips[i] = e.target.files[0] ? URL.createObjectURL(e.target.files[0]) : null
    seat()
  }
})
$('both').onclick = () => {
  for (const v of [$('va'), $('vb')]) {
    if (!v.src) continue
    v.currentTime = 0
    v.play()
  }
}
$('reveal').onclick = () => {
  $('ca').textContent = `A 是${names[flipped ? 1 : 0]}`
  $('cb').textContent = `B 是${names[flipped ? 0 : 1]}`
}
