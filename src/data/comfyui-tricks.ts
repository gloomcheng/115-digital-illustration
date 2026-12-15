/**
 * Classroom ComfyUI lesson: six one-click tricks run on the class GPU server
 * (Z-Image-Turbo, 8 steps). Every timing and pixel claim below was measured on
 * 2026-12-16; the evidence table lives in pilot/comfyui-tricks/checks.md.
 * The login link is shared in class only and never appears here.
 */

export interface Figure {
  src: string
  alt: string
  caption: string
}

export type Block =
  | { kind: 'figures'; cols: 2 | 3; items: Figure[] }
  | { kind: 'steps'; title: string; items: string[] }
  | { kind: 'text'; title?: string; paras: string[] }
  | { kind: 'warn'; label: string; text: string }
  | { kind: 'ask'; text: string }
  | { kind: 'link'; href: string; label: string }

export interface Trick {
  id: string
  number: number
  title: string
  line: string
  blocks: Block[]
}

const img = (name: string) => `/illustrations/comfyui-tricks/${name}.webp`

export const comfyIntro = {
  eyebrow: '工具怎麼選 / ComfyUI 課堂',
  title: '一個角色，四頁繪本，十八秒',
  lead: '今天不背節點。你會帶走六個動作，每個動作都先看到結果，再回頭講為什麼。',
  askLabel: '想一想：',
  navLabel: '密技目錄',
}

export const comfyStart = {
  title: '先進教室',
  steps: [
    '用筆電的 Chrome 打開老師在課堂上給的連結。',
    '左邊點「工作流程」。',
    '選「密技 1」。',
    '按右上角藍色的「執行」。',
  ],
  figure: {
    src: img('ui-sidebar'),
    alt: 'ComfyUI 左側工作流程清單，列出密技 1 到密技 6，右上角是藍色執行按鈕',
    caption: '顏色有意思：黃色給你改，藍色是種子和強度，綠色是成品，灰色先不要動。',
  },
  note: '全班共用一張顯示卡，一次只畫一張。按一次「執行」就好，連按會排更久。',
  shared:
    '這是共用環境：每個人看得到彼此的圖，也能改到同一份檔案。先用「另存」換成自己的名字，不要上傳有臉的照片。',
  downloadsTitle: '下課後想自己做',
  downloadsLead: '六個工作流程可以下載。拖進任何一台裝好 Z-Image-Turbo 的 ComfyUI 就能打開。',
  downloads: [1, 2, 3, 4, 5, 6].map((n) => ({
    href: `/comfyui-tricks/trick${n}.json`,
    label: `密技 ${n}`,
  })),
}

