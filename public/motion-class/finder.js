// Intent-first lookup. Node names and missing models were read from the class server on 2026-12-22.
const OK = 'ok'
const NO = 'no'
const OTHER = 'other'
const LABEL = { ok: '今天就能做', no: '這台還沒裝模型', other: '用別的工具比較快' }
const ITEMS = [
  {
    want: '用一句話畫出一張圖',
    s: OK,
    use: '密技 1',
    key: '改黃色格子的句子。',
    node: 'CLIP Text Encode、KSampler',
    more: '文字 生成 開始 提示詞',
  },
  {
    want: '同一張圖，只換天氣、時間或衣服顏色',
    s: OK,
    use: '密技 2',
    key: '兩邊種子一樣，句子只改一個詞。只適合你自己用 ComfyUI 生成的圖；別處來的圖，用密技 3，看 0.60 那張。',
    node: 'KSampler 的 seed',
    more: '下雪 下雨 晚上 白天 顏色 種子',
  },
  {
    want: '圖不錯，但想看看別種可能',
    s: OK,
    use: '密技 6',
    key: '換海選的種子，一次看四張草稿。',
    node: 'KSampler 的 seed',
    more: '重抽 換一張 草稿 版本',
  },
  {
    want: '指定東西的位置：樹在左、房子在右',
    s: OK,
    use: '密技 3',
    key: '用粗筆把色塊畫上去，denoise 用 0.85。',
    node: 'Painter、VAE Encode',
    more: '構圖 草圖 位置 排列',
  },
  {
    want: '把手繪草圖變成完稿',
    s: OK,
    use: '密技 3',
    key: '把草圖換成你的檔案，句子說明你畫了什麼。',
    node: 'Load Image、VAE Encode',
    more: '手繪 線稿 上色 掃描',
  },
  {
    want: '把整張圖換成另一種畫風',
    s: OK,
    use: '密技 3',
    key: '放進原圖，句子改畫風。0.60 留得住人物，0.85 會整張重畫。',
    node: 'KSampler 的 denoise',
    more: '風格 水彩 油畫 蠟筆',
  },
  {
    want: '修好手、眼睛或某個小地方',
    s: OK,
    use: '密技 4',
    key: '右鍵開遮罩編輯器，只塗壞掉的地方。',
    node: 'Set Latent Noise Mask',
    more: '手指 臉 壞掉 局部 重畫',
  },
  {
    want: '拿掉或加上一個小東西',
    s: OK,
    use: '密技 4',
    key: '塗住那個位置，句子寫修好後的整張圖。',
    node: 'Set Latent Noise Mask、Grow Mask',
    more: '路人 移除 刪除 新增 道具',
  },
  {
    want: '同一個角色，出現在好幾頁',
    s: OK,
    use: '密技 5',
    key: '角色只在角色卡寫一次。臉還是會有小差別，要自己校對。',
    node: 'Text (Multiline)、Concatenate Text',
    more: '一致性 連續 繪本 換裝',
  },
  {
    want: '先看很多張草稿，再精修一張',
    s: OK,
    use: '密技 6',
    key: '先挑第幾張，從 0 開始數。',
    node: 'Get Latent From Batch、Upscale Latent By',
    more: '海選 挑選 放大 細節',
  },
  {
    want: '看出兩張圖到底哪裡不一樣',
    s: OK,
    use: '密技 2',
    key: '滑鼠在比較圖上左右移。',
    node: 'Compare Images',
    more: '比較 對照 前後',
  },
  {
    want: '找回上次那張圖是怎麼做的',
    s: OK,
    use: '密技 1',
    key: '把 PNG 原檔拖進畫布。截圖和 JPG 不行。',
    node: '不用加節點',
    more: '存檔 還原 作業 提示詞 找回',
  },
  {
    want: '把角色的背景去掉',
    s: NO,
    use: '先請它畫在純白背景上，再用鏡頭機的「角色分層」',
    key: 'ComfyUI 有去背節點，但這台沒有它要的模型。',
    node: 'Remove Background',
    more: '去背 透明 背景 分層',
  },
  {
    want: '把小圖變成可以印刷的大圖',
    s: NO,
    use: '先問老師；密技 6 只能放大它自己畫的草稿',
    key: '放大現成的圖需要放大模型，這台還沒裝。',
    node: 'Upscale Image (using Model)',
    more: '放大 解析度 印刷 清楚',
  },
  {
    want: '學會某個固定畫風或角色',
    s: NO,
    use: '今天先用密技 5 的角色卡',
    key: '這叫 LoRA，要另外下載或訓練。',
    node: 'Load LoRA',
    more: '訓練 風格 lora 模型',
  },
  {
    want: '照著指定的姿勢畫',
    s: NO,
    use: '今天先用密技 3，把姿勢的色塊畫出來',
    key: '這叫 ControlNet，要另外的模型。',
    node: 'Load ControlNet Model',
    more: '姿勢 動作 骨架 pose',
  },
  {
    want: '讓插畫裡的雲、雨、頭髮動起來',
    s: NO,
    use: '今天用 Flow',
    key: 'ComfyUI 可以用 Wan2.2 做，但模型很大，這台放不下。',
    node: 'Wan22ImageToVideoLatent',
    more: '影片 動畫 動態 動起來 kling',
  },
  {
    want: '讓鏡頭推近、拉遠或橫移',
    s: OTHER,
    use: '鏡頭機',
    key: '圖一筆都不會變，也不用排隊。',
    node: '',
    more: '運鏡 動態 影片 zoom',
    href: 'index.html#camera',
  },
  {
    want: '在圖上放書名或旁白',
    s: OTHER,
    use: 'Canva 或排版軟體',
    key: '讓 AI 寫字容易出錯，之後也不好改。',
    node: '',
    more: '文字 字幕 標題 排版 中文',
  },
  {
    want: '把好幾頁接成一支影片',
    s: OTHER,
    use: '剪輯軟體',
    key: '還要配旁白和音樂，用時間軸比較快。',
    node: '',
    more: '剪接 音樂 配音 轉場',
  },
]
const $ = (id) => document.getElementById(id)
let filter = ''

