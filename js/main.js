// OLDLAND Survivors 官方網站
(() => {
    'use strict'
    const CFG = window.OL_SITE || {}
    const $ = (s, r = document) => r.querySelector(s)
    const $$ = (s, r = document) => [...r.querySelectorAll(s)]
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

    // ───── 遊戲連結 ─────
    if (CFG.GAME_URL) for (const a of $$('[data-play]')) a.href = CFG.GAME_URL
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear()

    // ───── 導覽列 ─────
    const nav = $('#nav'), links = $('#navLinks'), toggle = $('#navToggle')
    const onScroll = () => {
        nav.classList.toggle('solid', scrollY > 24)
        const mp = $('.mobile-play'); if (mp) mp.classList.toggle('show', scrollY > innerHeight * 0.7 && scrollY + innerHeight < document.documentElement.scrollHeight - 260)
    }
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    const setMenu = (open) => { links.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? '關閉選單' : '開啟選單') }
    if (toggle) {
        toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')))
        links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false) })
        addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false) })
    }
    // 目前所在的區塊
    const secLinks = new Map($$('.nav-links a[href^="#"]').map((a) => [a.getAttribute('href').slice(1), a]))
    if (secLinks.size && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((es) => {
            for (const e of es) if (e.isIntersecting) for (const [id, a] of secLinks) a.classList.toggle('on', id === e.target.id)
        }, { rootMargin: '-45% 0px -50% 0px' })
        for (const id of secLinks.keys()) { const el = document.getElementById(id); if (el) io.observe(el) }
    }

    // ───── 進場動畫 ─────
    if ('IntersectionObserver' in window && !reduced) {
        const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }, { rootMargin: '0px 0px -8% 0px' })
        $$('.reveal').forEach((el) => io.observe(el))
    } else $$('.reveal').forEach((el) => el.classList.add('in'))

    // ───── 主視覺影片：桌機、非省流量、未要求減少動態時才載入 ─────
    const vid = $('#heroVideo')
    if (vid && !reduced && matchMedia('(min-width: 900px)').matches && !(navigator.connection && navigator.connection.saveData)) {
        const start = () => {
            vid.src = 'assets/hero/keyart-720.mp4'
            vid.addEventListener('playing', () => vid.classList.add('on'), { once: true })
            vid.play().catch(() => {})
        }
        if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', () => setTimeout(start, 300))
        document.addEventListener('visibilitychange', () => { if (!vid.src) return; if (document.hidden) vid.pause(); else vid.play().catch(() => {}) })
    }

    // ───── 職業 ─────
    const CL = window.OL_CLASSES, tabs = $('#clsTabs')
    if (CL && tabs) {
        const info = $('#clsInfo'), spr = $('#clsSpr'), box = $('#cls'), en = $('#clsEn')
        let cur = -1, timer = 0, touched = false
        // 二轉（來自已公開的改版專題 feature.json 的 lines／classes；沒有就不顯示）
        const advRow = (c) => {
            const A = window.OL_ADV; if (!A || !Array.isArray(A.F.lines)) return ''
            const L = A.F.lines.find((l) => l.id === c.id); if (!L) return ''
            return `<div class="cls-adv"><em>二轉</em>${L.classes.filter((k) => A.F.classes[k]).map((k) => { const a = A.F.classes[k]; return `<a href="${A.page}#c-${k}" style="--ac:${esc(a.c)}"><b>${esc(a.t)}</b><small>${esc(a.role)}</small></a>` }).join('')}</div>`
        }
        tabs.innerHTML = CL.map((c, i) => `<button class="cls-tab" role="tab" id="clsTab${i}" aria-controls="clsInfo" aria-selected="false" tabindex="-1" style="--cc:${c.color}" data-i="${i}"><b>${esc(c.name)}</b><small>${esc(c.en)}</small></button>`).join('')
        const pick = (i, focus) => {
            i = (i + CL.length) % CL.length; if (i === cur && focus !== 'redraw') return
            cur = i; const c = CL[i]
            $$('.cls-tab', tabs).forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; if (j === i && focus) b.focus() })
            box.style.setProperty('--cc', c.color)
            spr.className = 'spr cls-spr spr-' + c.id; void spr.offsetWidth; spr.classList.add('swap')
            en.textContent = c.en
            info.setAttribute('aria-labelledby', 'clsTab' + i)
            info.innerHTML =
                `<span class="cls-role">${esc(c.role)}</span>` +
                `<h3>${esc(c.name)}<span class="cls-diff">上手難度 <i>${'★'.repeat(c.diff)}${'☆'.repeat(3 - c.diff)}</i></span></h3>` +
                `<p class="cls-desc">${esc(c.desc)}</p>` +
                `<ul class="cls-stats">${c.st.map((v, k) => `<li>${window.OL_STATS[k]}<div class="bar" role="img" aria-label="${v} / 5">${[1, 2, 3, 4, 5].map((n) => `<i${n <= v ? ' class="f"' : ''}></i>`).join('')}</div></li>`).join('')}</ul>` +
                `<ul class="cls-pts">${c.pts.map((p) => `<li><b>${esc(p[0])}</b>${esc(p[1])}</li>`).join('')}</ul>` +
                `<div class="cls-skills"><span><em>基礎</em>${esc(c.basic)}</span>${c.skills.map((s) => `<span>${esc(s)}</span>`).join('')}<span class="ult"><em>必殺</em>${esc(c.ult)}</span><span class="dash"><em>閃避</em>${esc(c.dash)}</span></div>` +
                advRow(c)
        }
        window.OL_CLS_REDRAW = () => pick(cur, 'redraw')
        const stop = () => { touched = true; clearInterval(timer) }
        tabs.addEventListener('click', (e) => { const b = e.target.closest('.cls-tab'); if (b) { stop(); pick(+b.dataset.i) } })
        tabs.addEventListener('keydown', (e) => {
            const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
            if (d) { e.preventDefault(); stop(); pick(cur + d, true) }
        })
        pick(0)
        // 還沒操作過時自動輪播（只在看得到的時候）
        if (!reduced && 'IntersectionObserver' in window) {
            new IntersectionObserver((es) => {
                clearInterval(timer)
                if (es[0].isIntersecting && !touched) timer = setInterval(() => pick(cur + 1), 6000)
            }, { threshold: 0.3 }).observe(box)
            box.addEventListener('pointerenter', () => clearInterval(timer))
        }
    }

    // ───── 公告 ─────
    const shortTitle = (t) => { const m = /[—–-]\s*(.+)$/.exec(String(t).replace(/^《[^》]*》\s*/, '')); return m ? m[1].trim() : String(t) }
    const fresh = (d) => (Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5 <= (CFG.NEW_DAYS || 7)
    const plain = (it) => it.filter((s) => !s.startsWith('## '))
    const fmtItem = (s) => esc(s).replace(/^【([^】]+)】/, '<b>【$1】</b>')
    // 公告分級：major 大型改版｜update 一般更新｜fix 維護與修正（舊公告沒有 tier 就不顯示）
    const TIER = { major: '大型改版', update: '更新', fix: '維護' }
    const tierTag = (n) => (TIER[n.tier] ? `<span class="news-tier t-${n.tier}">${TIER[n.tier]}</span>` : '')
    const isMajor = (n) => n.tier === 'major' || (!n.tier && /^\d+\.\d+\.0$/.test(n.v))
    const UPD = window.OL_UPD

    function renderNews() {
        const N = window.OL_NEWS; if (!Array.isArray(N) || !N.length) return
        // 主視覺的最新消息
        const ht = $('#heroNewsTitle'), hm = $('#heroNewsMeta'), hn = $('#heroNews')
        if (ht) { ht.textContent = shortTitle(N[0].title); hm.textContent = `v${N[0].v}　${N[0].date}`; hn.href = 'news.html#v' + N[0].v }
        // 首頁：最新三則
        const list = $('#newsList')
        if (list) list.innerHTML = N.slice(0, 3).map((n) =>
            `<a class="news-card" href="news.html#v${esc(n.v)}">` +
            `<div class="news-meta"><span class="news-v">v${esc(n.v)}</span>${tierTag(n)}<time datetime="${esc(n.date)}">${esc(n.date)}</time>${fresh(n.date) ? '<span class="news-new">NEW</span>' : ''}</div>` +
            `<h3>${esc(shortTitle(n.title))}</h3>` +
            `<ul>${plain(n.items).slice(0, 3).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` +
            `<span class="news-more">閱讀全文 →</span></a>`).join('')
        // 公告頁：全部
        const log = $('#log')
        if (log) {
            const major = log.dataset.filter === 'major'
            const open = decodeURIComponent(location.hash.slice(1))
            const rows = N.filter((n) => !major || isMajor(n))
            log.innerHTML = rows.map((n, i) => {
                let html = '', inList = false
                for (const s of n.items) {
                    if (s.startsWith('## ')) { if (inList) { html += '</ul>'; inList = false } html += `<h3>${esc(s.slice(3))}</h3>` }
                    else { if (!inList) { html += '<ul>'; inList = true } html += `<li>${fmtItem(s)}</li>` }
                }
                if (inList) html += '</ul>'
                if (n.feature && n.tier === 'major' && UPD) html = `<p class="log-ft"><a class="btn btn-play" href="${UPD.page(n.feature)}">✦ 閱讀改版專題</a></p>` + html
                return `<details class="log-item" id="v${esc(n.v)}"${open === 'v' + n.v || (!open && i === 0) ? ' open' : ''}>` +
                    `<summary><div class="news-meta"><span class="news-v">v${esc(n.v)}</span>${tierTag(n)}<time datetime="${esc(n.date)}">${esc(n.date)}</time>${fresh(n.date) ? '<span class="news-new">NEW</span>' : ''}</div><h2>${esc(shortTitle(n.title))}</h2></summary>` +
                    `<div class="log-body">${html}</div></details>`
            }).join('')
            const el = open && document.getElementById(open); if (el) el.scrollIntoView()
        }
        renderMajor(N)
    }
    // 首頁的大型改版橫幅＋職業區的二轉（只用公告裡標為 major 且帶有專題的那一筆）
    let majorId = '', advId = ''
    function renderMajor(N) {
        const box = $('#major'); if (!UPD) return
        // 職業區的二轉列：來自帶有職業資料（lines／classes）的大型改版專題，不受天數限制；副本型專題（sections）不提供二轉列
        const majors = (Array.isArray(N) ? N : []).filter((m) => m && m.tier === 'major' && m.feature)
        const adv = (i) => { const m = majors[i]; if (!m || m.feature === advId) return; UPD.load(m.feature).then(({ F, base }) => {
            if (!Array.isArray(F.lines)) return adv(i + 1)
            advId = m.feature; window.OL_ADV = { F, base, page: UPD.page(m.feature) }; if (window.OL_CLS_REDRAW) window.OL_CLS_REDRAW()
        }).catch(() => adv(i + 1)) }
        adv(0)
        const n = UPD.major(N, CFG.MAJOR_DAYS); if (!n || n.feature === majorId) return // 橫幅：最新一筆大型改版，只在 MAJOR_DAYS 天內顯示
        majorId = n.feature
        UPD.load(n.feature).then(({ F, base }) => {
            if (!box) return
            const H = F.hero || {}
            box.innerHTML = `<a class="major-in" href="${UPD.page(n.feature)}">` +
                `<picture><source media="(max-width: 699px)" srcset="${esc(base + (H.tall || H.small))}"><img src="${esc(base + (H.small || H.wide))}" alt="" loading="lazy" decoding="async"></picture>` +
                `<div class="major-t"><span class="major-tag">v${esc(n.v)}・大型改版</span><strong>${esc(F.theme)}<small>${esc(F.en)}</small></strong><p>${esc(F.tagline)}</p><span class="btn btn-play">閱讀改版專題 →</span></div></a>`
            box.hidden = false
        }).catch(() => { majorId = '' })
    }
    renderNews()
    for (const b of $$('.log-filter button')) b.addEventListener('click', () => {
        $$('.log-filter button').forEach((x) => x.setAttribute('aria-pressed', x === b))
        $('#log').dataset.filter = b.dataset.f; history.replaceState(null, '', location.pathname); renderNews()
    })
    addEventListener('hashchange', () => { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView() } })
    // 向遊戲正式站取最新公告（和遊戲內的公告是同一份）；失敗就維持本站同步的版本
    if (CFG.LIVE_NEWS && CFG.GAME_URL && location.protocol !== 'file:' && ($('#newsList') || $('#log') || $('#heroNews'))) {
        const snap = window.OL_NEWS
        const s = document.createElement('script')
        s.src = CFG.GAME_DATA + 'src/news.js?t=' + Math.floor(Date.now() / 6e5); s.async = true
        s.onload = () => {
            // 預覽站：待公開的草稿排在最前面（正式站不讀草稿）
            if (CFG.PREVIEW && Array.isArray(window.OL_NEWS_DRAFT) && Array.isArray(window.OL_NEWS)) window.OL_NEWS = [...window.OL_NEWS_DRAFT, ...window.OL_NEWS]
            const N = window.OL_NEWS
            const ok = Array.isArray(N) && N.length && N.every((n) => n && typeof n.v === 'string' && typeof n.title === 'string' && Array.isArray(n.items))
            if (!ok) { window.OL_NEWS = snap; return }
            if (!snap || N[0].v !== snap[0].v || N.length !== snap.length || N[0].tier !== snap[0].tier) renderNews()
        }
        s.onerror = () => { window.OL_NEWS = snap }
        const go = () => document.head.appendChild(s)
        if (document.readyState === 'complete') go(); else addEventListener('load', go)
    }

    // ───── 遊戲畫面燈箱 ─────
    const lb = $('#lightbox')
    if (lb && lb.showModal) {
        const img = $('#lbImg'), cap = $('#lbCap')
        for (const b of $$('#gallery button[data-full]')) b.addEventListener('click', () => {
            const t = $('img', b); img.src = b.dataset.full; img.alt = t.alt; cap.textContent = $('span', b).textContent; lb.showModal()
        })
        lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lb-x')) lb.close() })
    }
})()
