// 發布前檢查：條款頁沒有「待確認」欄位與草案字樣、生效日期等於開服日、每頁頁尾都有四份文件的連結與法定代理人說明、頁內連結都存在。
//   node tools/legal-check.mjs   有問題時結束代碼為 1（待確認欄位沒補完就不能發布）
import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const ROOT = fileURLToPath(new URL('..', import.meta.url)), DOCS = ['terms.html', 'rules.html', 'privacy.html', 'data-deletion.html']
const html = async (d) => (await readdir(join(ROOT, d))).filter((f) => f.endsWith('.html') && f !== '404.html').map((f) => (d ? d + '/' : '') + f)
const src = {}; for (const f of [...await html(''), ...await html('updates')]) src[f] = await readFile(join(ROOT, f), 'utf8')
const bad = []
// 生效日期跟著正式開服日（js/config.js 的 LAUNCH.at）；開服日期調整時兩份文件要一起改
const day = (await readFile(join(ROOT, 'js/config.js'), 'utf8')).match(/\bat: '(\d{4})-(\d\d)-(\d\d)T/).slice(1).join('/')
for (const f of ['terms.html', 'rules.html']) {
    const e = (src[f].match(/id="effective">([^<]*)</) || [])[1]
    if (e !== day) bad.push(`${f}：生效日期 ${e} 和開服日 ${day} 不同`)
    if (src[f].includes('（草案）')) bad.push(`${f}：還標示為草案（創辦人核准後才拿掉）`)
}
// 三份文件的版本＝伺服器設定 game_config 'terms'.v（工程線 supabase/launch/cfg-t.sql）。首發版本用生效日期；之後各自改版時改這裡和伺服器設定
for (const f of ['terms.html', 'rules.html', 'privacy.html']) {
    const v = (src[f].match(/id="version">([^<]*)</) || [])[1]
    if (v !== day.replaceAll('/', '-')) bad.push(`${f}：版本 ${v} 和伺服器要記錄的版本 ${day.replaceAll('/', '-')} 不同（工程線 cfg-t.sql 也要一致）`)
}
for (const [f, s] of Object.entries(src)) {
    const foot = s.slice(s.indexOf('<footer')), pre = f.includes('/') ? '../' : ''
    for (const d of DOCS) if (!foot.includes(`href="${pre}${d}"`)) bad.push(`${f}：頁尾沒有 ${d} 的連結`)
    if (!foot.includes('須經法定代理人閱讀、瞭解並同意')) bad.push(`${f}：頁尾沒有法定代理人說明`)
    for (const [, t] of s.matchAll(/〔待確認：([^〕]*)〕/g)) bad.push(`${f}：待確認「${t}」`)
    for (const [, p, h] of s.matchAll(/href="(?:\.\.\/)?((?:terms|rules|privacy|data-deletion)\.html)?#([\w-]+)"/g)) {
        const to = p || f; if (!src[to].includes(`id="${h}"`)) bad.push(`${f}：連結 ${to}#${h} 不存在`)
    }
}
console.log(bad.length ? bad.map((b) => '✗ ' + b).join('\n') : `✓ ${Object.keys(src).length} 頁都通過`)
process.exit(bad.length ? 1 : 0)
