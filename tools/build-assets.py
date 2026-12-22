#!/usr/bin/env python3
"""OLDLAND 官網素材建置工具。

從遊戲專案（唯讀）取出美術素材，裁切、壓縮後輸出到本專案的 assets/。
只讀取遊戲專案，不會寫入、修改遊戲專案的任何檔案。

用法：
    python tools/build-assets.py [遊戲專案路徑]
預設遊戲專案路徑：../OLDLAND-Survivors

需要 Pillow（pip install pillow）。
"""
import json
import shutil
import sys
from pathlib import Path

from PIL import Image

WEB = Path(__file__).resolve().parent.parent
GAME = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else (WEB.parent / "OLDLAND-Survivors")
OUT = WEB / "assets"
DEV = GAME / "AI自我開發"

if not (GAME / "src" / "game.js").exists():
    sys.exit(f"找不到遊戲專案：{GAME}")


def out(rel):
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    return p


def save_photo(im, rel, q=80):
    im.convert("RGB").save(out(rel), "WEBP", quality=q, method=6)


def save_pixel(im, rel):
    im.save(out(rel), "WEBP", lossless=True, method=6)


# ───────────────────────── 主視覺 ─────────────────────────
key = Image.open(GAME / "assets/ui/login-bg.jpg").convert("RGB")  # 1920x1080
save_photo(key, "hero/keyart-1920.webp", 82)
save_photo(key.resize((1280, 720), Image.LANCZOS), "hero/keyart-1280.webp", 80)
# 手機：只留左側（標誌＋四位角色），不含右側的介面框
save_photo(key.crop((40, 0, 1270, 1080)).resize((984, 864), Image.LANCZOS), "hero/keyart-mobile.webp", 80)
# 社群分享圖 1200x630
key.crop((0, 0, 1920, 1008)).resize((1200, 630), Image.LANCZOS).save(out("hero/og.jpg"), "JPEG", quality=84, optimize=True)
# 圖示：主視覺上的金獅盾徽
crest = key.crop((1519, 139, 1631, 251))
for s in (512, 192, 64):
    crest.resize((s, s), Image.LANCZOS).save(out(f"icons/icon-{s}.png"), "PNG", optimize=True)
shutil.copyfile(GAME / "assets/v2/ui/login-bg-720.10ddc901.mp4", out("hero/keyart-720.mp4"))

# ───────────────────────── 角色動畫條 ─────────────────────────
# 遊戲圖集：列 = 動作 * 8 + 方向（0 = 正面），每幀由左到右。
# 輸出：把選定的動作接成一條水平動畫條，裁掉四周空白。
sprite_meta = {}


def strip(name, src, cell, parts, cw=None, ch=None):
    """parts: [(來源圖 or None, 列, 幀數)]；cw/ch：圖格不是正方形時的寬高。"""
    cw, ch = cw or cell, ch or cell
    frames = []
    for psrc, row, n in parts:
        im = Image.open(GAME / (psrc or src)).convert("RGBA")
        for i in range(n):
            frames.append(im.crop((i * cw, row * ch, i * cw + cw, row * ch + ch)))
    boxes = [f.getbbox() for f in frames if f.getbbox()]
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    w, h = x1 - x0, y1 - y0
    sheet = Image.new("RGBA", (w * len(frames), h))
    for i, f in enumerate(frames):
        sheet.alpha_composite(f.crop((x0, y0, x1, y1)), (i * w, 0))
    save_pixel(sheet, f"sprites/{name}.webp")
    sprite_meta[name] = {"w": w, "h": h, "n": len(frames)}


S = "assets/sprites/"
IDLE, ATK = 0, 16
# 四大職業＋死亡騎士：待機 → 攻擊
strip("knight", S + "knight.png", 192, [(None, IDLE, 8), (None, ATK, 9)])
strip("mage", S + "mage.png", 136, [(None, IDLE, 8), (None, ATK, 9)])
strip("archer", S + "archer.png", 144, [(None, IDLE, 8), (None, ATK, 8)])
strip("swordsman", S + "swordsman.png", 128, [(None, IDLE, 8), (None, ATK, 9)])
strip("deathknight", S + "deathknight.png", 128, [(None, IDLE, 8), (None, ATK, 9)])
# 哥布林之夜
for n, f in [("slime", "slime"), ("rabbit", "scar-rabbit"), ("goblin", "goblin"), ("goblin-archer", "goblin-archer"), ("goblin-warrior", "goblin-warrior")]:
    strip(n, S + f + ".png", 96, [(None, IDLE, 4), (None, ATK, 6)])
strip("goblin-king", S + "goblin-king.png", 192, [(None, IDLE, 4), (None, ATK, 6)])
# 亡骨墓穴
for n, f, c in [("skeleton", "crypt-skeleton", 124), ("ghoul", "crypt-ghoul", 126), ("necromancer", "crypt-necromancer", 132), ("guardian", "crypt-guardian", 132)]:
    strip(n, S + f + ".png", c, [(None, IDLE, 8), (None, ATK, 8)])
# 巫妖王：依動作拆成多張，列 = 方向
strip("lich", S + "crypt-lich-idle.png", 228, [(None, 0, 8), (S + "crypt-lich-attack.png", 0, 8)])
# 失落的王城（v1.16.0）
for n, f, c in [("k-footman", "castle-footman", 100), ("k-crossbow", "castle-crossbow", 132), ("k-lancer", "castle-lancer", 132), ("k-shield", "castle-shield", 132), ("k-banner", "castle-banner", 136), ("k-exec", "castle-executioner", 174)]:
    strip(n, S + f + ".png", c, [(None, IDLE, 8), (None, ATK, 8)])
