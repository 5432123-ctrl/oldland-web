// 首頁 v2.0.0 改版的互動：章節分頁、二轉影片牆、截圖放大與影片播放。
// 影片不放在官網：一律指向遊戲站已公開的 updates/<id>/media/（和改版專題共用同一份），點了才載入。
(() => {
    'use strict'
    const CFG = window.OL_SITE || {}
    const $ = (s, r = document) => r.querySelector(s)
    const $$ = (s, r = document) => [...r.querySelectorAll(s)]
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    const MEDIA = CFG.DATA_URL || ''

    // ───── 燈箱：圖片與影片共用 ─────
    const lb = $('#lightbox'), img = $('#lbImg'), vid = $('#lbVid'), cap = $('#lbCap')
    const open = (o) => {
        if (!lb || !lb.showModal) { if (o.video) location.href = o.video; return }
        const v = !!o.video
        img.hidden = v; if (vid) vid.hidden = !v
        if (v && vid) { vid.poster = o.poster || ''; vid.src = o.video; vid.play().catch(() => {}) }
        else { img.src = o.img; img.alt = o.alt || '' }
        cap.textContent = o.cap || ''
        lb.showModal()
    }
    if (lb) {
        lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lb-x')) lb.close() })
        lb.addEventListener('close', () => { if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load() } })
    }
    document.addEventListener('click', (e) => {
        const v = e.target.closest('[data-video]')
        if (v) { open({ video: /^https?:/.test(v.dataset.video) ? v.dataset.video : MEDIA + v.dataset.video, poster: v.dataset.poster, cap: v.dataset.cap }); return }
        const z = e.target.closest('[data-zoom]')
        if (z && !e.target.closest('a')) { const i = $('img', z), c = $('figcaption', z); if (i) open({ img: i.currentSrc || i.src, alt: i.alt, cap: i.alt || (c && c.textContent) }) }
    })
    // 可放大的圖用鍵盤也能開
    for (const z of $$('[data-zoom]')) {
        z.tabIndex = 0; z.setAttribute('role', 'button'); z.setAttribute('aria-label', '放大：' + (($('img', z) || {}).alt || '遊戲畫面'))
        z.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); z.click() } })
    }

    // ───── 章節分頁 ─────
    const chap = $('#chap')
    if (chap) {
        const tabs = $$('[role="tab"]', chap), panels = $$('[role="tabpanel"]', chap)
        const pick = (i, focus) => {
            i = (i + tabs.length) % tabs.length
            tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1 })
            panels.forEach((p, k) => { p.hidden = k !== i })
            if (focus) tabs[i].focus()
            if (tabs[i].scrollIntoView && matchMedia('(max-width: 899px)').matches && focus !== 0) tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
        }
        tabs.forEach((t, i) => {
            t.addEventListener('click', () => pick(i))
            t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); pick(i + d, true) } })
        })
    }

    // ───── 二轉影片牆（資料來自二轉改版專題 updates/adv2/feature.json；讀不到就整塊不顯示） ─────
    const box = $('#adv'), grid = $('#advGrid'), UPD = window.OL_UPD
    if (box && grid && UPD) UPD.load('adv2').then(({ F }) => {
        if (!Array.isArray(F.lines) || !F.classes) return
        const base = MEDIA + 'updates/adv2/' // 媒體只在遊戲正式站
        grid.innerHTML = F.lines.map((L) => L.classes.filter((k) => F.classes[k] && F.classes[k].video).map((k) => {
            const c = F.classes[k]
            return `<button type="button" class="adv-c" style="--ac:${esc(c.c)}" data-video="${esc(base + c.video)}" data-poster="${esc(base + c.poster)}" data-cap="${esc(c.t + '・' + c.ult + '（實機影片）')}">` +
                `<img src="${esc(base + c.poster)}" alt="${esc(c.t + '的必殺技「' + c.ult + '」')}" loading="lazy" decoding="async" width="640" height="360">` +
                `<em>${esc(L.t)}二轉</em><span class="shot-play" aria-hidden="true"></span>` +
                `<span class="adv-t"><b>${esc(c.t)}</b><small>${esc(c.hook)}</small></span></button>`
        }).join('')).join('')
        box.hidden = !grid.children.length
    }).catch(() => {})
})()
