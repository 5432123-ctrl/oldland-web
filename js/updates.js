// 改版專題資料（和遊戲內大型改版公告共用同一份）：遊戲專案的 updates/<id>/feature.json＋media/。
// 官網直接向遊戲站讀取（預覽站讀測試版）；讀不到時改用本站的快照 data/features.js（tools/sync-news.mjs 只同步已公開公告用到的專題），媒體仍指向遊戲站。
window.OL_UPD = (() => {
    const CFG = window.OL_SITE || {}, cache = {}
    const ok = (F) => F && typeof F === 'object' && (Array.isArray(F.sections) || (F.classes && Array.isArray(F.lines))) // 職業型（adv2）或副本型（sections，v1.16.0 起）
    function load(id) {
        if (!/^[a-z0-9-]+$/.test(id)) return Promise.reject(new Error('bad id'))
        if (cache[id]) return cache[id]
        const base = CFG.GAME_DATA + 'updates/' + id + '/'
        const snap = () => {
            const F = window.OL_FEATURES && window.OL_FEATURES[id]
            if (!ok(F)) throw new Error('no feature ' + id)
            return { F, base: CFG.DATA_URL + 'updates/' + id + '/' }
        }
        cache[id] = fetch(base + 'feature.json?t=' + Math.floor(Date.now() / 6e5))
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error('http ' + r.status))))
            .then((F) => { if (!ok(F)) throw new Error('bad feature'); return { F, base } })
            .catch(snap)
        cache[id].catch(() => { delete cache[id] })
        return cache[id]
    }
    // 公告裡指定為大型改版、帶有專題的那一筆（最新的優先）
    const major = (N, days) => (Array.isArray(N) ? N : []).find((n) => n && n.tier === 'major' && n.feature && (!days || (Date.now() - new Date(n.date + 'T00:00:00').getTime()) / 864e5 <= days))
    const page = (id) => 'updates/' + id + '.html'
    return { load, major, page }
})()
