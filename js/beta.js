// 封測與正式開服的狀態：遊戲入口開關、開服倒數、封測區塊。
// 設定都在 js/config.js（GAME_OPEN、BETA、LAUNCH）。這支檔案只負責把設定套到頁面上。
// 倒數歸零「不會」自動開放入口：正式開服的入口只看 CFG.LAUNCH.OPENED。
;(() => {
    'use strict'
    const CFG = window.OL_SITE
    if (!CFG) return
    const B = CFG.BETA
    const $$ = (s, r = document) => [...r.querySelectorAll(s)]
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    const q = new URLSearchParams(location.search)

    // 本機測試用：?opened=1 模擬已正式開服、?now=2026-12-28T10:00:00+08:00 模擬時間。正式網域無效。
    const L = CFG.LAUNCH || {}, OPENED = local && q.has('opened') ? q.get('opened') === '1' : !!L.OPENED
    const fake = local && q.get('now') ? Date.parse(q.get('now')) : NaN
    let skew = isNaN(fake) ? 0 : fake - Date.now()
    // 時間以伺服器為準（網站回應的 Date 標頭）：訪客的電腦時鐘不準或被改過，入口與倒數還是同一刻切換。取不到就用本機時間。
    //   這裡只影響官網畫面；能不能進遊戲由遊戲伺服器決定。
    const syncTime = async () => {
        if (!isNaN(fake)) return
        try {
            const t0 = Date.now(), r = await fetch((HOME || '') + 'robots.txt?t=' + t0, { method: 'HEAD', cache: 'no-store' }), d = Date.parse(r.headers.get('date'))
            if (d && Date.now() - t0 < 8000) { const s = d + 500 - (t0 + Date.now()) / 2; skew = Math.abs(s) < 2000 ? 0 : s; tick() } // Date 只到秒：差 2 秒內當成準的
        } catch (_) { }
    }
    const now = () => Date.now() + skew
    const T1 = Date.parse(B.end), TC = Date.parse(B.close || B.end), TL = Date.parse(L.at)

    // 官網首頁網址（從這支檔案的位置推算，任何子路徑、子頁面都適用）
    const script = document.currentScript
    const HOME = script && script.src ? new URL('../', script.src).href : ''

    // ───── 入口按鈕 ─────
    const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t }
    CFG.syncPlay = () => {
        const open = isOpen()
        for (const a of $$('[data-play]')) {
            const span = a.querySelector('span'), small = a.querySelector('small')
            const foot = !!a.closest('footer')
            a.classList.toggle('play-soon', !open)
            if (open) {
                a.href = CFG.GAME_URL; a.target = '_blank'; a.rel = 'noopener'
                if (span) { setText(span, '立即遊玩'); setText(small, '免下載・瀏覽器直接開始') }
                else setText(a, foot ? '進入遊戲' : '立即遊玩')
            } else {
                if (!/#beta$/.test(a.getAttribute('href') || '')) a.setAttribute('href', (HOME || '') + '#beta')
                a.removeAttribute('target'); a.removeAttribute('rel')
                if (span) { setText(span, '預計正式開服'); setText(small, L.short) }
                else setText(a, foot ? '預計正式開服 ' + L.short : a.classList.contains('nav-cta') ? '預計 12/31 開服' : '預計正式開服 ' + L.short)
            }
        }
    }

    // ───── 階段 ─────
    // live：封測進行中　closing：封測時間到、收尾中（入口還開著）　soon：封測結束、等待正式開服　wait：已過預計開服時間、等待官方確認　open：正式開服
    const phase = () => {
        const t = now()
        return OPENED ? 'open' : CFG.GAME_OPEN && t < T1 ? 'live' : CFG.GAME_OPEN && t < TC ? 'closing' : t < TL ? 'soon' : 'wait'
    }
    const isOpen = () => ['live', 'closing', 'open'].includes(phase())
    const pad = (n) => String(n).padStart(2, '0')
    const parts = (ms) => {
        const s = Math.max(0, Math.ceil(ms / 1000))
        return [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60]
    }
    let last = ''
    const tick = () => {
        const p = phase(), t = now(), run = t < TL && p !== 'open'
        const [d, h, m, s] = parts(TL - t)
        if (p !== last) {
            last = p
            document.documentElement.dataset.phase = p
            for (const el of $$('[data-phase-show]')) el.hidden = !el.dataset.phaseShow.split(' ').includes(p)
            for (const el of $$('[data-when]')) el.hidden = (el.dataset.when === 'open') !== isOpen()
            CFG.syncPlay()
        }
        for (const el of $$('[data-countdown]')) {
            el.classList.toggle('idle', !run)
            const v = [d, pad(h), pad(m), pad(s)]
            $$('b', el).forEach((b, i) => setText(b, String(v[i])))
        }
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
    syncTime(); setInterval(syncTime, 600000)
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncTime() })
    // 專題頁等動態產生的入口按鈕也要同步
    if ('MutationObserver' in window) new MutationObserver((ms) => {
        if (ms.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches('[data-play]') || n.querySelector('[data-play]'))))) CFG.syncPlay()
    }).observe(document.body, { childList: true, subtree: true })
})()
