// OLDLAND Survivors 官方網站
(() => {
    'use strict'
    const CFG = window.OL_SITE || {}
    const $ = (s, r = document) => r.querySelector(s)
    const $$ = (s, r = document) => [...r.querySelectorAll(s)]
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

    // ───── 遊戲連結 ─────
    if (CFG.syncPlay) CFG.syncPlay()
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

    // ───── 主視覺影片：非省流量、未要求減少動態時才載入（手機用較小的裁切版）；播不了就退回原本的主視覺圖 ─────
    const vid = $('#heroVideo')
    if (vid && !reduced && !(navigator.connection && navigator.connection.saveData)) {
        const hero = vid.closest('.hero'), wide = matchMedia('(min-width: 900px)')
        let dead = false
        const fallback = () => { dead = true; vid.classList.remove('on'); hero.classList.add('no-video') }
        const play = () => vid.play().catch((e) => { if (e.name === 'NotAllowedError') fallback() })
        const start = () => { if (dead) return; vid.classList.remove('on'); vid.muted = true; vid.src = wide.matches ? 'assets/hero/party-720.mp4' : 'assets/hero/party-mobile.mp4'; play() }
        vid.addEventListener('playing', () => vid.classList.add('on'))
        vid.addEventListener('error', fallback)
        wide.addEventListener('change', () => { if (vid.src) start() })
        if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', () => setTimeout(start, 300))
        document.addEventListener('visibilitychange', () => { if (!vid.src || dead) return; if (document.hidden) vid.pause(); else play() })
    }

    // ───── 角色（立繪＋遊戲中的像素角色） ─────
    const CL = window.OL_CLASSES, tabs = $('#chrTabs')
    if (CL && tabs) {
        const info = $('#chrInfo'), spr = $('#chrSpr'), box = $('#chr'), img = $('#chrImg'), small = matchMedia('(max-width: 899px)')
        const art = (c) => `assets/chars/${c.id}${small.matches ? '-m' : ''}.webp`
        const again = (el) => { if (reduced || !el) return; el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap') }
        let cur = -1, timer = 0, touched = false
        // 二轉（來自已公開的改版專題 feature.json 的 lines／classes；沒有就不顯示）
        const advRow = (c) => {
            const A = window.OL_ADV; if (!A || !Array.isArray(A.F.lines)) return ''
            const L = A.F.lines.find((l) => l.id === c.id); if (!L) return ''
            return `<div class="cls-adv"><em>二轉</em>${L.classes.filter((k) => A.F.classes[k]).map((k) => { const a = A.F.classes[k]; return `<a href="${A.page}#c-${k}" style="--ac:${esc(a.c)}"><b>${esc(a.t)}</b><small>${esc(a.role)}</small></a>` }).join('')}</div>`
        }
        tabs.innerHTML = CL.map((c, i) => `<button type="button" class="chr-tab" role="tab" id="chrTab${i}" aria-controls="chrInfo" aria-selected="false" tabindex="-1" style="--cc:${c.color}" data-i="${i}" aria-label="${esc(c.name)}"><img src="assets/chars/${c.id}-face.webp" width="144" height="144" alt="" loading="lazy" decoding="async"><span>${esc(c.name)}</span></button>`).join('')
        $('#chrOf').textContent = '/ ' + String(CL.length).padStart(2, '0')
        const show = (c) => { img.src = art(c); img.width = c.art.w; img.height = c.art.h; img.alt = `${c.name}的角色立繪`; again(img) }
        const pick = (i, focus) => {
            i = (i + CL.length) % CL.length; const redraw = focus === 'redraw'; if (i === cur && !redraw) return
            const first = cur < 0; cur = i; const c = CL[i]
            $$('.chr-tab', tabs).forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; if (j === i && focus === true) b.focus() })
            if (!redraw) {
                box.style.setProperty('--cc', c.color)
                spr.className = 'spr spr-' + c.id
                $('#chrV').textContent = c.name; $('#chrEn').textContent = c.en; $('#chrWord').textContent = c.en; $('#chrNo').textContent = String(i + 1).padStart(2, '0')
                // 第一張交給瀏覽器延後載入（捲到附近才抓）；之後切換先把圖抓完再換，避免閃一下空白
                if (first) show(c)
                else { const pre = new Image(); pre.src = art(c); (pre.decode ? pre.decode().catch(() => {}) : Promise.resolve()).then(() => { if (cur === i) show(c) }) }
                again($('#chrSlash')); again($('#chrName')); again(info)
            }
            info.setAttribute('aria-labelledby', 'chrTab' + i)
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
        tabs.addEventListener('click', (e) => { const b = e.target.closest('.chr-tab'); if (b) { stop(); pick(+b.dataset.i) } })
        tabs.addEventListener('keydown', (e) => {
            const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
            if (d) { e.preventDefault(); stop(); pick(cur + d, true) }
        })
        $('#chrPrev').addEventListener('click', () => { stop(); pick(cur - 1) })
        $('#chrNext').addEventListener('click', () => { stop(); pick(cur + 1) })
        // 手機：在立繪上左右滑動換角色
        let sx = null
        const stage = $('.chr-stage', box)
        stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX }, { passive: true })
        stage.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) { stop(); pick(cur + (dx < 0 ? 1 : -1)) } }, { passive: true })
        const want = CL.findIndex((c) => c.id === new URLSearchParams(location.search).get('c'))
        pick(want < 0 ? 0 : want); if (want >= 0) touched = true
        // 還沒操作過時自動輪播（只在看得到的時候）
        if (!reduced && 'IntersectionObserver' in window) {
            new IntersectionObserver((es) => {
                clearInterval(timer)
                if (es[0].isIntersecting && !touched) timer = setInterval(() => pick(cur + 1), 7000)
            }, { threshold: 0.3 }).observe(box)
            box.addEventListener('pointerenter', () => clearInterval(timer))
        }
    }

    // ───── 首頁：原創動畫入口帶入最新一集 ─────
    const AN = window.OL_ANIME, aniEp = $('#aniEp')
    if (AN && AN.episodes && AN.episodes[0] && aniEp) {
        const e = AN.episodes[0], no = 'EP' + String(e.ep).padStart(2, '0')
        aniEp.textContent = no; $('#aniLatest').textContent = `${no}｜${e.title}`
        $('#aniImg').src = `https://i.ytimg.com/vi/${encodeURIComponent(e.yt)}/maxresdefault.jpg`
        $('#aniTitle').textContent = `《${AN.series}》`
    }

    // ───── 公告 ─────
    const shortTitle = (t) => { const m = /[—–-]\s*(.+)$/.exec(String(t).replace(/^《[^》]*》\s*/, '')); return m ? m[1].trim() : String(t) }
    const fresh = (d) => (Date.now() - new Date(d + 'T00:00:00').getTime()) / 864e5 <= (CFG.NEW_DAYS || 7)
    const plain = (it) => it.filter((s) => !s.startsWith('## '))
    const fmtItem = (s) => esc(s).replace(/^【([^】]+)】/, '<b>【$1】</b>')
    // 公告分級：major 大型改版｜update 一般更新｜fix 維護與修正（舊公告沒有 tier 就不顯示）
    const TIER = { major: '大型改版', update: '更新', fix: '維護' }
    const tierTag = (n) => (n.ev ? `<span class="news-tier t-event">${esc(n.ev.tag)}</span>` : TIER[n.tier] ? `<span class="news-tier t-${n.tier}">${esc(n.label || TIER[n.tier])}</span>` : '')
    const isMajor = (n) => n.tier === 'major' || (!n.tier && /^\d+\.\d+\.0$/.test(n.v))
    const UPD = window.OL_UPD

    // 官網活動（data/events.js）：轉成和遊戲公告相同的格式，依日期併入公告；同一天活動排在改版前面
    const EV = CFG.EVENTS || {}, NOTE = window.OL_NOTICES || {} // NOTE：更正說明，顯示在公告與專題最上方
    const events = () => (Array.isArray(window.OL_EVENTS) ? window.OL_EVENTS : []).filter((e) => Date.parse(e.at) <= Date.now()).sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    const key = (n) => (n.ev ? n.ev.id : 'v' + n.v)
    const verTag = (n) => (n.ev ? '' : `<span class="news-v">v${esc(n.v)}</span>`)
    // 開服開關（LAUNCH.OPENED）打開之前，不顯示開服當天（含）之後的遊戲公告：開服公告可以先同步進 data/news.js，不會提前露出
    const LA = (CFG.LAUNCH && CFG.LAUNCH.at || '').slice(0, 10)
    const launched = () => !LA || (CFG.LAUNCH.OPENED === true) || document.documentElement.dataset.phase === 'open'
    const shown = (N) => (launched() ? N : N.filter((n) => n.date < LA))
    const merged = (N) => [...events().map((e) => ({ ev: e, date: e.at.slice(0, 10), title: e.title, items: e.items })), ...N].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    const headline = (n) => (n.ev ? n.title : shortTitle(n.title))

    function renderNews() {
        const G = window.OL_NEWS; if (!Array.isArray(G) || !G.length) return
        const N = merged(shown(G))
        if (!N.length) return
        // 主視覺的最新消息
        const ht = $('#heroNewsTitle'), hm = $('#heroNewsMeta'), hn = $('#heroNews')
        if (ht) { ht.textContent = headline(N[0]); hm.textContent = `${N[0].ev ? N[0].ev.tag : 'v' + N[0].v}　${N[0].date}`; hn.href = 'news.html#' + key(N[0]) }
        // 首頁：最新三則
        const list = $('#newsList')
        // 開服後首頁不再列出「預計正式開服」的舊公告（公告頁保留紀錄）
        if (list) list.innerHTML = N.filter((n) => !(launched() && n.title.includes('預計正式開服'))).slice(0, 3).map((n) =>
            `<a class="news-card" href="news.html#${esc(key(n))}">` +
            `<div class="news-meta">${verTag(n)}${tierTag(n)}<time datetime="${esc(n.date)}">${esc(n.date)}</time>${fresh(n.date) ? '<span class="news-new">NEW</span>' : ''}</div>` +
            `<h3>${esc(headline(n))}</h3>` +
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
                const nt = n.feature && NOTE[n.feature]
                if (nt) html = `<p class="notice">${esc(nt.text)}<a href="#${esc(nt.href)}">查看公告 →</a></p>` + html
                return `<details class="log-item" id="${esc(key(n))}"${open === key(n) || (!open && i === 0) ? ' open' : ''}>` +
                    `<summary><div class="news-meta">${verTag(n)}${tierTag(n)}<time datetime="${esc(n.date)}">${esc(n.date)}</time>${fresh(n.date) ? '<span class="news-new">NEW</span>' : ''}</div><h2>${esc(headline(n))}</h2></summary>` +
                    `<div class="log-body">${html}</div></details>`
            }).join('')
            const el = open && document.getElementById(open); if (el) el.scrollIntoView()
        }
        renderMajor(G)
    }
    // 首頁的活動輪播＋職業區的二轉
    let advId = ''
    function renderMajor(N) {
        const box = $('#major'); if (!UPD) return
        // 職業區的二轉列：來自帶有職業資料（lines／classes）的大型改版專題，不受天數限制；副本型專題（sections）不提供二轉列
        const majors = (Array.isArray(N) ? N : []).filter((m) => m && m.tier === 'major' && m.feature)
        const adv = (i) => { const m = majors[i]; if (!m || m.feature === advId) return; UPD.load(m.feature).then(({ F, base }) => {
            if (!Array.isArray(F.lines)) return adv(i + 1)
            advId = m.feature; window.OL_ADV = { F, base, page: UPD.page(m.feature) }; if (window.OL_CLS_REDRAW) window.OL_CLS_REDRAW()
        }).catch(() => adv(i + 1)) }
        adv(0)
        if (!box) return
        // 輪播＝官網活動＋遊戲的大型改版專題，依發布時間由新到舊取前幾則；先顯示活動，專題讀到後再併入
        const max = EV.max || 3
        const evs = events().filter((e) => e.carousel !== false && (!e.until || Date.parse(e.until) > Date.now())).map((e) => ({ id: e.id, t: Date.parse(e.at), e }))
        const recent = majors.filter((m) => (Date.now() - Date.parse(m.date + 'T00:00:00+08:00')) / 864e5 <= (CFG.MAJOR_DAYS || 45)).slice(0, max)
        const top = (list) => list.sort((a, b) => b.t - a.t).slice(0, max)
        if (evs.length) carousel(box, top([...evs]))
        const turn = ++majorTurn
        Promise.all(recent.map((n) => UPD.load(n.feature).then(({ F, base }) => ({ id: n.feature, t: Date.parse(n.date + 'T00:00:00+08:00'), n, F, base })).catch(() => null)))
            .then((ms) => { if (turn === majorTurn) carousel(box, top([...evs, ...ms.filter(Boolean)])) })
    }
    const playBtn = (cls) => `<a class="btn ${cls}" data-play href="#beta">立即遊玩</a>`
    function slide(s) {
        const v = s.e ? { href: 'news.html#' + s.e.id, img: s.e.img, tall: s.e.tall, alt: s.e.alt, tag: s.e.tag, title: s.e.title, en: s.e.en, text: s.e.tagline }
            : { href: UPD.page(s.n.feature), img: s.base + (s.F.hero.small || s.F.hero.wide), tall: s.base + (s.F.hero.tall || s.F.hero.small), alt: s.F.theme, tag: `v${s.n.v}・大型改版`, title: s.F.theme, en: s.F.en, text: s.F.tagline + ((NOTE[s.n.feature] || {}).short || ''), px: true }
        const b = s.e && s.e.btn
        const btns = !b ? `<a class="btn btn-play" href="${esc(v.href)}">${s.e ? '查看公告' : '閱讀改版專題'} →</a>`
            : b.play ? playBtn('btn-play') + `<a class="btn btn-ghost" href="${esc(v.href)}">查看公告</a>`
            : `<a class="btn btn-play" href="${esc(b.href)}">${esc(b.t)}</a>` + playBtn('btn-ghost')
        return `<a class="major-img" href="${esc(v.href)}" tabindex="-1" draggable="false"><picture><source media="(max-width: 699px)" srcset="${esc(v.tall || v.img)}"><img${v.px ? ' class="px"' : ''} src="${esc(v.img)}" alt="${esc(v.alt || '')}" decoding="async" draggable="false"></picture></a>` +
            `<div class="major-t"><span class="major-tag">${esc(v.tag)}</span><strong>${esc(v.title)}<small>${esc(v.en || '')}</small></strong><p>${esc(v.text)}</p><div class="major-btns">${btns}</div></div>`
    }
    // 輪播：每 5 秒換一則、循環；滑鼠移入、鍵盤操作、看不到或分頁在背景時暫停；手機左右滑動。「減少動態」的使用者不自動播放
    let majorTurn = 0, carKeys = '', carCur = '', carTimer = 0, carGo = null
    const carHold = { hover: false, away: false }
    const carPlay = () => {
        clearInterval(carTimer)
        if (carGo && !reduced && !carHold.hover && !carHold.away && !document.hidden && !$('#major :focus-visible')) carTimer = setInterval(() => carGo(1), EV.ms || 5000)
    }
    function carousel(box, list) {
        const keys = list.map((s) => s.id).join()
        if (keys === carKeys) return
        const first = !carKeys; carKeys = keys
        box.hidden = !list.length
        const many = list.length > 1
        box.innerHTML = `<div class="major-in">${list.map((s, i) => `<article class="major-s" role="group" aria-roledescription="投影片" aria-label="${i + 1} / ${list.length}">${slide(s)}</article>`).join('')}` +
            (many ? '<button type="button" class="major-ar prev" aria-label="上一則"></button><button type="button" class="major-ar next" aria-label="下一則"></button>' : '') + '</div>' +
            (many ? `<div class="major-dots">${list.map((s, i) => `<button type="button" aria-label="第 ${i + 1} 則：${esc(s.e ? s.e.title : s.F.theme)}"></button>`).join('')}</div>` : '')
        if (CFG.syncPlay) CFG.syncPlay()
        const S = $$('.major-s', box), D = $$('.major-dots button', box)
        let cur = Math.max(0, list.findIndex((s) => s.id === carCur))
        const show = (i) => {
            cur = (i + list.length) % list.length; carCur = list[cur].id
            S.forEach((el, k) => { el.classList.toggle('on', k === cur); el.inert = k !== cur })
            D.forEach((el, k) => (k === cur ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current')))
        }
        show(cur)
        carGo = many ? (d) => show(cur + d) : null
        const move = (i) => { show(i); carPlay() }
        if (many) {
            $('.prev', box).onclick = () => move(cur - 1)
            $('.next', box).onclick = () => move(cur + 1)
            D.forEach((el, k) => { el.onclick = () => move(k) })
            const inn = $('.major-in', box); let x = 0, y0 = 0
            inn.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y0 = e.touches[0].clientY; clearInterval(carTimer) }, { passive: true })
            inn.addEventListener('touchend', (e) => {
                const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y0
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) move(cur + (dx < 0 ? 1 : -1)); else carPlay()
            }, { passive: true })
            inn.addEventListener('touchcancel', carPlay, { passive: true })
        }
        if (first) {
            box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { carHold.hover = true; carPlay() } })
            box.addEventListener('pointerleave', () => { carHold.hover = false; carPlay() })
            box.addEventListener('focusin', carPlay); box.addEventListener('focusout', () => setTimeout(carPlay))
            document.addEventListener('visibilitychange', carPlay)
            if ('IntersectionObserver' in window) new IntersectionObserver((es) => { carHold.away = !es[0].isIntersecting; carPlay() }, { threshold: 0.2 }).observe(box)
        }
        carPlay()
    }
    renderNews()
    for (const b of $$('.log-filter button')) b.addEventListener('click', () => {
        $$('.log-filter button').forEach((x) => x.setAttribute('aria-pressed', x === b))
        $('#log').dataset.filter = b.dataset.f; history.replaceState(null, '', location.pathname); renderNews()
    })
    addEventListener('hashchange', () => { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView() } })
    // 向遊戲正式站取最新公告（和遊戲內的公告是同一份）；失敗就維持本站同步的版本
    if (CFG.LIVE_NEWS && CFG.DATA_URL && location.protocol !== 'file:' && ($('#newsList') || $('#log') || $('#heroNews'))) {
        const snap = window.OL_NEWS
        const s = document.createElement('script')
        s.src = CFG.GAME_DATA + 'src/news.js?t=' + Math.floor(Date.now() / 6e5); s.async = true
        s.onload = () => {
            // 預覽站：待公開的草稿排在最前面（正式站不讀草稿）
            if (CFG.PREVIEW && Array.isArray(window.OL_NEWS_DRAFT) && Array.isArray(window.OL_NEWS)) window.OL_NEWS = [...window.OL_NEWS_DRAFT, ...window.OL_NEWS]
            const N = window.OL_NEWS
            const ok = Array.isArray(N) && N.length && N.every((n) => n && typeof n.v === 'string' && typeof n.title === 'string' && Array.isArray(n.items))
                // 遊戲站還沒更新到本站已同步的最新公告（開服切換時兩邊會差幾分鐘）：先維持本站版本，不讓新公告消失
                && (CFG.PREVIEW || !snap || !snap.length || N.some((n) => n.v === snap[0].v))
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
