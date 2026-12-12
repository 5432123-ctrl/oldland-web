// 本機預覽用的靜態伺服器（沒有相依套件）：node server.mjs → http://localhost:5280
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)))
const PORT = Number(process.env.PORT) || 5280
const GAME_DEV = (process.env.GAME_DEV || 'http://localhost:5273').replace(/\/$/, '') + '/'
const TYPES = {
    '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.svg': 'image/svg+xml',
    '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml'
}

createServer(async (req, res) => {
    try {
        let p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
        // 本機預覽：/__game/… 轉接本機的遊戲伺服器（只在本機用；正式環境官網與遊戲本來就同源）
        if (p.startsWith('/__game/')) {
            const r = await fetch(GAME_DEV + req.url.slice(8)).catch(() => null)
            if (!r) { res.writeHead(502).end('game server offline'); return }
            res.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'application/octet-stream', 'Cache-Control': 'no-cache' })
            res.end(Buffer.from(await r.arrayBuffer())); return
        }
        if (p.endsWith('/')) p += 'index.html'
        let file = normalize(join(ROOT, p))
        if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return }
        let s = await stat(file).catch(() => null)
        if (s && s.isDirectory()) { file = join(file, 'index.html'); s = await stat(file).catch(() => null) }
        if (!s) { res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(await readFile(join(ROOT, '404.html')).catch(() => 'Not found')); return }
        res.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' })
        res.end(await readFile(file))
    } catch (e) { res.writeHead(500).end(String(e)) }
}).listen(PORT, () => console.log(`OLDLAND 官網預覽：http://localhost:${PORT}`))
