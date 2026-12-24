# © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE.
"""Step 5: the little cluster of bubbles on the portfolio's front page. Output: ../../assets/preview.js"""
import json, math, random, re
from pathlib import Path
HERE = Path(__file__).parent
D = json.loads((HERE.parent / "data.js").read_text()[len("window.FX="):-2])
T = D["t"]
SITE = (HERE.parent.parent / "content.js").read_text()
PICK = json.loads("[" + re.search(r"favourites:\s*\[(.*?)\]", SITE, re.S)[1].strip().rstrip(",") + "]")   # the same list the explorer marks with a gold star
norm = lambda s: re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()
b = []
for name in PICK:
    y = re.search(r"\((\d{4})\)$", name); c = [t for t in T if norm(t[0]) == norm(re.sub(r"\s*\(\d{4}\)$", "", name)) and (not y or t[1] == int(y[1]))]
    if not c: print("missing", name); continue
    t = max(c, key=lambda t: t[6]); r = 35 + 27 * ((max(4, min(9.5, t[4])) - 4) / 5.5) ** 1.5 if t[4] else 37
    b.append([t[0], t[12], t[3], t[4], r])
random.seed(4); b.sort(key=lambda x: -x[4])
pos = [[260 + random.uniform(-90, 90), 200 + random.uniform(-70, 70)] for _ in b]
for it in range(900):
    for i, p in enumerate(pos):
        p[0] += (260 - p[0]) * .006; p[1] += (200 - p[1]) * .012
        for j in range(i):
            q = pos[j]; dx, dy = q[0] - p[0], q[1] - p[1]; d = math.hypot(dx, dy) or 1; o = b[i][4] + b[j][4] + 6 - d
            if o > 0: p[0] -= dx / d * o / 2; p[1] -= dy / d * o / 2; q[0] += dx / d * o / 2; q[1] += dy / d * o / 2
x0 = min(p[0] - k[4] for p, k in zip(pos, b)); y0 = min(p[1] - k[4] for p, k in zip(pos, b)); x1 = max(p[0] + k[4] for p, k in zip(pos, b)); y1 = max(p[1] + k[4] for p, k in zip(pos, b))
out = {"w": round(x1 - x0 + 24), "h": round(y1 - y0 + 24), "films": sum(not t[2] for t in T), "series": sum(t[2] for t in T), "b": [[k[0], k[1], k[2], k[3], round(p[0] - x0 + 12), round(p[1] - y0 + 12), round(k[4])] for p, k in zip(pos, b)]}
(HERE.parent.parent / "assets" / "preview.js").write_text("window.PREVIEW=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
print(out["w"], out["h"], len(b))