export const tricks: Trick[] = [
  {
    id: 't1',
    number: 1,
    title: '圖片就是存檔',
    line: '一張 PNG 拖回畫布，整條流程自己長回來。',
    blocks: [
      {
        kind: 'figures',
        cols: 2,
        items: [
          {
            src: img('t1'),
            alt: '黃雨衣小女孩站在雨後夜市門口的水彩插畫',
            caption: '看起來是一張圖，裡面還藏著提示詞、種子和接線。',
          },
        ],
      },
      {
        kind: 'steps',
        title: '做一次',
        items: [
          '按「執行」，等圖出來。',
          '在圖上按右鍵，選「儲存圖片」。',
          '按上方的「＋」，開一個空白工作流程。',
          '把 PNG 從資料夾拖進畫布。',
        ],
      },
      {
        kind: 'text',
        title: '為什麼',
        paras: ['ComfyUI 把配方寫進 PNG。所以交作業交 PNG 原檔，別人就能接著做。'],
      },
      {
        kind: 'warn',
        label: '會失效：',
        text: '截圖、轉 JPG、用通訊軟體當照片傳。圖還在，配方沒了。',
      },
      {
        kind: 'link',
        href: '/tool-lab/see-inside',
        label: '打開「圖片裡藏了什麼」，親眼看配方和浮水印',
      },
      {
        kind: 'link',
        href: '/comfyui-tricks/trick1-recipe.png',
        label: '下載這張範例 PNG，拖進畫布試試',
      },
      {
        kind: 'ask',
        text: '你把 PNG 原檔寄給客戶，等於把做法也一起寄出去。哪些時候該給，哪些時候只給 JPG？',
      },
    ],
  },
  {
    id: 't2',
    number: 2,
    title: '鎖住種子，只改一個詞',
    line: '想知道哪個詞有用，就不要一次改兩個地方。',
    blocks: [
      {
        kind: 'figures',
        cols: 3,
        items: [
          { src: img('t2a'), alt: '晴天的巷口，小女孩穿黃雨衣', caption: '種子 77，晴天' },
          {
            src: img('t2b'),
            alt: '下大雪的巷口，同樣的小女孩與藍色門',
            caption: '種子 77，下大雪',
          },
          {
            src: img('t2seed'),
            alt: '晴天的巷口，但門、牆和水壺位置都不同',
            caption: '種子 78，句子和第一張一模一樣',
          },
        ],
      },
      {
        kind: 'steps',
        title: '做一次',
        items: [
          '按「執行」。',
          '滑鼠在右邊的大圖上左右移，看前後差別。',
          '只改 B 句子的一個詞，再按一次。',
        ],
      },
      {
        kind: 'text',
        title: '為什麼',
        paras: [
          '種子是起跑點。第三張一個字都沒改，門和牆還是換了。所以沒鎖種子就說「我的提示詞變好了」，那可能只是運氣。',
        ],
      },
      {
        kind: 'ask',
        text: '客戶說「天氣換成下雪，其他不要動」。你交出第二張，他會抓到哪幾個地方其實動了？',
      },
    ],
  },
  {
    id: 't3',
    number: 3,
    title: '火柴人變插畫',
    line: '構圖用畫的，比用寫的快。',
    blocks: [
      {
        kind: 'figures',
        cols: 3,
        items: [
          {
            src: img('t3s'),
            alt: '色塊草圖：左邊大樹，中間火柴人，右邊小房子',
            caption: '你畫的草圖',
          },
          {
            src: img('t3-60'),
            alt: '構圖相同但很平面的插畫',
            caption: 'denoise 0.60：很聽話，也很平',
          },
          {
            src: img('t3-85'),
            alt: '構圖相同並帶有水彩質感的插畫',
            caption: 'denoise 0.85：留住構圖，換了畫風',
          },
        ],
      },
      {
        kind: 'steps',
        title: '做一次',
        items: [
          '在中間的畫板上，直接用滑鼠加一隻狗。',
          '左邊的句子也補上「一隻狗」。',
          '按「執行」，比較三個成品。',
        ],
      },
      {
        kind: 'figures',
        cols: 2,
        items: [
          {
            src: img('ui-paint'),
            alt: '密技 3 的畫面，中間畫板上有一筆白色筆跡，下方有畫筆、橡皮擦、粗細與顏色',
            caption: '畫板下面可以換筆、換顏色。用粗筆塗滿色塊，細線條 AI 常常看不懂。',
          },
        ],
      },
      {
        kind: 'figures',
        cols: 2,
        items: [
          {
            src: img('t3-88'),
            alt: 'denoise 0.88，樹在左邊、房子在右邊',
            caption: '0.88：樹還在左邊',
          },
          {
            src: img('t3-90'),
            alt: 'denoise 0.90，樹跑到右邊、房子跑到左邊',
            caption: '0.90：樹跑到右邊，草圖等於沒畫',
          },
        ],
      },
      {
        kind: 'text',
        title: '內行人才知道：0.89 是懸崖',
        paras: [
          '滑桿看起來很平順，其實是一格一格的。這個流程跑 8 步，0.89 以上全部算成「從頭重畫」。我們比對過 0.90、0.92、0.95，三張圖完全相同。',
          '想留住草圖，就停在 0.88 以下。步數改了，懸崖的位置也會跟著改。',
        ],
      },
      { kind: 'ask', text: '0.60 和 0.85，哪一張適合拿去跟作者確認分鏡？哪一張適合給讀者看？' },
    ],
  },
  {
    id: 't4',
    number: 4,
    title: '哪裡錯，塗哪裡',
    line: '整張重抽是抽獎，只塗壞掉的地方才是修圖。',
    blocks: [
      {
        kind: 'figures',
        cols: 2,
        items: [
          {
            src: img('t4a'),
            alt: '夜市插畫，左下角有一個藍色圓形遮罩',
            caption: '藍色圓形是塗掉的地方',
          },
          {
            src: img('t4b'),
            alt: '同一張夜市插畫，左下角多了一隻橘貓',
            caption: '貓進來了，其他地方沒有動',
          },
        ],
      },
      {
        kind: 'steps',
        title: '做一次',
        items: [
          '在左邊的圖上按右鍵，選「在遮罩編輯器中開啟」。',
          '先按上方的「清除」，把範例的舊遮罩擦掉。',
          '塗住要改的地方，按「儲存」。',
          '把句子改成修好之後的整張圖。',
          '按「執行」。不滿意就換種子。',
        ],
      },
      {
        kind: 'text',
        paras: ['我們拿前後兩張逐格比對過：塗抹範圍往外 12 格以內有變，再外面完全相同。'],
      },
      { kind: 'warn', label: '常見失敗：', text: '塗太小。要加一隻貓，就要塗出整隻貓的空間。' },
      {
        kind: 'ask',
        text: '改稿時你能保證「其他地方沒動」，對方要重看的東西就少了。這對報價和工時有什麼影響？',
      },
    ],
  },
  {
    id: 't5',
    number: 5,
    title: '角色寫一次，四頁一起換',
    line: '改一個地方，四頁跟著改。',
    blocks: [
      {
        kind: 'figures',
        cols: 2,
        items: [
          {
            src: img('t5a'),
            alt: '四頁繪本，小女孩穿黃色雨衣',
            caption: '角色卡寫「鵝黃色連帽雨衣」',
          },
          {
            src: img('t5b'),
            alt: '四頁繪本，小女孩全部換成綠色雨衣',
            caption: '只把角色卡改成「綠色」，按一次，17.7 秒',
          },
        ],
      },
      {
        kind: 'steps',
        title: '做一次',
        items: [
          '按「執行」，等四頁拼好。',
          '到「角色卡」換雨衣顏色，再按一次。',
          '改回來，這次只改第 3 頁的句子。',
        ],
      },
      {
        kind: 'figures',
        cols: 2,
        items: [
          {
            src: img('t5c'),
            alt: '四頁繪本，第三頁改成用水壺倒水給小貓',
            caption: '只改第 3 頁，就只重畫第 3 頁，5.4 秒',
          },
        ],
      },
      {
        kind: 'text',
        title: '為什麼',
        paras: [
          '角色卡只有一張，用線接到四頁。一張一張聊天生圖時，同一段話要貼四次，漏一次就變臉。',
        ],
      },
      {
        kind: 'text',
        title: '現在當校對',
        paras: [
          'AI 不保證四頁一致。拿角色卡一項一項對：頭髮、雨衣、雨鞋、水壺。',
          '仔細看第 4 頁：墨線變粗變黑了，和前三頁不像同一本書。你還找得到別的嗎？',
          '書上的字先留白，回排版軟體再放。我們試過內建的文字節點，中文會變成方框。',
        ],
      },
      {
        kind: 'link',
        href: '/comfyui-tricks/trick5-recipe.png',
        label: '下載四頁範例 PNG，拖進畫布看整條流程',
      },
      {
        kind: 'ask',
        text: '出版社說「主角換一件衣服」。兩種做法各要重做幾張？這個差別你會寫進報價單嗎？',
      },
    ],
  },
  {
    id: 't6',
    number: 6,
    title: '小圖海選，大圖精修',
    line: '先決定方向，再花時間做細節。',
    blocks: [
      {
        kind: 'figures',
        cols: 3,
        items: [
          { src: img('t6a'), alt: '四張圖書館看書的小圖草稿', caption: '四張 512 草稿' },
          { src: img('t6b'), alt: '第一張草稿放大精修成 1024', caption: '填 0：精修第一張' },
          {
            src: img('t6c'),
            alt: '第三張草稿放大精修成 1024',
            caption: '填 2：改選第三張，只多花 6.3 秒',
          },
        ],
      },
      {
        kind: 'steps',
        title: '做一次',
        items: [
          '按「執行」，看四張草稿。',
          '在「挑第幾張」填號碼，從 0 開始數。',
          '再按一次，只有大圖重做。',
        ],
      },
      {
        kind: 'warn',
        label: '要留意：',
        text: '放大時會重畫細節。看大圖書架上的字，像中文，其實不是字。交出去前要處理掉。',
      },
      { kind: 'ask', text: '你為什麼選那一張？寫一句理由。說不出理由，客戶就會叫你四張都做完。' },
    ],
  },
]

