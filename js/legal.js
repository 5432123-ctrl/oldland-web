// 隱私權政策、資料刪除說明的語言切換（繁體中文／English）。
// 沒有 JavaScript 時兩種語言都完整顯示；有的話只顯示一種：網址 #en 或瀏覽器語言不是中文時顯示英文。
(() => {
    'use strict'
    const box = document.querySelector('.legal'); if (!box) return
    const links = [...document.querySelectorAll('.lang-switch a')]
    const show = (l) => {
        box.dataset.show = l
        document.documentElement.lang = l === 'en' ? 'en' : 'zh-Hant'
        for (const a of links) a.setAttribute('aria-current', a.dataset.lang === l)
    }
    const pick = () => {
        const h = decodeURIComponent(location.hash.slice(1))
        if (h === 'en' || h.startsWith('en-')) return 'en'
        if (h === 'zh' || h.startsWith('zh-')) return 'zh'
        return /^zh/i.test(navigator.language || '') ? 'zh' : 'en'
    }
    for (const a of links) a.addEventListener('click', (e) => {
        e.preventDefault(); show(a.dataset.lang)
        history.replaceState(null, '', '#' + a.dataset.lang); scrollTo(0, 0)
    })
    addEventListener('hashchange', () => {
        show(pick())
        const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) el.scrollIntoView()
    })
    show(pick())
    // 只指定語言（#zh、#en）時停在頁首，不跳過標題
    if (/^#(zh|en)$/.test(location.hash)) addEventListener('load', () => setTimeout(() => scrollTo(0, 0)))
})()
