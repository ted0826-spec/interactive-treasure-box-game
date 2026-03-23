將這個專案部署到 GitHub Pages 並回報部署後的 URL。

這是一個 React/Vite 前端專案（含 Express/SQLite 後端，後端無法在 GitHub Pages 上運行）。請嚴格按照以下步驟執行：

## Step 1: 確認前置工具

**檢查 git：**
執行 `git --version`，確認 git 已安裝。

**檢查 GitHub CLI：**
執行 `gh --version`。
- 若未安裝，告知使用者：「請先安裝 GitHub CLI：https://cli.github.com/ ，安裝後執行 `gh auth login` 登入，再重新執行此指令。」然後停止。

**檢查 gh 登入狀態：**
執行 `gh auth status`。
- 若未登入，告知使用者：「請在終端機執行 `gh auth login` 登入 GitHub 後再重新執行此指令。」然後停止。

取得目前登入的 GitHub 使用者名稱：執行 `gh api user --jq .login`，儲存為 `GITHUB_USER`。

## Step 2: 初始化 Git Repository（若尚未初始化）

檢查目前目錄是否已是 git repo：執行 `git rev-parse --is-inside-work-tree 2>/dev/null`。

若**不是** git repo：
1. 執行 `git init`
2. 確認 `.gitignore` 存在（通常 Vite 專案已有），若無則建立基本版本
3. 執行 `git add .`
4. 執行 `git commit -m "Initial commit"`

若**已是** git repo，跳過此步驟。

## Step 3: 建立或連結 GitHub Remote Repository

**取得專案名稱：** 從 `package.json` 的 `name` 欄位取得，將空白替換為 `-`，全部小寫。若 name 不合法，使用目錄名稱作為 repo 名稱。

**檢查 remote 是否已設定：**
執行 `git remote get-url origin 2>/dev/null`。

若**尚未設定 remote：**
1. 執行 `gh repo view $GITHUB_USER/<repo-name> 2>/dev/null` 檢查 GitHub 上是否已存在同名 repo
   - 若不存在：執行 `gh repo create <repo-name> --public --source=. --remote=origin --push`
   - 若已存在：執行 `git remote add origin https://github.com/$GITHUB_USER/<repo-name>.git`，再執行 `git push -u origin main 2>/dev/null || git push -u origin master 2>/dev/null`

若 remote **已設定**，直接進入下一步。

## Step 4: 調整 Vite base 設定以支援 GitHub Pages

GitHub Pages 的路徑格式為 `https://<user>.github.io/<repo-name>/`，Vite 預設 base 是 `/`，需要改為 `/<repo-name>/`。

讀取 `vite.config.ts`（或 `vite.config.js`），確認是否已有 `base` 設定：

- 若**沒有** `base` 設定：在 `defineConfig({` 內加入 `base: '/<repo-name>/',`
- 若**已有** `base` 設定：確認值是否正確，若不正確則更新

範例（更新後的結構）：
```ts
export default defineConfig({
  base: '/<repo-name>/',
  plugins: [react()],
  ...
})
```

## Step 5: 安裝 gh-pages 並設定 deploy script

**安裝 gh-pages：**
執行 `npm install --save-dev gh-pages`

**檢查 package.json 的 scripts：**
讀取 `package.json`，確認是否已有 `"deploy"` script。

若**沒有** deploy script，在 `scripts` 區塊中加入：
```json
"predeploy": "npm run build",
"deploy": "gh-pages -d build"
```

注意：`build` 是 `vite.config.ts` 裡 `outDir` 的值（本專案為 `build`）。若 outDir 是 `dist`，改為 `gh-pages -d dist`。

## Step 6: Commit 設定變更

執行以下指令，將設定變更提交：
```bash
git add vite.config.ts package.json package-lock.json
git commit -m "chore: configure GitHub Pages deployment"
git push origin main 2>/dev/null || git push origin master 2>/dev/null
```

若 push 失敗（例如 remote 有新的 commit），先執行 `git pull --rebase origin main` 再重試。

## Step 7: 建置並部署到 GitHub Pages

執行：`npm run deploy`

等待部署完成。這個指令會：
1. 自動執行 `npm run build`（predeploy hook）
2. 將 `build/` 目錄的內容推送到 `gh-pages` branch

若出現錯誤，顯示錯誤訊息並停止。

## Step 8: 啟用 GitHub Pages（若尚未啟用）

執行以下指令確認並啟用 GitHub Pages，設定來源為 `gh-pages` branch：
```bash
gh api repos/$GITHUB_USER/<repo-name>/pages \
  --method POST \
  --field source='{"branch":"gh-pages","path":"/"}' 2>/dev/null || true
```

若已啟用（API 回傳錯誤表示已存在），忽略錯誤繼續進行。

## Step 9: 回報結果

告知使用者：

**部署網址：** `https://$GITHUB_USER.github.io/<repo-name>/`

並說明：
- GitHub Pages 首次部署可能需要 **1~3 分鐘**才能生效，若網址暫時顯示 404 請稍候再試
- **前端功能** 可正常使用（開箱遊戲、計分、動畫）
- **後端 API 未部署** — 登入、註冊、分數儲存等功能在此環境中無法使用
- 如需完整後端功能，建議搭配 Vercel（已有 `/deploy_vercel` 指令）或其他支援 Node.js 的平台
