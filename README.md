# OLDLAND Survivors 官方網站

《奧蘭德：倖存者》的官方網站。獨立專案、獨立版本管理、獨立部署，不依賴也不修改遊戲專案。

- 官方網站：https://5432123-ctrl.github.io/oldland-web/（GitHub Pages，`main` 分支根目錄，推送後約 1 分鐘自動更新）
- 原始碼：https://github.com/5432123-ctrl/oldland-web
- 遊戲入口（公開測試服）：https://play.oldland.tw/（官網所有入口只指向這裡；內測服、Beta 服不在官網公開）
- 遊戲專案（唯讀參考）：`../OLDLAND-Survivors`

## 本機預覽

```
node server.mjs        # 或 npm start，然後開 http://localhost:5280
```

沒有相依套件、沒有建置步驟（純 HTML + CSS + JS），任何靜態伺服器都能跑。

## 結構

| 路徑 | 內容 |
| --- | --- |
| `index.html` | 首頁（v2.0.0 改版）：主視覺、三項承諾、開服資訊、特色、五分鐘戰鬥、自動狩獵、職業與二轉、副本、多人合作、交易、養成、村莊、**開放進度**（已開放／1/4 開始／尚未開放／未來展望）、最新消息、開始遊玩 |
| `guide.html` | 新手指南與常見問題（第一個小時、操作、必知規則、FAQ） |
| `news.html` | 遊戲公告（全部版本，可用 `news.html#v1.8.0` 連到指定版本） |
| `updates/<id>.html` | 大型改版專題頁（例如 `updates/adv2.html`）：只有外框，內容由 `js/feature.js` 從遊戲的 `updates/<id>/feature.json` 讀取 |
| `anime.html` | **原創動畫連載頁**（《奧蘭德：創造者》）：YouTube 嵌入播放器（不自動播放）、集數列表、故事、登場角色。集數寫在 `data/anime.js`，`js/anime.js` 負責切換；`anime.html#ep02` 可直接連到指定集數 |
| `css/ip.css` | IP 改版樣式：首頁動畫入口（`#anime`）、角色展示區（`#classes`）、結尾的四人立繪、動畫連載頁 |
| `assets/chars/` | 角色立繪（`<職業>.webp` 電腦、`-m` 手機、`-face` 選角頭像），由 `tools/build-portraits.py` 從遊戲專案的 `素材包/角色/立繪` 產生（唯讀） |
| `404.html` | 找不到頁面 |
| `privacy.html`、`data-deletion.html` | 隱私權政策、使用者資料刪除說明（中英雙語，`js/legal.js` 切換語言；Meta／Google 後台填的網址）。遊戲、行銷、營運的資料用法改變時要同步更新內容與「最後更新」日期 |
| `css/main.css` | 全站樣式（899px 以下為手機版面） |
| `css/v2.css` | v2.0.0 改版新增的區塊樣式（首頁與 `guide.html`，疊在 `main.css` 之上） |
| `js/home.js` | 首頁互動：圖片／影片燈箱（`data-zoom`、`data-video`，影片直接讀遊戲站的 `updates/*/media`，不另存一份）、章節分頁、二轉影片牆 |
| `assets/v2/` | 改版用的實機畫面（取自遊戲已公開的改版專題素材，不含測試帳號名稱） |
| `assets/icons/social.svg` | 官方社群品牌圖示（Facebook、YouTube、Threads）。連結寫在首頁主視覺與每一頁的頁尾（`.social`），網址變動時要全部一起改 |
| `css/sprites.css` | 角色動畫條的尺寸，由素材工具產生，勿手改 |
| `js/config.js` | **遊戲網址**、即時公告開關等設定 |
| `js/data.js` | 職業資料（新增職業在這裡加一筆） |
| `js/main.js` | 導覽、職業切換、公告（含分級標籤）、大型改版橫幅、燈箱等互動 |
| `js/updates.js` | 讀取改版專題資料（遊戲站 → 本站快照） |
| `js/feature.js`、`css/feature.css` | 改版專題頁的排版 |
| `data/events.js` | **官網活動與重大消息**（手動維護）：加一筆就會自動出現在首頁活動輪播、最新消息與公告頁，欄位說明在檔案開頭 |
| `data/news.js`、`data/features.js` | 公告與改版專題的快照，由 `tools/sync-news.mjs` 從遊戲專案同步（只含已公開的） |
| `preview/` | 預覽站（`tools/preview.mjs` 產生，只放在 main 分支給使用者驗收；開發分支不提交） |
| `assets/` | 已壓縮的美術素材（WebP），由 `tools/build-assets.py` 產生 |
| `tools/` | 素材與公告的同步工具（只讀取遊戲專案） |

## 公開封測開關（js/config.js）

