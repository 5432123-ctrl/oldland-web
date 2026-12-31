// 遊戲分級標示（遊戲軟體分級管理辦法第 11～13 條）：級別、情節、警語只在這裡改，再執行
//   node tools/rating.mjs          寫入所有頁面
//   node tools/rating.mjs --check  只檢查各頁是否一致（不寫檔；有問題時結束代碼為 1）
// 標示直接寫在 HTML 裡，不靠 JavaScript 顯示：程式載入失敗時標示仍然看得到。
// 標識圖檔：assets/rating/tw-rating-15.png，裁自數位發展部數位產業署「分級標識下載」的原檔，不可改色、變形或加效果。
import { readFile, writeFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const RATING = {
    level: '輔15級',
    img: 'assets/rating/tw-rating-15.png',
    plots: '暴力、恐怖、牌類及益智娛樂', // 情節名稱：以最終官方分級評量結果為準
    warn: ['請注意使用時間，避免沉迷。遊戲虛擬情節請勿模仿。', '不得利用本遊戲從事賭博或其他違法行為。']
}

const ROOT = fileURLToPath(new URL('..', import.meta.url)), R = RATING
const img = (p) => `<img src="${p}${R.img}" width="72" height="72" alt="遊戲軟體分級：${R.level}">`
const BLOCK = {
    foot: (p) => `<div class="rating" id="rating" role="note" aria-label="遊戲分級資訊">
  ${img(p)}
  <div>
    <p>本遊戲依遊戲軟體分級管理辦法列為${R.level}。</p>
    <p>本遊戲涉及${R.plots}情節。</p>
${R.warn.map((t) => `    <p>${t}</p>`).join('\n')}
  </div>
</div>`,
    entry: (p) => `<div class="rating-s" role="note" aria-label="遊戲分級">${img(p)}<p><b>${R.level}</b>涉及${R.plots}情節<br>請注意使用時間，避免沉迷</p></div>`
}

const check = process.argv.includes('--check')
const pages = [...(await readdir(ROOT)).filter((f) => f.endsWith('.html') && f !== '404.html'), ...(await readdir(join(ROOT, 'updates'))).filter((f) => f.endsWith('.html')).map((f) => 'updates/' + f)]
let bad = 0
for (const f of pages) {
    const file = join(ROOT, f), src = await readFile(file, 'utf8'), pre = f.includes('/') ? '../' : '', nl = src.includes('\r\n') ? '\r\n' : '\n'
    const n = { foot: 0, entry: 0 }
    const out = src.replace(/<!-- rating:(foot|entry) -->[\s\S]*?<!-- \/rating -->/g, (_, k) => { n[k]++; return `<!-- rating:${k} -->${nl}${BLOCK[k](pre).replace(/\n/g, nl)}${nl}<!-- /rating -->` })
    const why = n.foot !== 1 ? `頁尾標示有 ${n.foot} 個（應為 1 個）` : f === 'index.html' && n.entry < 1 ? '首頁入口旁沒有標示' : out !== src ? (check ? '內容和設定不一致' : '') : ''
    if (why) bad++
    else if (out !== src) await writeFile(file, out)
    console.log((why ? '✗ ' : '✓ ') + f + (why ? '：' + why : `（頁尾 ${n.foot}、入口 ${n.entry}）`))
}
process.exit(bad ? 1 : 0)
