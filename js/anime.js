// 動畫連載頁：依 data/anime.js 列出集數、切換播放器（不自動播放）。網址 #ep02 可以直接連到指定集數。
(() => {
    'use strict'
    const A = window.OL_ANIME, $ = (s) => document.querySelector(s)
    if (!A || !Array.isArray(A.episodes) || !A.episodes.length) return
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    const no = (e) => 'EP' + String(e.ep).padStart(2, '0')
    const day = (d) => String(d).replace(/-/g, '/')
    const thumb = (e, q) => `https://i.ytimg.com/vi/${encodeURIComponent(e.yt)}/${q}.jpg`
    const eps = A.episodes, frame = $('#apFrame'), list = $('#apList')
    let cur = null

    list.innerHTML = eps.map((e) =>
        `<button type="button" class="ap-card" data-ep="${e.ep}"><span class="ap-card-pic"><img src="${thumb(e, 'mqdefault')}" width="320" height="180" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><i>${no(e)}</i>${e.len ? `<em>${esc(e.len)}</em>` : ''}</span><b>${esc(e.title)}</b><small>${day(e.date)} 上線</small></button>`
    ).join('') + `<div class="ap-next"><b>${'EP' + String(Math.max(...eps.map((e) => e.ep)) + 1).padStart(2, '0')}</b><strong>製作中</strong><span>敬請期待</span></div>`

    const play = (e, scroll) => {
        if (cur !== e) {
            // 第一次顯示而且就是頁面上寫好的那一集時，不重設 src，免得播放器重新載入
            const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(e.yt)}?rel=0&playsinline=1`
            if (frame.getAttribute('src') !== src) frame.src = src
            frame.title = `《${A.series}》${no(e)} ${e.title}`
            $('#apEp').textContent = no(e); $('#apTitle').textContent = e.title
            $('#apMeta').textContent = `${day(e.date)} 上線${e.len ? '・片長 ' + e.len : ''}`
            $('#apText').textContent = e.text || ''; $('#apText').hidden = !e.text
            $('#apYt').href = `https://www.youtube.com/watch?v=${encodeURIComponent(e.yt)}`
            $('#apBg').style.backgroundImage = `url(${thumb(e, 'mqdefault')})`
            for (const b of list.querySelectorAll('.ap-card')) b.setAttribute('aria-current', +b.dataset.ep === e.ep)
            cur = e
        }
        if (scroll) $('#player').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
    const fromHash = () => { const m = /^#ep0*(\d+)$/i.exec(location.hash); return m ? eps.find((e) => e.ep === +m[1]) : null }
    list.addEventListener('click', (ev) => {
        const b = ev.target.closest('.ap-card'); if (!b) return
        const e = eps.find((x) => x.ep === +b.dataset.ep); if (!e) return
        history.replaceState(null, '', '#' + no(e).toLowerCase()); play(e, true)
    })
    addEventListener('hashchange', () => { const e = fromHash(); if (e) play(e, true) })
    play(fromHash() || eps[0], false)
    $('#apH1').textContent = `《${A.series}》`
})()