function render() {
  const words = $('q').value.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const hits = ITEMS.filter((item) => {
    const text = Object.values(item).join(' ').toLowerCase()
    return (!filter || item.s === filter) && words.every((w) => text.includes(w))
  })
  $('list').replaceChildren(
    ...hits.map((item) => {
      const li = document.createElement('li')
      const title = document.createElement('h3')
      title.textContent = item.want
      const body = document.createElement('div')
      const tag = document.createElement('p')
      tag.className = `tag ${item.s}`
      tag.textContent = LABEL[item.s]
      const use = document.createElement('p')
      const strong = document.createElement(item.href ? 'a' : 'b')
      if (item.href) strong.href = item.href
      strong.textContent = item.use
      use.append('用：', strong)
      const key = document.createElement('p')
      key.textContent = item.key
      body.append(tag, use, key)
      if (item.node) {
        const node = document.createElement('p')
        const code = document.createElement('code')
        code.textContent = item.node
        node.append('它的名字：', code)
        body.append(node)
      }
      li.append(title, body)
      return li
    })
  )
  $('count').textContent = hits.length
    ? `找到 ${hits.length} 個`
    : '沒有找到。換個說法，或往下用「讓 AI 幫你翻譯」。'
}

for (const [value, text] of [['', '全部'], ...Object.entries(LABEL)]) {
  const b = document.createElement('button')
  b.type = 'button'
  b.textContent = text
  b.setAttribute('aria-pressed', String(value === ''))
  b.onclick = () => {
    filter = value
    for (const other of $('filters').children)
      other.setAttribute('aria-pressed', String(other === b))
    render()
  }
  $('filters').append(b)
}
$('q').oninput = render
render()

function ask() {
  $('askout').textContent = `我是設計系學生，用 ComfyUI 0.47。請用繁體中文、白話回答。
我手上有：${$('a1').value}
我想變成：${$('a2').value}
不能變的是：${$('a3').value}

這台只有 Z-Image-Turbo（z_image_turbo_bf16、qwen_3_4b、ae），跑 8 步、cfg 1。沒有自訂節點，也沒有 LoRA、ControlNet、放大、去背和影片模型。

請依序告訴我：
1. 這個做法在 ComfyUI 裡叫什麼，用一句話解釋。
2. 只用內建節點能不能做到。不能就直接說不能，並建議別的工具。
3. 能做到的話，要加哪幾個節點、接在哪裡、只要改哪一格。
4. 最可能失敗在哪裡，我要看畫面的什麼地方。
不確定的節點名稱請標明「不確定」，不要編。`
  $('askok').textContent = ''
}
for (const id of ['a1', 'a2', 'a3']) $(id).oninput = ask
ask()
$('askcopy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('askout').textContent)
    $('askok').textContent = '複製好了'
  } catch {
    getSelection().selectAllChildren($('askout'))
    $('askok').textContent = '已選取，請按 Ctrl+C 或 ⌘C'
  }
}
