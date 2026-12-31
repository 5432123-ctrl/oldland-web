// 原創動畫連載（手動維護）。新的一集上線時，在 episodes 最前面加一筆，
// 再把 index.html、anime.html 的 anime.js?v= 編號加一。首頁入口與動畫頁都會自動換成最新一集。
//   ep：集數　title：標題　yt：YouTube 影片 ID（網址 v= 後面那一串）
//   date：上線日期（台灣時間）　len：片長　text：這一集的簡介（可省略）
window.OL_ANIME = {
    series: '奧蘭德：創造者',
    channel: 'https://www.youtube.com/@OldlandTW',
    story: [
        '2050 年，一名普通的上班族，每天下班後最大的樂趣，就是用 AI 開發自己的遊戲。',
        '某天，他意外獲得最新超真實模擬技術的測試資格。',
        '原本只是想體驗自己創造的世界，卻發現事情好像沒那麼簡單……'
    ],
    episodes: [
        { ep: 1, title: '明天還要上班啊！', yt: 'rWhugjLApS0', date: '2026-12-30', len: '3:01', text: '我用 AI 做了一款遊戲，結果自己被困在裡面？！' }
    ]
}
