#!/usr/bin/env python3
"""角色立繪 → 官網用圖（只讀取遊戲專案的素材包，不寫入）。

用法：python tools/build-portraits.py [遊戲專案路徑]
輸出：assets/chars/<職業>.webp（電腦）、<職業>-m.webp（手機）、<職業>-face.webp（選角頭像）
新增角色：在 CHARS 加一筆（來源檔名開頭、頭像中心 x,y 與邊長，座標以原圖為準），再到 js/data.js 補上 art 欄位。
需要 Pillow。
"""
import json
import sys
from pathlib import Path

from PIL import Image

WEB = Path(__file__).resolve().parent.parent
GAME = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else (WEB.parent / "OLDLAND-Survivors")
if not (GAME / "素材包").exists():  # 從 git worktree 執行時，往上找主專案旁邊的遊戲專案
    for p in WEB.parents:
        if (p / "OLDLAND-Survivors" / "素材包").exists():
            GAME = p / "OLDLAND-Survivors"
            break
SRC = GAME / "素材包" / "角色" / "立繪"
OUT = WEB / "assets" / "chars"
OUT.mkdir(parents=True, exist_ok=True)

#        id           來源檔名開頭              頭像 (cx, cy, 邊長)
CHARS = [
    ("knight", "銀甲藍披風騎士", (535, 165, 230)),
    ("mage", "紫髮魔女與水晶法杖", (560, 200, 230)),
    ("archer", "金髮玫瑰弓手", (545, 150, 230)),
    ("swordsman", "黑甲紅巾高馬尾劍士", (492, 190, 230)),
]
meta = {}
for cid, prefix, (cx, cy, side) in CHARS:
    src = next(SRC.glob(prefix + "*.png"))
    im = Image.open(src).convert("RGBA")
    h = side // 2
    im.crop((cx - h, cy - h, cx + h, cy + h)).resize((144, 144), Image.LANCZOS).save(OUT / f"{cid}-face.webp", "WEBP", quality=82, method=6)
    im = im.crop(im.getbbox())
    for suffix, H, q in (("", 1360, 82), ("-m", 820, 80)):
        o = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
        o.save(OUT / f"{cid}{suffix}.webp", "WEBP", quality=q, alpha_quality=90, method=6)
        if not suffix:
            meta[cid] = {"w": o.width, "h": o.height}
print(json.dumps(meta))
