#!/usr/bin/env node
// 把遊戲專案的公告（src/news.js，只取已公開的 OL_NEWS；草稿 OL_NEWS_DRAFT 不取）同步成本站的 data/news.js，
// 並把已公開公告用到的改版專題（updates/<id>/feature.json）同步成 data/features.js（遊戲站讀不到時的備援；媒體仍放在遊戲站）。
// 只讀取遊戲專案，不會寫入、修改遊戲專案的任何檔案。
//
// 用法：node tools/sync-news.mjs [遊戲專案路徑]
// 預設遊戲專案路徑：../OLDLAND-Survivors
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const GAME = resolve(process.argv[2] || join(WEB, '..', 'OLDLAND-Survivors'))

const src = readFileSync(join(GAME, 'src', 'news.js'), 'utf8')
// 在隔離的環境裡執行，取出 window.OL_NEWS；「待公開」的公告在原始檔裡是註解，不會被取出
const box = { window: {} }
vm.runInNewContext(src, box, { timeout: 2000 })
const news = box.window.OL_NEWS
if (!Array.isArray(news) || !news.length) throw new Error('讀不到 OL_NEWS')

const TIERS = ['major', 'update', 'fix']
const clean = news.map((n) => Object.assign({ v: String(n.v), date: String(n.date), title: String(n.title), items: (n.items || []).map(String) },
    TIERS.includes(n.tier) ? { tier: n.tier } : {}, n.label ? { label: String(n.label) } : {}, n.feature ? { feature: String(n.feature) } : {}, n.popup ? { popup: true } : {}, n.popupDays ? { popupDays: +n.popupDays } : {}))
const out = '// 由 tools/sync-news.mjs 從遊戲公告同步產生，請勿手動修改。\n' +
    '// 格式與遊戲的 src/news.js 相同：{ v, date, title, items }，最新的在最前面。\n' +
    'window.OL_NEWS = ' + JSON.stringify(clean, null, 1) + '\n'
mkdirSync(join(WEB, 'data'), { recursive: true })
writeFileSync(join(WEB, 'data', 'news.js'), out, 'utf8')
console.log(`已同步 ${clean.length} 則公告，最新：v${clean[0].v}（${clean[0].date}）`)

// 改版專題快照：只收已公開公告用到的
const feats = {}
for (const id of new Set(clean.map((n) => n.feature).filter(Boolean))) {
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error('專題 id 不合法：' + id)
    feats[id] = JSON.parse(readFileSync(join(GAME, 'updates', id, 'feature.json'), 'utf8'))
}
writeFileSync(join(WEB, 'data', 'features.js'), '// 由 tools/sync-news.mjs 同步：已公開公告用到的改版專題（updates/<id>/feature.json）快照，遊戲站讀不到時使用。請勿手動修改。\n' +
    'window.OL_FEATURES = ' + JSON.stringify(feats) + '\n', 'utf8')
console.log(`改版專題快照：${Object.keys(feats).join('、') || '（無）'}`)