export const claudeCards = {
  id: 'claude',
  title: '卡住時，請 Claude 當助教',
  paras: [
    'ComfyUI 負責畫，Claude 負責陪你想清楚和挑錯。下面三張卡用免費帳號就能試，不必先付錢。免費版有用量上限，每五小時重新計算，課堂上省著問。',
    '帳號需滿 18 歲。未滿的同學跟同組一起看。不要貼個資，也不要上傳別人的作品。',
  ],
  cards: [
    {
      title: '卡片 A：把腦中的角色變成角色卡',
      prompt:
        '我要做四頁繪本，主角是：＿＿＿＿。\n請先問我三個問題，一次問一個。\n問完後，把角色寫成 60 字以內的一段話。\n只寫看得見的東西：年紀、髮型、衣服顏色、鞋子、隨身物。\n不要寫個性，也不要寫任何畫家的名字。',
      after: '把結果貼進密技 5 的「角色卡」。',
    },
    {
      title: '卡片 B：請它當校對',
      prompt:
        '附圖是我的四頁繪本。角色卡是：＿＿＿＿。\n請逐頁核對頭髮、衣服、鞋子、隨身物和線條粗細。\n用表格列出哪一頁、哪裡不一樣、你有多確定。\n看不清楚就說看不清楚，不要猜。',
      after: '先自己找一遍再貼。它漏掉的，或是說錯的，圈起來一起交。',
    },
    {
      title: '卡片 C：看懂紅框',
      prompt:
        '我是 ComfyUI 初學者，用的是 Z-Image Turbo。\n附圖是出錯的畫面，錯誤文字是：＿＿＿＿。\n請用一句話說發生什麼事，再給我一個最先該試的動作。',
      after: '',
    },
  ],
  ask: '它給的角色卡，哪一句你不同意？改掉那一句，那就是你的決定。',
}

export const comfyRights = {
  id: 'rights',
  title: '畫好了，能不能拿去賣？',
  paras: [
    '今天用的模型 Z-Image-Turbo，官方頁面標示授權是 Apache 2.0，這種授權允許商用。但這只回答了「模型能不能用」。',
    '作品本身還要自己查：有沒有撞到別人的角色，上傳的草圖是不是你的，以及你留下了哪些修改紀錄。',
    '所以每次交件留三樣東西：PNG 原檔、角色卡、一句選圖理由。',
  ],
  checkedAt: '2026-12-16',
  sourcesLabel: '來源，查核日',
  sources: [
    { href: 'https://huggingface.co/Tongyi-MAI/Z-Image-Turbo', label: 'Z-Image-Turbo 模型頁' },
    {
      href: 'https://support.claude.com/en/articles/8602283-about-free-claude-usage',
      label: 'Claude 免費用量說明',
    },
    {
      href: 'https://support.anthropic.com/en/articles/8129614-is-there-an-age-requirement-to-use-claude',
      label: 'Claude 年齡規定',
    },
  ],
}