- `GAME_OPEN: false`：預告模式。所有「立即遊玩」改為「公開封測預告」並導向首頁 `#beta`，不連到遊戲。
- `GAME_OPEN: true`：開放模式。所有入口指向 `GAME_URL`（`https://play.oldland.tw/`），首頁顯示「封測進行中」與距結束倒數。
- **倒數歸零不會自動開放**，只有改這個開關才會開。改完把 HTML 裡 `config.js?v=` 編號加一再部署。
- 封測時間在 `BETA.start / end`（台灣時間 +08:00）；活動內容在 `BETA.activities`、其他公告在 `BETA.notes`，首頁自動顯示（`status: 'pending'` 顯示「內容籌備中」）。
- 本機測試：`?state=open` 模擬開放、`?now=2026-12-18T19:59:50+08:00` 模擬時間（只在 localhost 有效）。
- `DATA_URL` 只用來讀取公告資料，不會顯示成連結。

## 正式開服（js/config.js 的 `LAUNCH`）

- 預計正式開服 2026/12/31（四）中午 12:00（台灣時間）。對外一律寫「預計正式開服」。
- 階段自動切換：封測中 → 等待開服（`BETA.close` 12/27 22:00，和伺服器自動關服同一刻；遊戲入口改成開服時間）→ 時間到但還沒確認。
- **倒數歸零不會自動開放。** 伺服器真的開放之後，把 `LAUNCH.OPENED` 改成 `true`，HTML 的 `config.js?v=` 加一再部署。
- 開服公告可以先同步進 `data/news.js`：`OPENED` 為 `false` 時，`js/main.js` 不顯示開服當天（含）之後的公告，不會提前露出。
- 與工程線 `launch-2.0.0` 的整合方式與開服當下的步驟：`docs/collab/2026-12-30-官網v2與開服切換整合.md`。
- 時間以網站伺服器回應的時間為準（`js/beta.js` 的 `syncTime`），訪客改電腦時鐘不影響。
- 改時間：`LAUNCH` 的 `at`、`day`、`short`，加上 `index.html`、`data/events.js`、各頁頁尾與 `assets/events/launch*.webp`；遊戲的 `src/launch.js` 也要同步。
- 本機測試：`?now=2026-12-28T10:00:00%2B08:00`、`?opened=1`（只在 localhost 有效）。

## 遊戲分級標示（輔15級）

- 級別、情節、警語只改 `tools/rating.mjs` 的 `RATING`，再執行 `node tools/rating.mjs` 寫入所有頁面；`--check` 檢查各頁是否一致。HTML 裡 `<!-- rating:… -->` 之間的內容不要手改。
- 標識 `assets/rating/tw-rating-15.png` 裁自數位產業署的官方圖檔，不可改色、變形或加效果；顯示不得小於 45×45（本站一律 60 以上）。情節名稱以官方評量結果為準。

## 開放進度的寫法（首頁 `#roadmap`、`guide.html`）

- 只有**正式服已開放**的功能可以寫成現在式。有明確日期的寫日期（每週活躍任務 2027/1/4 開始）；重新調整中的寫「尚未開放」（世界首領、真人 PVP）；只有方向的放「未來展望」，不寫日期、不寫成已上線。
- 功能開放後，把該項從「尚未開放／未來展望」搬到「已開放」，`guide.html` 的常見問題一起改。
- 開服當下**只需要**把 `LAUNCH.OPENED` 改成 `true`：首頁與指南頁的開服前／開服後文案都已經寫好（`data-when`、`data-phase-show`、`data-play`）。

## 日常維護

**遊戲改版後更新公告**

官網會在載入時向遊戲正式站取最新的 `src/news.js`，所以遊戲一發布，官網的公告就會自動跟上，不需要重新部署。
`data/news.js` 是取不到時的備援；想更新它：

```
node tools/sync-news.mjs
```

**遊戲美術更新後重建素材**（需要 Python 與 Pillow）

```
python tools/build-assets.py
```

兩個工具都只讀取 `../OLDLAND-Survivors`（也可以把路徑當第一個參數傳入），不會寫入遊戲專案。

**改了 CSS／JS 之後**：把 HTML 裡 `?v=1` 的編號加一，避免玩家拿到舊的快取。

**新增活動（首頁輪播）**

1. 圖片放 `assets/events/`：橫圖 1200×600、手機直圖 896×1000（WebP）。
2. `data/events.js` 加一筆，並把 `index.html`、`news.html` 的 `events.js?v=` 加一。

輪播依發布時間取最新三則，每 5 秒切換（`js/config.js` 的 `EVENTS`）。遊戲公告或專題的內容有變動、但遊戲端還沒改時，用同一個檔案的 `OL_NOTICES` 在該則公告與專題頁上方加更正說明。
遊戲的大型改版（`tier: 'major'`＋`feature`）會自動加入，不用另外寫。
寵物宣傳圖目前是剪影示意，正式美術完成後替換 `assets/events/beta-pet*.webp`。

**動畫新的一集上線**

