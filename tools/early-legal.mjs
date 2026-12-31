// 條款先行發布（創辦人 2026-12-30 同意可以不等開服）：把翻新版的四份文件放進「目前正式站」的檔案，其他頁面只加頁尾連結。
//   node tools/early-legal.mjs <main 的工作資料夾> [--preview]
// 不動首頁設計、js/config.js（LAUNCH.OPENED）與任何遊戲入口；不會自己提交或推送。legal-check 沒過就停止；--preview 只供本機看版面。
import { readFile, writeFile, readdir, copyFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'

const ROOT = fileURLToPath(new URL('..', import.meta.url)), to = process.argv[2] && resolve(process.argv[2]), preview = process.argv.includes('--preview')
if (!to || to === resolve(ROOT)) { console.error('用法：node tools/early-legal.mjs <main 的工作資料夾> [--preview]'); process.exit(1) }
const chk = spawnSync(process.execPath, [join(ROOT, 'tools/legal-check.mjs')], { encoding: 'utf8' })
if (chk.status !== 0) { console.log(chk.stdout); if (!preview) { console.error('發布前檢查沒過：停止，沒有改任何檔案'); process.exit(1) } console.log('（--preview：只供本機看版面，不能發布）') }
const cfg = await readFile(join(to, 'js/config.js'), 'utf8')
if (/OPENED:\s*true/.test(cfg)) { console.error('目標已經是開服狀態：不需要先行發布'); process.exit(1) }
const old = await readFile(join(to, 'index.html'), 'utf8'), ver = Object.fromEntries([...old.matchAll(/js\/([\w-]+\.js)\?v=(\d+)/g)].map((m) => [m[1], m[2]]))
const DOCS = ['terms.html', 'rules.html', 'privacy.html', 'data-deletion.html']
for (const f of DOCS) { // 樣式另存一份 css/legal.css，不影響正式站其他頁面；js 用正式站現有的版本
    let s = await readFile(join(ROOT, f), 'utf8')
    s = s.replace(/css\/main\.css\?v=\d+/, 'css/legal.css?v=1').replace(/js\/([\w-]+\.js)\?v=(\d+)/g, (m, n, v) => `js/${n}?v=${ver[n] || v}`)
    // 還沒上市、官方分級還沒登錄：頁尾先不掛分級標識，改寫評定中的說明（正式開服時會換成翻新版的頁面）
    const n0 = s.length; s = s.replace(/<!-- rating:foot -->[\s\S]*?<!-- \/rating -->/, '<p class="fine">本遊戲尚未上市，分級級別評定中。</p>'); if (s.length === n0) { console.error('找不到分級區塊：' + f); process.exit(1) }
    await writeFile(join(to, f), s)
}
await copyFile(join(ROOT, 'css/main.css'), join(to, 'css/legal.css'))
let n = 0
for (const d of ['', 'updates']) for (const f of (await readdir(join(to, d))).filter((x) => x.endsWith('.html') && !(d === '' && DOCS.includes(x)))) {
    const p = join(to, d, f), s = await readFile(p, 'utf8'), i = s.indexOf('<footer'), pre = d ? '../' : ''; if (i < 0 || s.slice(i).includes(`${pre}terms.html`)) continue
    const t = s.slice(i).replace(new RegExp(`<a href="${pre.replaceAll('.', '\\.')}privacy\\.html">`), (m) => `<a href="${pre}terms.html">服務條款</a>\n      <a href="${pre}rules.html">玩家管理規章</a>\n      ${m}`)
    if (t === s.slice(i)) { console.log('✗ 頁尾找不到隱私權政策連結：' + p); process.exitCode = 1; continue }
    await writeFile(p, s.slice(0, i) + t); n++
}
console.log(`四份文件已放入；另外 ${n} 頁頁尾加上連結。接著在該資料夾檢查畫面，取得授權後才提交、推送。`)
