// 公開封測狀態：遊戲入口開關、倒數計時、封測活動區塊。
// 設定都在 js/config.js（GAME_OPEN、BETA）。這支檔案只負責把設定套到頁面上。
// 倒數歸零「不會」自動開放入口：入口只看 CFG.GAME_OPEN。
;(() => {
    'use strict'
    const CFG = window.OL_SITE
    if (!CFG) return
    const B = CFG.BETA
    const $$ = (s, r = document) => [...r.querySelectorAll(s)]
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    const q = new URLSearchParams(location.search)

    // 本機測試用：?state=open 模擬開放、?now=2026-12-18T19:59:50+08:00 模擬時間。正式網域無效。
    const OPEN = local && q.has('state') ? q.get('state') === 'open' : !!CFG.GAME_OPEN
    const fake = local && q.get('now') ? Date.parse(q.get('now')) : NaN
    const skew = isNaN(fake) ? 0 : fake - Date.now()
    const now = () => Date.now() + skew
    const T0 = Date.parse(B.start), T1 = Date.parse(B.end)

    // 官網首頁網址（從這支檔案的位置推算，任何子路徑、子頁面都適用）
    const script = document.currentScript
    const HOME = script && script.src ? new URL('../', script.src).href : ''

    // ───── 入口按鈕 ─────
    const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t }
    CFG.syncPlay = () => {
        for (const a of $$('[data-play]')) {
            const span = a.querySelector('span'), small = a.querySelector('small')
            const foot = !!a.closest('footer')
            if (OPEN) {
                a.href = CFG.GAME_URL; a.target = '_blank'; a.rel = 'noopener'
                if (span) { setText(span, '立即遊玩'); setText(small, '免下載・瀏覽器直接開始') }
                else setText(a, foot ? '進入遊戲' : '立即遊玩')
            } else {
                if (!/#beta$/.test(a.getAttribute('href') || '')) a.setAttribute('href', (HOME || '') + '#beta')
                a.removeAttribute('target'); a.removeAttribute('rel')
                if (span) { setText(span, '公開封測預告'); setText(small, '12/18（五）20:00 開放') }
                else setText(a, foot ? '公開封測預告' : '封測預告')
            }
        }
    }

    // ───── 階段 ─────
    // before：開放前　wait：已過開放時間、等待官方確認　live：封測進行中　ended：封測結束
    const phase = () => {
        const t = now()
        if (OPEN) return t < T1 ? 'live' : 'ended'
        return t < T0 ? 'before' : t < T1 ? 'wait' : 'ended'
    }
    const pad = (n) => String(n).padStart(2, '0')
    const parts = (ms) => {
        const s = Math.max(0, Math.floor(ms / 1000))
        return [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]
    }
    const LABEL = {
        before: '距離公開封測開放',
        wait: '開放時間已到，請等待官方確認',
        live: '距離封測預計結束',
        ended: '公開封測已結束'
    }
    let last = ''
    const tick = () => {
        const p = phase()
        const target = p === 'before' ? T0 : p === 'live' ? T1 : now()
        const [d, h, m, s] = parts(target - now())
        if (p !== last) {
            last = p
            document.documentElement.dataset.phase = p
            for (const el of $$('[data-phase-show]')) el.hidden = !el.dataset.phaseShow.split(' ').includes(p)
            for (const el of $$('[data-when]')) el.hidden = (el.dataset.when === 'open') !== OPEN
            for (const el of $$('[data-count-label]')) setText(el, LABEL[p])
            CFG.syncPlay()
        }
        const live = p === 'before' || p === 'live'
        for (const el of $$('[data-countdown]')) {
            el.classList.toggle('idle', !live)
            const v = [d, pad(h), pad(m), pad(s)]
            $$('b', el).forEach((b, i) => setText(b, String(v[i])))
        }
        for (const el of $$('[data-countdown-text]'))
            setText(el, p === 'before' ? `距離開放　${d} 天 ${pad(h)}:${pad(m)}:${pad(s)}`
                : p === 'wait' ? '開放時間已到，請等待官方確認'
                : p === 'live' ? `封測進行中　距離結束 ${d} 天 ${pad(h)}:${pad(m)}:${pad(s)}` : '公開封測已結束')
    }

    // ───── 封測備註 ─────
    const renderNotes = () => {
        const notes = $$('#betaNotes')[0]
        if (notes) notes.innerHTML = (B.notes || []).map((n) => `<li>${esc(n)}</li>`).join('')
        if (notes && !(B.notes || []).length) notes.hidden = true
    }

    // 看到封測區塊時，隱藏手機版浮動按鈕（避免重複）
    const bsec = document.getElementById('beta')
    if (bsec && 'IntersectionObserver' in window) new IntersectionObserver((es) => document.body.classList.toggle('in-beta', es[0].isIntersecting)).observe(bsec)

    renderNotes()
    tick()
    setInterval(tick, 1000)
    // 專題頁等動態產生的入口按鈕也要同步
    if ('MutationObserver' in window) new MutationObserver((ms) => {
        if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches('[data-play]') || n.querySelector('[data-play]'))))) CFG.syncPlay()
    }).observe(document.body, { childList: true, subtree: true })
})()
