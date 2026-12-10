// 官網設定：遊戲網址等會變動的東西集中在這裡。
window.OL_SITE = {
    // 正式遊戲網址（所有「立即遊玩」按鈕都會指向這裡）
    GAME_URL: 'https://5432123-ctrl.github.io/oldland-survivors/',
    // 即時公告：載入頁面後向遊戲正式站取最新的 src/news.js，讓官網公告自動跟著遊戲更新。
    // 取不到時使用本站的 data/news.js（由 tools/sync-news.mjs 同步的版本）。設為 false 可關閉。
    LIVE_NEWS: true,
    // 幾天內的公告標示為 NEW
    NEW_DAYS: 7
}
