// 改版專題頁（updates/<id>.html）：內容全部來自遊戲專案的 updates/<id>/feature.json（和遊戲內的大型改版公告是同一份），本頁只負責排版。
// 讀取順序：遊戲站（預覽站讀測試版）→ 本站快照 data/features.js。都讀不到就顯示「專題尚未公開或暫時讀不到」，不會出現空白頁。
(() => {
    'use strict'
    const CFG = window.OL_SITE || {}, UPD = window.OL_UPD
    const $ = (s, r = document) => r.querySelector(s)
    const $$ = (s, r = document) => [...r.querySelectorAll(s)]
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const lite = reduced || !!(navigator.connection && navigator.connection.saveData)
    const root = $('#ft'), id = root && root.dataset.id
    if (!root || !id || !UPD) return

    if (CFG.syncPlay) CFG.syncPlay()
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear()
    const nav = $('#nav'); addEventListener('scroll', () => nav && nav.classList.toggle('solid', scrollY > 24), { passive: true })
    const toggle = $('#navToggle'), links = $('#navLinks')
    if (toggle) toggle.addEventListener('click', () => { const o = !links.classList.contains('open'); links.classList.toggle('open', o); toggle.setAttribute('aria-expanded', o) })

    // 這份專題對應的公告（版本號）：從遊戲的公告讀；預覽站含草稿
    const news = new Promise((res) => {
        const pick = () => { const N = [...(CFG.PREVIEW && Array.isArray(window.OL_NEWS_DRAFT) ? window.OL_NEWS_DRAFT : []), ...(Array.isArray(window.OL_NEWS) ? window.OL_NEWS : [])]; res(N.find((n) => n && n.feature === id) || null) }
        if (!CFG.LIVE_NEWS) return pick()
        const s = document.createElement('script'); s.src = CFG.GAME_DATA + 'src/news.js?t=' + Math.floor(Date.now() / 6e5); s.async = true
        s.onload = pick; s.onerror = pick; document.head.appendChild(s)
    })

    Promise.all([UPD.load(id), news]).then(([{ F, base }, n]) => render(F, base, n)).catch(() => {
        root.innerHTML = '<section class="ft-miss wrap"><h1>改版專題暫時讀不到</h1><p>這份專題可能尚未公開，或網路暫時不穩。請稍後再試，或到遊戲公告查看最新內容。</p><p><a class="btn btn-ghost" href="../news.html">查看遊戲公告</a></p></section>'
    })

    // 更正說明（data/events.js 的 OL_NOTICES）
    const nt = (window.OL_NOTICES || {})[id]
    const notice = nt ? `<div class="wrap"><p class="notice">${esc(nt.text)}<a href="../news.html#${esc(nt.href)}">查看公告 →</a></p></div>` : ''

    // 副本型專題（v1.16.0〈失落的王城〉起）：F.sections＝[{ id, en, lead, media: { img | video, poster, cap }, cards: [{ img, t, d }], points: [{ t, d }] }]，章節名取 F.chapters
    function renderSections(F, u, n, H, ch) {
        const head = (S) => `<header class="ft-head reveal"><p class="ft-no">CHAPTER ${esc(ch(S.id).no)}<span>${esc(S.en)}</span></p><h2>${esc(S.t || ch(S.id).t)}</h2></header>`
        const media = (M) => !M ? '' : `<figure class="ft-media reveal">${M.video ? `<video muted playsinline loop preload="none" poster="${esc(u(M.poster))}" data-src="${esc(u(M.video))}" data-auto></video>` : `<img src="${esc(u(M.img))}" alt="${esc(M.cap)}" loading="lazy" decoding="async">`}${M.cap ? `<figcaption>${esc(M.cap)}</figcaption>` : ''}</figure>`
        root.innerHTML = `
<section class="ft-hero ft-hero-scene" style="--fc:${esc(F.color || '#ffd77a')}">
  <picture class="ft-bg"><source media="(max-width: 699px)" srcset="${esc(u(H.tall))}"><img src="${esc(u(H.wide))}" alt="" fetchpriority="high"></picture>
  <div class="ft-title">
    <p class="ft-tag">${n ? `v${esc(n.v)}・` : ''}大型改版</p>
    <h1>${esc(F.theme)}<small>${esc(F.en)}</small></h1>
    <p class="ft-tagline">${esc(F.tagline)}</p>
    <a class="btn btn-play btn-xl" data-play href="../index.html#beta"><span>公開封測預告</span><small>12/18（五）20:00 開放</small></a>
  </div>
</section>
<nav class="ft-chap" aria-label="專題章節"><div class="wrap">${(F.chapters || []).map((c) => `<a href="#${esc(c.id)}"><b>${esc(c.no)}</b>${esc(c.t)}</a>`).join('')}</div></nav>
${notice}<section class="ft-intro wrap reveal"><p class="ft-sum">${esc(F.summary)}</p>${(F.intro || []).map((p) => `<p>${esc(p)}</p>`).join('')}</section>
${(F.sections || []).map((S) => `<section class="ft-sec" id="${esc(S.id)}"><div class="wrap">${head(S)}
  ${S.lead ? `<p class="ft-lead reveal">${esc(S.lead)}</p>` : ''}
  ${media(S.media)}
  ${(S.cards || []).length ? `<div class="ft-cards">${S.cards.map((c) => `<article class="reveal">${c.img ? `<img src="${esc(u(c.img))}" alt="${esc(c.t)}" loading="lazy" decoding="async">` : ''}<h3>${esc(c.t)}</h3><p>${esc(c.d)}</p></article>`).join('')}</div>` : ''}
  ${(S.points || []).length ? `<ul class="ft-pts ft-pts2 reveal">${S.points.map((p) => `<li><b>${esc(p.t)}</b>${esc(p.d)}</li>`).join('')}</ul>` : ''}
</div></section>`).join('')}
<section class="ft-end wrap reveal">
  <ul class="ft-notes">${(F.notes || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
  <div class="ft-cta"><h2>${esc(F.tagline)}</h2><a class="btn btn-play btn-xl" data-play href="../index.html#beta"><span>公開封測預告</span><small>12/18（五）20:00 開放</small></a>${n ? `<a class="btn btn-ghost" href="../news.html#v${esc(n.v)}">閱讀完整改版公告</a>` : ''}</div>
</section>`
        const jump = (el, smooth) => {
            const off = () => el.getBoundingClientRect().top + scrollY + (parseFloat(getComputedStyle(el).paddingTop) || 0) - $('.ft-chap', root).getBoundingClientRect().bottom - 18
            scrollTo({ top: off(), behavior: smooth && !reduced ? 'smooth' : 'auto' })
            setTimeout(() => scrollTo({ top: off(), behavior: 'auto' }), smooth ? 700 : 50)
        }
        $('.ft-chap', root).addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); const el = a && document.getElementById(a.getAttribute('href').slice(1)); if (el) { e.preventDefault(); jump(el, true); history.replaceState(null, '', a.getAttribute('href')) } })
        const hashEl = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)))
        if (hashEl) setTimeout(() => jump(hashEl, false), 60)
        // 進到畫面才載入並播放（靜音、可暫停）；省流量或減少動態時只顯示封面，點了才播
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((es) => { for (const e of es) { const v = e.target; if (e.isIntersecting && !lite) { if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(() => { }) } else v.pause() } }, { threshold: 0.35 })
            $$('video[data-auto]', root).forEach((v) => io.observe(v))
            const rv = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target) } }, { rootMargin: '0px 0px -8% 0px' })
            if (!reduced) $$('.reveal', root).forEach((el) => rv.observe(el)); else $$('.reveal', root).forEach((el) => el.classList.add('in'))
        } else $$('.reveal', root).forEach((el) => el.classList.add('in'))
        $$('video[data-auto]', root).forEach((v) => v.addEventListener('click', () => { if (!v.getAttribute('src')) v.src = v.dataset.src; if (v.paused) v.play().catch(() => { }); else v.pause() }))
        document.addEventListener('visibilitychange', () => { if (document.hidden) $$('video', root).forEach((v) => v.pause()) })
    }

    function render(F, base, n) {
        const u = (p) => (p ? base + p : '')
        const H = F.hero || {}, C = F.classes || {}
        document.title = `${F.theme}｜${n ? 'v' + n.v + ' ' : ''}大型改版｜OLDLAND Survivors 奧蘭德：倖存者`
        const ch = (k) => (F.chapters || []).find((c) => c.id === k) || { no: '', t: '' }
        const head = (k, en) => `<header class="ft-head reveal"><p class="ft-no">CHAPTER ${esc(ch(k).no)}<span>${esc(en)}</span></p><h2>${esc(ch(k).t)}</h2></header>`
        if (F.sections) return renderSections(F, u, n, H, ch)
        const all = F.lines.flatMap((l) => l.classes.filter((k) => C[k]))
        const spr = (k, cls = '') => { const s = C[k].spr || {}; return `<i class="ft-spr ${cls}" style="--w:${+s.w || 0}px;--h:${+s.h || 0}px;--n:${+s.n || 1};background-image:url('${esc(u(s.src))}')"></i>` }
        // 主視覺：桌機＝背景＋九位角色（HTML 動畫，原始素材等比放大）；手機＝直式主視覺
        const BACK = ['archmage', 'warlock', 'sharpshooter', 'bloodarcher'], FRONT = ['darkknight', 'kensei', 'paladin', 'asura', 'cleric']
        const cast = [...BACK.map((k, i) => [k, 25 + i * 16.7, 36]), ...FRONT.map((k, i) => [k, 14 + i * 18, 6])].filter(([k]) => C[k])
        root.innerHTML = `
<section class="ft-hero" style="--fc:${esc(F.color || '#ffd77a')}">
  <picture class="ft-bg"><source media="(max-width: 699px)" srcset="${esc(u(H.tall))}"><img src="${esc(u(H.wide))}" alt="" fetchpriority="high"></picture>
  <div class="ft-cast" aria-hidden="true">${cast.map(([k, x, b], i) => `<span style="left:${x}%;bottom:${b}%;--c:${esc(C[k].c)};--d:${(i * 0.13).toFixed(2)}s">${spr(k)}</span>`).join('')}</div>
  <div class="ft-title">
    <p class="ft-tag">${n ? `v${esc(n.v)}・` : ''}大型改版</p>
    <h1>${esc(F.theme)}<small>${esc(F.en)}</small></h1>
    <p class="ft-tagline">${esc(F.tagline)}</p>
    <a class="btn btn-play btn-xl" data-play href="../index.html#beta"><span>公開封測預告</span><small>12/18（五）20:00 開放</small></a>
  </div>
</section>
<nav class="ft-chap" aria-label="專題章節"><div class="wrap">${(F.chapters || []).map((c) => `<a href="#${esc(c.id)}"><b>${esc(c.no)}</b>${esc(c.t)}</a>`).join('')}</div></nav>
${notice}<section class="ft-intro wrap reveal"><p class="ft-sum">${esc(F.summary)}</p>${(F.intro || []).map((p) => `<p>${esc(p)}</p>`).join('')}</section>

<section class="ft-sec" id="classes">
  <div class="wrap">${head('classes', 'NINE PATHS')}
  <div class="ft-picker reveal" role="tablist" aria-label="選擇二轉職業">${F.lines.map((l) => `<div class="ft-line"><p>${esc(l.t)}<small>${esc(l.en)}</small></p><div>${l.classes.filter((k) => C[k]).map((k) => `<button type="button" role="tab" class="ft-pick" id="c-${esc(k)}" data-k="${esc(k)}" style="--c:${esc(C[k].c)}" aria-selected="false">${spr(k)}<b>${esc(C[k].t)}</b></button>`).join('')}</div></div>`).join('')}</div>
  <div class="ft-stage reveal" role="tabpanel">
    <div class="ft-vid"><video muted playsinline loop preload="none" disablepictureinpicture></video><button type="button" class="ft-play" aria-label="播放能量技實機影片">▶</button><span class="ft-vcap">實機畫面・能量技</span></div>
    <div class="ft-info" aria-live="polite"></div>
  </div></div>
</section>

<section class="ft-sec ft-flow-sec" id="flow">
  <div class="wrap">${head('flow', 'THE ROAD')}
  <ol class="ft-flow">${(F.flow || []).map((f, i) => `<li class="reveal${f.img || f.video ? '' : ' nomedia'}"><div class="ft-fx"><b>${i + 1}</b><h3>${esc(f.t)}</h3><p>${esc(f.d)}</p></div>${f.video ? `<div class="ft-fm"><video muted playsinline loop preload="none" poster="${esc(u(f.poster))}" data-src="${esc(u(f.video))}" data-auto></video></div>` : f.img ? `<div class="ft-fm"><img src="${esc(u(f.img))}" alt="${esc(f.t)}" loading="lazy" decoding="async"></div>` : ''}</li>`).join('')}</ol></div>
</section>

<section class="ft-sec" id="panel">
  <div class="wrap">${head('panel', 'LOADOUT')}
  <p class="ft-lead reveal">${esc((F.panel || {}).lead)}</p>
  <div class="ft-panel reveal">
    <div class="ft-pm"><video muted playsinline loop preload="none" poster="${esc(u(F.panel.poster))}" data-src="${esc(u(F.panel.video))}" data-auto></video></div>
    <ul class="ft-pts">${(F.panel.points || []).map((p) => `<li><b>${esc(p.t)}</b>${esc(p.d)}</li>`).join('')}</ul>
    ${F.panel.img ? `<figure class="ft-tree"><img src="${esc(u(F.panel.img))}" alt="二轉技能樹" loading="lazy" decoding="async"><figcaption>二轉技能樹：每一招都是一條養成路線</figcaption></figure>` : ''}
  </div></div>
</section>

<section class="ft-sec" id="growth">
  <div class="wrap">${head('growth', 'GROWTH')}
  <div class="ft-grow">${(F.growth || []).map((g, i) => `<article class="reveal"><p class="ft-gn">0${i + 1}</p><h3>${esc(g.t)}</h3><p>${esc(g.d)}</p></article>`).join('')}</div></div>
</section>

<section class="ft-end wrap reveal">
  <ul class="ft-notes">${(F.notes || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
  <div class="ft-cta"><h2>${esc(F.tagline)}</h2><a class="btn btn-play btn-xl" data-play href="../index.html#beta"><span>公開封測預告</span><small>12/18（五）20:00 開放</small></a>${n ? `<a class="btn btn-ghost" href="../news.html#v${esc(n.v)}">閱讀完整改版公告</a>` : ''}</div>
</section>`

        // 章節列：捲到章節標題剛好露在章節列下方（媒體延後載入會改變高度，到達後再校正一次）
        const jump = (el, smooth) => {
            const off = () => el.getBoundingClientRect().top + scrollY + (parseFloat(getComputedStyle(el).paddingTop) || 0) - ($('.ft-chap', root).getBoundingClientRect().bottom - (scrollY > 0 ? 0 : 0)) - 18
            scrollTo({ top: off(), behavior: smooth && !reduced ? 'smooth' : 'auto' })
            setTimeout(() => scrollTo({ top: off(), behavior: 'auto' }), smooth ? 700 : 50)
        }
        $('.ft-chap', root).addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); const el = a && document.getElementById(a.getAttribute('href').slice(1)); if (el) { e.preventDefault(); jump(el, true); history.replaceState(null, '', a.getAttribute('href')) } })

        // 職業展示：一次只載入選中的那一支影片
        const vid = $('.ft-vid video', root), play = $('.ft-play', root), info = $('.ft-info', root)
        let cur = ''
        const go = () => { if (!vid.dataset.src) return; if (!vid.getAttribute('src')) vid.src = vid.dataset.src; play.hidden = true; vid.play().catch(() => { play.hidden = false }) }
        const pick = (k, user) => {
            if (!C[k] || k === cur) return; cur = k; const c = C[k]
            $$('.ft-pick', root).forEach((b) => b.setAttribute('aria-selected', b.dataset.k === k))
            $('.ft-stage', root).style.setProperty('--c', c.c)
            vid.pause(); vid.removeAttribute('src'); vid.poster = u(c.poster); vid.dataset.src = u(c.video); vid.load(); play.hidden = false
            info.innerHTML = `<p class="ft-ien">${esc(c.en)}<span>${esc(c.role)}</span></p><h3>${esc(c.t)}</h3><p class="ft-hook">${esc(c.hook)}</p><p>${esc(c.desc)}</p>
<dl><dt>專屬普攻</dt><dd>${esc(c.basic)}</dd><dt>專屬技能</dt><dd>${(c.skills || []).map((s) => `<span>${esc(s)}</span>`).join('')}</dd><dt>能量技</dt><dd class="ult">${esc(c.ult)}</dd></dl>`
            if (user || (stageSeen && !lite)) go()
        }
        play.onclick = go
        vid.onclick = () => { if (vid.paused) go(); else { vid.pause(); play.hidden = false } }
        $('.ft-picker', root).addEventListener('click', (e) => { const b = e.target.closest('.ft-pick'); if (b) { pick(b.dataset.k, true); history.replaceState(null, '', '#c-' + b.dataset.k) } })
        let stageSeen = false
        const hashK = decodeURIComponent(location.hash).replace(/^#c-/, '')
        pick(C[hashK] ? hashK : all[0])
        const hashEl = C[hashK] ? $('#classes') : location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)))
        if (hashEl) setTimeout(() => jump(hashEl, false), 60)

        // 進到畫面才載入並播放（靜音、可暫停）；省流量或減少動態時只顯示封面，點了才播
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((es) => {
                for (const e of es) {
                    const v = e.target
                    if (v === vid) { stageSeen = e.isIntersecting; if (e.isIntersecting && !lite) go(); else if (!e.isIntersecting) vid.pause(); continue }
                    if (e.isIntersecting && !lite) { if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(() => { }) } else v.pause()
                }
            }, { threshold: 0.35 })
            io.observe(vid); $$('video[data-auto]', root).forEach((v) => io.observe(v))
            const rv = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target) } }, { rootMargin: '0px 0px -8% 0px' })
            if (!reduced) $$('.reveal', root).forEach((el) => rv.observe(el)); else $$('.reveal', root).forEach((el) => el.classList.add('in'))
        } else $$('.reveal', root).forEach((el) => el.classList.add('in'))
        $$('video[data-auto]', root).forEach((v) => v.addEventListener('click', () => { if (!v.getAttribute('src')) v.src = v.dataset.src; if (v.paused) v.play().catch(() => { }); else v.pause() }))
        document.addEventListener('visibilitychange', () => { if (document.hidden) $$('video', root).forEach((v) => v.pause()) })
    }
})()