`data/anime.js` 的 `episodes` 最前面加一筆（集數、標題、YouTube 影片 ID、日期、片長），再把 `index.html`、`anime.html` 的 `anime.js?v=` 加一。首頁入口與動畫頁會自動換成最新一集。

**角色展示區**

主視覺是立繪，像素角色只用接近遊戲內的大小（電腦 1.5 倍、手機 1 倍，`css/ip.css` 的 `.chr-game .spr`），不要再放大。換立繪或新增角色：改 `tools/build-portraits.py` 的 `CHARS` 後執行，並在 `js/data.js` 補上 `art` 尺寸。

**新增內容**

- 新職業：`js/data.js` 加一筆；動畫條在 `tools/build-assets.py` 的 `strip(...)` 加一行後重建。
- 新副本：`index.html` 的 `#dungeons` 複製一個 `<article class="dg">`。
- 新頁面：複製 `news.html` 的外框（導覽列與頁尾）。

**大型改版與預覽站**（完整流程見遊戲專案的 `AI自我開發/遊戲營運與官網維護Skill/SKILL.md`）

- 改版專題的內容與素材只有一份，放在遊戲專案的 `updates/<id>/feature.json`＋`media/`；遊戲內的大型改版公告和官網專題頁都讀它。
- 公告的分級寫在遊戲的 `src/news.js`：`tier: 'major' | 'update' | 'fix'`，大型改版再加 `feature: '<id>'`。官網依此顯示標籤、首頁橫幅與職業區的二轉列。
- 預覽：在預覽分支開發 → `node tools/preview.mjs <main 分支的工作目錄>` → 只提交 main 的 `preview/`。預覽站讀遊戲測試版（`beta/`）與公告草稿，每頁 noindex 並有「預覽版」橫條。
- 本機：`node server.mjs` 會把 `/__game/` 轉接到本機遊戲伺服器（`GAME_DEV`，預設 `http://localhost:5273`），預覽 `http://localhost:5280/preview/`。
- 正式發布：遊戲正式版上線後，把預覽分支合併回 main、刪掉 `preview/`、跑一次 `node tools/sync-news.mjs`。

## 部署

純靜態網站，可以放在任何靜態主機。以 GitHub Pages 為例：

1. 在 GitHub 建立一個新的 repository（例如 `oldland-web`），把這個專案推上去。
2. Settings → Pages → Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`。
3. 幾分鐘後即可從 `https://<帳號>.github.io/oldland-web/` 瀏覽。

站內連結全部使用相對路徑，放在任何子路徑都能運作。
只有兩個地方寫了完整網址，正式網址確定後請一併更新：`index.html` 與 `news.html` 裡的 `canonical`、`og:image`。

## 素材與授權

美術素材取自遊戲專案，來源與授權狀態見遊戲專案的 `ASSETS.md`。

- **PixelLab 產生的素材**（角色、怪物、NPC、道具圖示、場景物件）：依 PixelLab 服務條款（2026-10-30 版，2026-12-10 查閱）第 1.3、3.3 條，使用者擁有產出內容，可用於商業與非商業用途並自由散佈；限制是不得用來訓練其他模型。條款未區分免費與付費方案。
- **主視覺、登入影片、地面紋理**：`ASSETS.md` 記載為專案擁有者自行製作或以 AI 生成後提供。
- 本站只使用圖像，沒有使用遊戲的音樂與音效。
字型使用 Google Fonts 的 Noto Serif TC 與 Cinzel（SIL Open Font License）。

## 目前不包含

付費儲值、會員系統、後端服務。官網本身不蒐集任何使用者資料（無 Cookie、無分析工具）；遊戲與行銷工具的資料處理見 `privacy.html`。

## 服務條款與玩家管理規章

- `terms.html`、`rules.html` 依《網路連線遊戲服務定型化契約應記載及不得記載事項》撰寫，兩份要一起改。限制遊戲每次最長 7 日、變更要公告並通知，這些是法定上限，不可自行放寬。
- 待確認欄位用 `<mark class="tbc">〔待確認：…〕</mark>`。**發布前執行 `node tools/legal-check.mjs`，沒通過不能發布。**
- 頁尾的條款連結與法定代理人說明每頁都要有（同一支工具檢查）。
- 版本：`terms.html`、`rules.html`、`privacy.html` 的 `id="version"` 要和遊戲伺服器設定 `game_config.terms`（工程線 `supabase/launch/cfg-t.sql`）一致，玩家的同意紀錄存的就是這個版本。開服日調整時三頁、生效日期、伺服器設定一起改。
- 條款先行發布（不等開服）：`node tools/early-legal.mjs <main 的工作資料夾>`，只放四份文件與頁尾連結，不動開服狀態；檢查沒過會停止。之後合併翻新版要用 `git merge -X theirs redesign-2.0.0`（一般合併會衝突），合併後刪掉 `css/legal.css`。
