# ComfyUI 六個密技

- `index.html`：上課投影頁，圖片都在 `img/`。
- `login-card.local.html`：登入卡，含共用憑證，已在本機排除，**不可提交**（repo 是公開的）。
- `workflows/`：六個工作流與兩張可拖曳的 PNG 範例。拖進畫布就能用。
- `tools/`：產生工作流的 Python。要先從課堂環境的 `/object_info` 取得節點定義。
- `checks.md`：驗證結果。

## 課堂主機的改動

- `scripts/gen-caddyfile.sh`：加上壓縮與 `/assets/*` 快取。原檔備份為 `*.bak-20261216`。
- 共用設定：開啟 Nodes 2.0、縮小時仍顯示文字、關閉小地圖。
- `scripts/restore-tricks.sh`：還原被學生改掉的密技檔與設定。
- 憑證沒有更換。

## 下一步

課後停止服務：在課堂主機的服務目錄執行 `docker compose stop comfyui`。
