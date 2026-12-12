#!/usr/bin/env node
// 產生官網「預覽站」：把目前這個分支的頁面、程式與樣式複製到 <目標官網資料夾>/preview/，素材（assets/）共用目標根目錄的。
//   node tools/preview.mjs [目標官網資料夾]      預設：本資料夾（本機預覽 http://localhost:5280/preview/）
// 預覽站的網址含 /preview/：公告與改版專題改讀遊戲測試版（beta/），會顯示待公開的公告草稿（見 js/config.js）。
// 每一頁都加上 noindex 與「預覽版・尚未公開」橫條，不會被搜尋引擎收錄；正式站的頁面完全不動。
// 正式發布時：把預覽分支合併回 main，刪掉 preview/ 資料夾。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DST = path.resolve(process.argv[2] || SRC)
if (!fs.existsSync(path.join(DST, 'index.html')) || !fs.existsSync(path.join(DST, 'assets'))) { console.error('用法：node tools/preview.mjs <官網工作目錄（要有 index.html 與 assets/）>'); process.exit(1) }
const OUT = path.join(DST, 'preview')
fs.rmSync(OUT, { recursive: true, force: true })

const BAR = '<div style="position:fixed;left:0;right:0;bottom:0;z-index:999;padding:6px 12px calc(6px + env(safe-area-inset-bottom,0px));text-align:center;font:600 13px/1.4 system-ui,sans-serif;color:#1a1408;background:#ffd166;box-shadow:0 -2px 10px #0008">預覽版・尚未公開：這裡的二轉等內容仍在測試，正式開放時間以遊戲公告為準</div>'
const page = (rel) => {
    const depth = rel.split('/').length // index.html = 1、updates/adv2.html = 2
    let h = fs.readFileSync(path.join(SRC, rel), 'utf8')
    const up = '../'.repeat(depth - 1)
    // 素材與 manifest 指回目標根目錄（多一層）
    h = h.replace(new RegExp(`((?:href|src|srcset)=")${up.replace(/\./g, '\\.')}(assets/|manifest\\.webmanifest)`, 'g'), `$1${up}../$2`)
    h = h.replace(/<link rel="canonical"[^>]*>\n?/, '').replace(/<meta property="og:url"[^>]*>\n?/, '')
    h = h.replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">')
    h = h.replace(/<title>/, '<title>【預覽】')
    h = h.replace(/(<body[^>]*>)/, `$1\n${BAR}`)
    const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, h)
}
for (const f of ['index.html', 'news.html']) page(f)
for (const f of fs.readdirSync(path.join(SRC, 'updates')).filter((x) => x.endsWith('.html'))) page('updates/' + f)
for (const dir of ['js', 'css', 'data']) {
    fs.mkdirSync(path.join(OUT, dir), { recursive: true })
    for (const f of fs.readdirSync(path.join(SRC, dir))) {
        let s = fs.readFileSync(path.join(SRC, dir, f), 'utf8')
        if (f.endsWith('.css')) s = s.replace(/url\(\.\.\/assets\//g, 'url(../../assets/')
        if (f.endsWith('.js')) s = s.replace(/'assets\//g, "'../assets/")
        fs.writeFileSync(path.join(OUT, dir, f), s)
    }
}
const n = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? n(path.join(d, e.name)) : 1), 0)
console.log(`preview/：${n(OUT)} 個檔案 → ${OUT}`)
