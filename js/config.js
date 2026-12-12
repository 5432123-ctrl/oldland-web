// 官網設定：遊戲網址等會變動的東西集中在這裡。
window.OL_SITE = {
    // 正式遊戲網址（所有「立即遊玩」按鈕都會指向這裡）
    GAME_URL: 'https://5432123-ctrl.github.io/oldland-survivors/',
    // 即時公告：載入頁面後向遊戲取最新的 src/news.js，讓官網公告自動跟著遊戲更新。
    // 取不到時使用本站的 data/news.js（由 tools/sync-news.mjs 同步的版本）。設為 false 可關閉。
    LIVE_NEWS: true,
    // 幾天內的公告標示為 NEW
    NEW_DAYS: 7,
    // 首頁的大型改版橫幅顯示幾天（從公告日期算起）
    MAJOR_DAYS: 45
}
// 預覽站（網址含 /preview/，由 tools/preview.mjs 產生）：公告與改版專題改讀遊戲測試版（beta/），並顯示待公開的公告草稿。
// 正式站永遠只讀遊戲正式版已公開的內容。
// 本機（localhost）：經由 server.mjs 的 /__game/ 轉接本機遊戲伺服器（GAME_DEV，預設 http://localhost:5273），和正式環境一樣是同源。
;(function (S) {
    S.PREVIEW = /\/preview\//.test(location.pathname)
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    S.GAME_DATA = (local ? location.origin + '/__game/' : S.GAME_URL) + (S.PREVIEW ? 'beta/' : '')
})(window.OL_SITE)
