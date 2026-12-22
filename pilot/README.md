# pilot：課程試點的檔案在做什麼

這裡是教材數字的來源。頁面上寫的秒數、模型大小、每頁動作量，都從這個資料夾跑出來，不是估的。
檔案本身不是教材，不要直接連到網站。

## 檔案

| 檔案 | 是什麼 |
| --- | --- |
| `storyboard.json` | 八頁分鏡。課堂建構範例，不是學生的作業。除了一頁的說明，也記著每頁的起圖路徑與佔位圖路徑。 |
| `colab-animated-picturebook.ipynb` | 學生實際打開的那份 notebook：下載模型、起 ComfyUI、逐頁送影片工作流。 |
| `workflow_api.json` | 影片工作流的 API 格式，11 個節點，沒有任何鏡頭或運動強度參數。 |
| `workflow_image_api.json` | 插畫工作流的 API 格式。 |
| `build.py` | 用 ffmpeg 把頁面圖或既有的 clip 拼成一本書。 |
| `make_placeholders.py` | 產生佔位圖，輸出到 `out/placeholders`。 |
| `validate_workflow.py` | 檢查工作流 JSON 的節點與欄位接得對不對。 |

## 輸出

| 路徑 | 內容 |
| --- | --- |
| `out/pages/` | 真的餵給影片模型的起圖。目前只有第 01–03 頁，720×396，是網頁那份降採樣轉回 PNG 的版本；原始的 1280 檔沒有留下來。 |
| `out/placeholders/` | 八張佔位圖，畫的方塊加字幕條，檔名照頁碼。圖上有 placeholder 字樣。 |
| `out/clips/` | Colab 免費版 T4 實跑的八支 mp4，1280×704、24 fps、49 幀。第 01–03 頁的起圖是 `public/illustrations/pilot/p0N.webp`；第 04–08 頁當時還沒有完成圖，起圖是 `out/placeholders` 的佔位圖。 |
| `out/picturebook.mp4` | 八頁拼好的成書，12.8 秒。八支各約 2 秒的 clip 扣掉七次頁間轉場就是這個長度。 |

## 哪些頁面數字來自這裡

| 頁面寫的 | 這裡的來源 |
| --- | --- |
| 插畫一張約 27 秒 | notebook 的逐張輸出 |
| 一頁 2 秒動態 582–619 秒 | `out/clips` 八支的實跑秒數 |
| 四個模型 23.35 GiB、下載 280 秒 | notebook 下載那一格 |
| 八頁的首末幀差（0.033 到 0.224） | 八支 clip 的首幀與第 49 幀（原尺寸 1280×704），用 ImageMagick `compare` 量 |

## 重建

```bash
python3 make_placeholders.py      # 重畫佔位圖到 out/placeholders
python3 build.py                  # 用 out/pages 的真圖建 clip，缺的頁退回佔位圖並印警告
python3 build.py --reuse-clips    # 直接用 out/clips 的 Colab 輸出拼書
```

## 缺什麼

- 第 04–08 頁沒有真實起圖，那五支 clip 的起圖就是佔位圖，離線重建時也是退回佔位圖。所以那五頁的動作量說的是「佔位圖被動起來」，不是「畫完的插畫被動起來」。
- 重跑影片需要 GPU。本機的 ComfyUI 只有 CPU 模式，跑不動 Wan2.2。
- ComfyUI 的介面截圖放在 `public/illustrations/comfyui/`，不在這裡。
