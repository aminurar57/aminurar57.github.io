# © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE.
"""Step 4: turn similarities into the small file the website loads: closest titles, reasons, ratings and a map.
Output: ../data.js
"""
import collections, json, re
from pathlib import Path
import numpy as np
from sklearn.manifold import TSNE

HERE = Path(__file__).parent
T = json.load(open(HERE / "titles.json"))
Z = np.load(HERE / "sims.npz")
S, NEAR, STORY = Z["final"].copy(), Z["near"], Z["story"]
n = len(T)
np.fill_diagonal(S, -9)
kind = np.array([t["kind"] == "series" for t in T])

# ---------- ratings: critics' average first, then IMDb's, always on a 10-point scale ----------
SOURCES = ["critics, Rotten Tomatoes average", "viewers, IMDb average"]


def ten(s):
    m = re.fullmatch(r"\s*(\d+(?:[.,]\d+)?)\s*/\s*(10|5|100)\s*", s)
    if not m: return None
    v = float(m[1].replace(",", ".")) * 10 / float(m[2])
    return round(v, 1) if 0 < v <= 10 else None


def rating(t):
    for src, test in enumerate((lambda b, m: b == "Rotten Tomatoes" and "average" in m, lambda b, m: b == "IMDb")):
        for by, s, m in t.get("scores", []):
            if test(by, m) and (v := ten(s)): return v, src
    return None, None


R = [rating(t) for t in T]
rank = np.zeros(n)
for k in (False, True):
    ix = np.where(kind == k)[0]
    order = ix[np.argsort([T[i]["pop"] for i in ix], kind="stable")]
    rank[order] = np.linspace(0, 100, len(ix))

GROUPS = [("Animation", r"animat|anime|cartoon"), ("Horror", r"horror|slasher|vampire|zombie"), ("Sci-fi", r"science|sci-fi|space|cyberpunk|dystopia|time travel"),
          ("Fantasy", r"fantasy|fairy|sword"), ("Crime and thriller", r"crime|thriller|gangster|mystery|detective|police|noir|spy|heist"),
          ("Action", r"action|superhero|adventure|war |war$|western|martial|disaster|epic"), ("Comedy", r"comedy|sitcom|parody|satir"), ("Romance", r"roman[ct]"), ("Drama", r"drama|biograph|histor|sport|soap|telenovela|music"), ("Other", r"")]


def group(t):
    s = " | ".join(l.lower() for _, l in t.get("genre", []))
    return next(i for i, (_, p) in enumerate(GROUPS) if re.search(p, s))


# ---------- why two titles match ----------
clean = lambda l: re.sub(r"\s*\((?:film|franchise|film series)\)", "", l)
names = lambda t, k: {q: l for q, l in t.get(k, [])}
short = lambda l: re.sub(r"\s+(film|television series|television program|TV series|series)$", "", l, flags=re.I).lower()


def why(i, j):
    a, b, out = T[i], T[j], []
    both = lambda k: [l for q, l in names(a, k).items() if q in names(b, k)]
    f = both("franchise") or both("universe")
    if f: out.append(f"Part of {clean(f[0])}")
    for k, w in (("director", "Director"), ("creator", "Creator"), ("writer", "Writer")):
        v = both(k)
        if v and not any(v[0] in o for o in out): out.append(f"{w} {v[0]}")
    c = sorted(both("cast"), key=lambda l: -FAME[l])      # name the best known shared actors
    if c: out.append("Both star " + " and ".join(c[:2]))
    s = [x for x in both("subject")]
    if s: out.append("Both about " + " and ".join(s[:2]))
    if len(out) < 2:
        g = sorted(both("genre"), key=lambda l: DF[l])
        g = [x for x in g if x not in HIDE and "lgbt" not in x.lower()][:2]
        if STORY[i, j] > .12: out.append("Similar story")
        if g: out.append("Both " + " and ".join(dict.fromkeys(short(x) for x in g)))
    if not out: out.append("Similar story" if STORY[i, j] > .05 else "Similar setting and era")
    return ". ".join(out[:2])


HIDE = {"film based on literature", "film based on a novel", "film adaptation", "feature film"}   # true of too many titles to explain a match
FAME = collections.Counter(l for t in T for _, l in t.get("cast", []))
DF = collections.Counter(l for t in T for _, l in t.get("genre", []))
reasons = {}
N = [[[v for j in lst for v in (int(j), int(round(100 * min(1, S[i, j]))), reasons.setdefault(why(i, j), len(reasons)))] for lst in NEAR[i]] for i in range(n)]

# ---------- the map: similar titles end up near each other, then overlapping bubbles are pushed apart ----------
D = np.clip(1 - S, 0, None) ** 2
np.fill_diagonal(D, 0)
D = ((D + D.T) / 2).astype(np.float32)
P = TSNE(metric="precomputed", init="random", perplexity=25, random_state=3, max_iter=1000).fit_transform(D).astype(np.float32)
P = (P - P.mean(0)) / P.std() * 1000
size = np.array([((max(4, min(9, r)) - 4) / 5) ** 1.5 if r else .35 * p / 100 for (r, _), p in zip(R, rank)], np.float32)
rad = 9 + 26 * size
for it in range(260):
    d = P[:, None] - P[None]
    q = np.sqrt((d ** 2).sum(2)) + 1e-3
    over = np.maximum(0, rad[:, None] + rad[None] + 3 - q); np.fill_diagonal(over, 0)
    P += (d / q[..., None] * over[..., None]).sum(1) * .28
    if it % 40 == 0: print("overlap", it, round(float(over.max()), 1), flush=True)

rows = []
for i, t in enumerate(T):
    r, src = R[i]
    rows.append([t["title"], t["year"], int(kind[i]), group(t), r, src, int(rank[i]), int(P[i, 0]), int(P[i, 1]), t.get("about", ""),
                 t.get("wiki", "").rsplit("/wiki/", 1)[-1], list(dict.fromkeys(short(l) for _, l in t.get("genre", []) if l not in HIDE and "lgbt" not in l.lower()))[:3], t["id"]])
# data.js holds what every visit needs. The matches go into near/, 230 titles to a file, and load when someone opens a title
PART = 230
reasons = list(reasons)
(HERE.parent / "near").mkdir(exist_ok=True)
for old in (HERE.parent / "near").glob("*.js"): old.unlink()
for k in range(0, n, PART):
    words, rows_ = {}, []
    for pair in N[k:k + PART]: rows_.append([[v if m % 3 < 2 else words.setdefault(reasons[v], len(words)) for m, v in enumerate(lst)] for lst in pair])
    (HERE.parent / "near" / f"{k // PART}.js").write_text(f"FXN({k // PART}," + json.dumps([rows_, list(words)], ensure_ascii=False, separators=(",", ":")) + ");\n")
data = {"groups": [g for g, _ in GROUPS], "sources": SOURCES, "part": PART, "t": rows, "results": json.load(open(HERE / "results.json"))}
(HERE.parent / "data.js").write_text("window.FX=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("titles", n, "| rated films", sum(r is not None and not k for (r, _), k in zip(R, kind)), "of", int((~kind).sum()),
      "| rated series", sum(r is not None and bool(k) for (r, _), k in zip(R, kind)), "of", int(kind.sum()), "| reasons", len(reasons))
print(collections.Counter(GROUPS[r[3]][0] for r in rows))
print("data.js", (HERE.parent / "data.js").stat().st_size // 1024, "KB")
