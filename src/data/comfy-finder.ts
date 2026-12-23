/**
 * Intent-first ComfyUI lookup. Node names and missing models were read from the
 * class server on 2026-12-22; update both when models are installed there.
 */
export type FinderStatus = 'ready' | 'no-model' | 'other-tool'

export interface FinderItem {
  want: string
  status: FinderStatus
  use: string
  key: string
  /** Node name as shown in ComfyUI, when one is involved */
  node?: string
  /** Extra words a student may type; searched but not shown */
  keywords: string
  href?: string
}

export const finderStatus: Record<FinderStatus, string> = {
  ready: '今天就能做',
  'no-model': '這台還沒裝模型',
  'other-tool': '用別的工具比較快',
}

export const finderItems: FinderItem[] = [
  {
    want: '用一句話畫出一張圖',
    status: 'ready',
    use: '密技 1',
    key: '改黃色格子的句子。',
    node: 'CLIP Text Encode、KSampler',
    keywords: '文字 生成 開始 提示詞',
  },
  {
    want: '同一張圖，只換天氣、時間或衣服顏色',
    status: 'ready',
    use: '密技 2',
    key: '兩邊種子一樣，句子只改一個詞。只適合你自己用 ComfyUI 生成的圖；別處來的圖，用密技 3，看 0.60 那張。',
    node: 'KSampler 的 seed',
    keywords: '下雪 下雨 晚上 白天 顏色 種子',
  },
  {
    want: '圖不錯，但想看看別種可能',
    status: 'ready',
    use: '密技 6',
    key: '換海選的種子，一次看四張草稿。',
    node: 'KSampler 的 seed',
    keywords: '重抽 換一張 草稿 版本',
  },
  {
    want: '指定東西的位置：樹在左、房子在右',
    status: 'ready',
    use: '密技 3',
    key: '用粗筆把色塊畫上去，denoise 用 0.85。',
    node: 'Painter、VAE Encode',
    keywords: '構圖 草圖 位置 排列',
  },
  {
    want: '把手繪草圖變成完稿',
    status: 'ready',
    use: '密技 3',
    key: '把草圖換成你的檔案，句子說明你畫了什麼。',
    node: 'Load Image、VAE Encode',
    keywords: '手繪 線稿 上色 掃描',
  },
  {
    want: '把整張圖換成另一種畫風',
    status: 'ready',
    use: '密技 3',
    key: '放進原圖，句子改畫風。0.60 留得住人物，0.85 會整張重畫。',
    node: 'KSampler 的 denoise',
    keywords: '風格 水彩 油畫 蠟筆',
  },
  {
    want: '修好手、眼睛或某個小地方',
    status: 'ready',
    use: '密技 4',
    key: '右鍵開遮罩編輯器，只塗壞掉的地方。',
    node: 'Set Latent Noise Mask',
    keywords: '手指 臉 壞掉 局部 重畫',
  },
  {
    want: '拿掉或加上一個小東西',
    status: 'ready',
    use: '密技 4',
    key: '塗住那個位置，句子寫修好後的整張圖。',
    node: 'Set Latent Noise Mask、Grow Mask',
    keywords: '路人 移除 刪除 新增 道具',
  },
  {
    want: '同一個角色，出現在好幾頁',
    status: 'ready',
    use: '密技 5',
    key: '角色只在角色卡寫一次。臉還是會有小差別，要自己校對。',
    node: 'Text (Multiline)、Concatenate Text',
    keywords: '一致性 連續 繪本 換裝',
  },
  {
    want: '先看很多張草稿，再精修一張',
    status: 'ready',
    use: '密技 6',
    key: '先挑第幾張，從 0 開始數。',
    node: 'Get Latent From Batch、Upscale Latent By',
    keywords: '海選 挑選 放大 細節',
  },
  {
    want: '看出兩張圖到底哪裡不一樣',
    status: 'ready',
    use: '密技 2',
    key: '滑鼠在比較圖上左右移。',
    node: 'Compare Images',
    keywords: '比較 對照 前後',
  },
  {
    want: '找回上次那張圖是怎麼做的',
    status: 'ready',
    use: '密技 1',
    key: '把 PNG 原檔拖進畫布。截圖和 JPG 不行。',
    node: '不用加節點',
    keywords: '存檔 還原 作業 提示詞 找回',
  },
  {
    want: '把角色的背景去掉',
    status: 'no-model',
    use: '先請它畫在純白背景上，再用鏡頭機的「角色分層」',
    key: 'ComfyUI 有去背節點，但這台沒有它要的模型。',
    node: 'Remove Background',
    keywords: '去背 透明 背景 分層',
  },
  {
    want: '把小圖變成可以印刷的大圖',
    status: 'no-model',
    use: '先問老師；密技 6 只能放大它自己畫的草稿',
    key: '放大現成的圖需要放大模型，這台還沒裝。',
    node: 'Upscale Image (using Model)',
    keywords: '放大 解析度 印刷 清楚',
  },
  {
    want: '學會某個固定畫風或角色',
    status: 'no-model',
    use: '今天先用密技 5 的角色卡',
    key: '這叫 LoRA，要另外下載或訓練。',
    node: 'Load LoRA',
    keywords: '訓練 風格 lora 模型',
  },
  {
    want: '照著指定的姿勢畫',
    status: 'no-model',
    use: '今天先用密技 3，把姿勢的色塊畫出來',
    key: '這叫 ControlNet，要另外的模型。',
    node: 'Load ControlNet Model',
    keywords: '姿勢 動作 骨架 pose',
  },
  {
    want: '讓插畫裡的雲、雨、頭髮動起來',
    status: 'no-model',
    use: '今天用 Flow',
    key: 'ComfyUI 可以用 Wan2.2 做，但模型很大，這台放不下。',
    node: 'Wan22ImageToVideoLatent',
    keywords: '影片 動畫 動態 動起來 kling',
  },
  {
    want: '讓鏡頭推近、拉遠或橫移',
    status: 'other-tool',
    use: '鏡頭機',
    key: '圖一筆都不會變，也不用排隊。',
    keywords: '運鏡 動態 影片 zoom',
    href: '/animation-lab/one-motion#camera',
  },
  {
    want: '在圖上放書名或旁白',
    status: 'other-tool',
    use: 'Canva 或排版軟體',
    key: '讓 AI 寫字容易出錯，之後也不好改。',
    keywords: '文字 字幕 標題 排版 中文',
  },
  {
    want: '把好幾頁接成一支影片',
    status: 'other-tool',
    use: '剪輯軟體',
    key: '還要配旁白和音樂，用時間軸比較快。',
    keywords: '剪接 音樂 配音 轉場',
  },
]