strip("fking", S + "castle-king-idle.png", 254, [(None, 0, 8), (S + "castle-king-attack.png", 0, 8)])
# 凜冬熔爐（v1.21.0）
for n, f, c in [("f-wolf", "forge-fwolf", 132), ("f-bomb", "forge-fbomb", 132), ("f-sham", "forge-fsham", 132), ("f-troll", "forge-ftroll", 162), ("f-hunt", "forge-fhunt", 168)]:
    strip(n, S + f + ".png", c, [(None, IDLE, 8), (None, ATK, 8)])
strip("fgiant", S + "forge-fgiant-idle.png", 228, [(None, 0, 8), (S + "forge-fgiant-attack.png", 0, 8)])
# NPC
for n in ("barok", "glen", "lina", "rayne"):
    strip("npc-" + n, f"assets/npc/{n}.png", 64, [(None, 0, 1)])
strip("npc-banlo", "assets/npc/banlo.png", 0, [(None, 0, 8)], cw=84, ch=97)
strip("npc-tiger", "assets/npc/tiger.png", 0, [(None, 0, 8)], cw=72, ch=79)
strip("npc-wen", "assets/npc/wen.png", 96, [(None, 0, 8)])

# ───────────────────────── 圖示、場景物件 ─────────────────────────
save_pixel(Image.open(GAME / "assets/items/loot.png").convert("RGBA"), "items/loot.webp")
save_pixel(Image.open(GAME / "assets/items/souls.png").convert("RGBA"), "items/souls.webp")
for n in ("coin", "chest", "potion", "stone", "scroll"):
    save_pixel(Image.open(GAME / f"assets/items/{n}.png").convert("RGBA"), f"items/{n}.webp")

P = "assets/props/"
for n, f in [
    ("fountain", "oldland-central-fountain-236x236-nofade.png"), ("windmill", "oldland-central-windmill-274x274.png"),
    ("hall", "oldland-central-hall-274x274.png"), ("shrine", "oldland-soul-shrine-216x216.png"),
    ("mirror", "oldland-central-mirror-144x176.png"), ("board", "oldland-central-board-154x154.png"),
    ("stall", "oldland-central-stall-156x156.png"), ("arch", "oldland-central-arch-235x235.png"),
    ("oak", "oldland-central-blossomoak-224x224.png"), ("house", "oldland-central-house-210x210.png"),
    ("angel", "crypt-angel-176x240.png"), ("brazier", "crypt-brazier-128x176.png"), ("tombstone", "crypt-tombstone-128x160.png"),
]:
    im = Image.open(GAME / P / f).convert("RGBA")
    save_pixel(im.crop(im.getbbox()), f"props/{n}.webp")

# 地面材質（無縫），縮小後當作區塊背景
for n, f in [("grass", "grass-1.png"), ("crypt", "crypt-2.png"), ("castle", "castle-2.png"), ("forge", "forge-snow.png")]:
    im = Image.open(GAME / "assets/ground" / f).convert("RGB").resize((627, 627), Image.LANCZOS)
    save_photo(im, f"ground/{n}.webp", 72)

# ───────────────────────── 遊戲畫面 ─────────────────────────
# (輸出檔名, 來源, 裁切框 or None)：裁掉測試用的血條與聊天輸入列
SHOTS = [
    ("village", "村莊日夜循環驗收截圖/5b-白天-全村-雲影調淡後.jpg", (0, 0, 800, 470)),
    ("market", "擺攤Beta截圖/v3/08-實機-南草地市集-白天.jpg", (0, 0, 800, 560)),
    ("night", "村莊日夜循環驗收截圖/9-夜晚-廣場-路燈減量後.jpg", (0, 0, 800, 530)),
    ("north", "擺攤Beta截圖/v3/10-實機-北側-勇者榜千里魔鏡與房屋.jpg", (0, 0, 800, 560)),
    ("boss-goblin", "BOSS戰鬥強化驗收截圖/04-霸王-王者橫掃-出手.jpg", (0, 0, 800, 540)),
    ("boss-lich", "BOSS戰鬥強化驗收截圖/09-巫妖王-死亡漩渦-牽引中.jpg", (0, 0, 800, 540)),
    ("mage", "技能隨機成長/截圖/06-戰鬥中-四招皆滿級不再出卡.jpg", (0, 8, 800, 548)),
    ("quest", "v1.4.6驗收截圖/05-after-討伐委託.jpg", None),
]
for name, src, box in SHOTS:
    im = Image.open(DEV / src).convert("RGB")
    if box:
        im = im.crop(box)
    save_photo(im, f"shots/{name}.webp", 84)
    print("shot", name, im.size)

# ───────────────────────── 動畫條的 CSS ─────────────────────────
css = ["/* 由 tools/build-assets.py 產生，請勿手動修改 */"]
for k, m in sprite_meta.items():
    css.append(f".spr-{k}{{--w:{m['w']};--h:{m['h']};--n:{m['n']};background-image:url(../assets/sprites/{k}.webp)}}")
(WEB / "css" / "sprites.css").parent.mkdir(exist_ok=True)
(WEB / "css" / "sprites.css").write_text("\n".join(css) + "\n", encoding="utf-8")
(OUT / "sprites" / "sprites.json").write_text(json.dumps(sprite_meta, indent=1), encoding="utf-8")

total = sum(f.stat().st_size for f in OUT.rglob("*") if f.is_file())
print(f"完成：{len(list(OUT.rglob('*.*')))} 個檔案，共 {total / 1024:.0f} KB")
