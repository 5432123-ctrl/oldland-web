// 官網設定：遊戲網址等會變動的東西集中在這裡。
window.OL_SITE = {
    // ═════ 開放狀態開關（封測開始時只要改這一行）═════
    // false = 預告模式：所有「立即遊玩」入口改為「公開封測預告」，不可進入遊戲。
    // true  = 開放模式：入口全部指向 GAME_URL。倒數歸零不會自動開放，一定要由這裡切換。
    GAME_OPEN: true,
    // 對外唯一的遊戲入口（公開測試服）
    GAME_URL: 'https://play.oldland.tw/',
    // 公告與改版專題的資料來源（只讀取資料，不是玩家入口；網站不會顯示、連結這個網址）
    DATA_URL: 'https://5432123-ctrl.github.io/oldland-survivors/',
    // ═════ 預計正式開服（台灣時間 UTC+8）═════
    // 對外一律寫「預計正式開服」。OPENED 改成 true 之前，入口在封測結束（BETA.close）後會自動改成開服時間、不連到遊戲；
    // 倒數歸零也不會自動開放——伺服器真的開放之後，把 OPENED 改成 true。改時間：at、day、short 一起改，並同步遊戲的 src/launch.js。terms.html、rules.html 的生效日期也要跟著改（tools/legal-check.mjs 會檢查）。
    LAUNCH: {
        OPENED: true,
        at: '2026-12-31T12:00:00+08:00',
        day: '2026/12/31（四）中午 12:00',
        short: '12/31（四）12:00'
    },
    // ═════ 公開刪檔封測資訊（台灣時間 UTC+8）═════
    BETA: {
        name: '九日公開刪檔封測',
        start: '2026-12-18T20:00:00+08:00',
        end: '2026-12-27T22:00:00+08:00', // 原定 12/25 20:00，加碼延長至 12/27 22:00
        close: '2026-12-27T22:00:00+08:00', // 遊戲入口關閉的時間：和伺服器自動關服同一刻（遊戲的 _cbt_close_set），整點一起切換
        // 給封測玩家的說明（首頁開服區塊的「參加過封測的冒險者」）；開服前後都適用，沒有就留空陣列
        notes: [
            '用封測時綁定的 Google 帳號登入、建立新角色，就能重新開始。封測的角色與道具已經清除，帳號保留。',
            '符合資格的封測獎勵，建立角色後自動發放；已取得的聖誕寵物與還沒打開的寵物箱會一起發回。',
            '封測限定寵物禮包：旺財、黑喵二選一，兩隻都是藍色品質、拾取範圍 +35%。建立角色後自動發放，沒有領取期限；選定後不能更換。',
            '中央村的冒險紀念碑仍然保留你的封測足跡。'
        ]
    },
    // 即時公告：載入頁面後向遊戲取最新的 src/news.js，讓官網公告自動跟著遊戲更新。
    // 取不到時使用本站的 data/news.js（由 tools/sync-news.mjs 同步的版本）。設為 false 可關閉。
    LIVE_NEWS: true,
    // 幾天內的公告標示為 NEW
    NEW_DAYS: 7,
    // 大型改版在首頁活動輪播最多顯示幾天（從公告日期算起）
    MAJOR_DAYS: 45,
    // 首頁活動輪播：最多幾則、每幾毫秒換一則（內容在 data/events.js）
    EVENTS: { max: 3, ms: 5000 }
}
// 預覽站（網址含 /preview/，由 tools/preview.mjs 產生）：公告與改版專題改讀遊戲測試版（beta/），並顯示待公開的公告草稿。
// 正式站永遠只讀遊戲正式版已公開的內容。
// 本機（localhost）：經由 server.mjs 的 /__game/ 轉接本機遊戲伺服器（GAME_DEV，預設 http://localhost:5273），和正式環境一樣是同源。
;(function (S) {
    S.PREVIEW = /\/preview\//.test(location.pathname)
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    S.GAME_DATA = (local ? location.origin + '/__game/' : S.DATA_URL) + (S.PREVIEW ? 'beta/' : '')
})(window.OL_SITE)
