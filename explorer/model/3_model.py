# © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE.
"""Step 3: measure how alike every pair of titles is, and check that the answer is any good.

Idea in one paragraph: each title becomes five bags of clues (story, people, genre, themes, setting). TF-IDF makes rare
clues count more than common ones, cosine similarity compares two bags, and the five similarities are blended.
The blend weights are tuned on one half of the films and scored on the other half, which the tuning never sees.

Checked against people, not against itself: MovieLens ratings (610 users) tell us which films the same person liked.
None of the MovieLens data is an input to the model or is published on the site.
Outputs: sims.npz (git-ignored), results.json
"""
import csv, itertools, json, re, sys
from pathlib import Path
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

HERE = Path(__file__).parent
ML = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "movielens"   # folder with ml_links.csv and ml_ratings.csv
K = 12
T = json.load(open(HERE / "titles.json"))
X = json.load(open(HERE / "text.json"))
n = len(T)

# ---------- features ----------
STOP = set("film films movie movies series television show shows season seasons episode episodes directed director written writer produced producer starring stars released release box office gross budget million critics critical reviews reception award awards nominated premiere premiered network aired million worldwide american british indian french german italian japanese korean spanish language based plot".split())


def words(t):
    """Lower-case words only: capitalised words are mostly character, actor and place names, which would match by accident."""
    x = X.get(t["id"], {})
    s = " ".join((x.get("lead", "").split("\n", 1)[0], x.get("plot", ""), x.get("plot", "")))
    return [w for w in re.findall(r"(?<![\w'])[a-z][a-z]{2,}(?![\w'])", s) if w not in STOP]


def facts(*fields):
    def f(t):
        return [f"{k}:{q}" for k in fields for q, _ in t.get(k, [])[:15]]
    return f


def themes(t):  # themes plus the words inside genre names, so "science fiction film" and "hard science fiction" still meet
    return [q for q, _ in t.get("subject", [])] + [w for _, l in t.get("subject", []) for w in l.lower().split()]


def genres(t):
    drop = {"film", "series", "television", "program", "based", "on", "a", "an", "the", "of", "and", "tv"}
    return [q for q, _ in t.get("genre", [])] + [w for _, l in t.get("genre", []) for w in re.findall(r"[a-z]+", l.lower()) if w not in drop]


def setting(t):
    return facts("country", "language", "place")(t) + [f"y{(t['year'] + d) // 10}" for d in (-3, 0, 3)]


def block(fn, **kw):
    m = TfidfVectorizer(analyzer=fn, sublinear_tf=True, dtype=np.float32, **kw).fit_transform(T)
    return np.asarray((m @ m.T).todense(), dtype=np.float32)


B = {
    "story": block(words, min_df=3, max_df=.25),
    "people": block(facts("director", "creator", "writer", "cast", "composer", "company", "network")),
    "genre": block(genres),
    "themes": block(themes),
    "setting": block(setting),
}
SAGA = block(facts("franchise", "universe", "based"))   # used in the final list, left out of the test below

# ---------- what people liked together ----------
imdb = {t["imdb"]: i for i, t in enumerate(T) if "imdb" in t and t["kind"] == "film"}
ml = {r["movieId"]: imdb.get("tt" + r["imdbId"].zfill(7)) for r in csv.DictReader(open(ML / "ml_links.csv"))}
users = {}
for r in csv.DictReader(open(ML / "ml_ratings.csv")):
    i = ml.get(r["movieId"])
    if i is not None and float(r["rating"]) >= 4:
        users.setdefault(r["userId"], set()).add(i)
L = np.zeros((len(users), n), np.float32)
for u, s in enumerate(users.values()):
    L[u, list(s)] = 1
likes = L.sum(0)
pool = np.where(likes >= 8)[0]                       # films enough people liked for a fair test
co = L[:, pool].T @ L[:, pool]                       # how many people liked both
P = likes[pool] / len(users)
# Chance has to allow for heavy raters, who like lots of everything: expected overlap is weighted by how much each person likes.
deg = L[:, pool].sum(1)
chance = np.outer(likes[pool], likes[pool]) * (deg ** 2).sum() / deg.sum() ** 2
lift = co / chance
np.fill_diagonal(lift, 0)
rng = np.random.default_rng(7)
perm = rng.permutation(len(pool))
dev, test = perm[: len(pool) // 2], perm[len(pool) // 2:]
truth = np.argsort(-(co / (np.sqrt(likes[pool][:, None] * likes[pool][None]) + 10) - np.eye(len(pool)) * 9), 1)[:, :50]
truth = [set(r) for r in truth]


GROUPS = [{q for k in ("director", "franchise") for q, _ in t.get(k, [])} for t in T]


def pick(sims, me, ids, k=K, cap=4):
    """The k closest titles, with at most `cap` sharing a director or a franchise with the starting title."""
    got, same = [], 0
    for j in np.argsort(-sims)[:400]:
        if ids[j] == me: continue
        if GROUPS[me] & GROUPS[ids[j]]:
            if same == cap: continue
            same += 1
        got.append(j)
        if len(got) == k: break
    return got


def score(S, seeds, capped=False):
    S = S.copy(); np.fill_diagonal(S, -9)
    top = [pick(S[s], pool[s], pool) for s in seeds] if capped else np.argpartition(-S[seeds], K, 1)[:, :K]
    return (float(np.mean([lift[s, t].mean() for s, t in zip(seeds, top)])),
            float(np.mean([len(truth[s] & set(t)) / K for s, t in zip(seeds, top)])))


sub = {k: v[np.ix_(pool, pool)] for k, v in B.items()}
blend = lambda w: sum(w[k] * sub[k] for k in sub)
best = (0, None)
for s, p, g, th, se in itertools.product((1, 2, 3), (1, 2, 3, 4), (.25, .5, 1), (0, .25, .5), (0, .25, .5, 1)):
    w = dict(story=s, people=p, genre=g, themes=th, setting=se)
    v = score(blend(w), dev)
    if v[0] * v[1] > best[0]:     # reward both measures, so popular films can't win on their own
        best = (v[0] * v[1], w)
W = best[1]
tot = sum(W.values()); W = {k: round(v / tot, 3) for k, v in W.items()}
print("films in the test pool", len(pool), "| tuned weights", W)

rows = [
    ("Random films", rng.random((len(pool), len(pool)))),
    ("Most popular films", np.tile(P, (len(pool), 1))),
    ("Same genres", sub["genre"]),
    ("Same people", sub["people"]),
    ("Story text only", sub["story"]),
    ("Blend of all", blend(W)),
    ("Blend with variety (this site)", blend(W)),
]
res = []
for name, S in rows:
    a, b = score(S, test, "variety" in name)
    base = a if name == "Random films" else base     # report everything as "times better than picking at random"
    a /= base
    res.append({"name": name, "lift": round(a, 2), "hits": round(b * 100, 1)})
    print(f"{name:28s} lift {a:5.2f}   in top-50 liked-together {b:6.1%}")

# second check, for films and series alike: can it find the rest of a franchise without being told franchises exist?
full = sum(W[k] * B[k] for k in B)
np.fill_diagonal(full, -9)
fam = {}
for i, t in enumerate(T):
    for q, _ in t.get("franchise", []):
        fam.setdefault(q, set()).add(i)
top = np.argpartition(-full, K, 1)[:, :K]
sib = {}
for s in fam.values():
    for i in s:
        sib.setdefault(i, set()).update(s - {i})
ok = {k: [bool(set(top[i]) & sib[i]) for i in sib if sib[i] and T[i]["kind"] == k] for k in ("film", "series")}
fr = {k: {"n": len(v), "found": round(100 * float(np.mean(v)), 1)} for k, v in ok.items() if v}
print("finds a franchise sibling in the first 12:", fr)
json.dump({"pool": len(pool), "tested": len(test), "weights": W, "k": K, "table": res, "franchise": fr}, open(HERE / "results.json", "w"), indent=1)

# ---------- the lists the site shows ----------
# A film and a series rarely share a crew, only the odd actor, so matches across the two lean on story and genre instead.
# There are no ratings to test this part with, so these weights are my judgement.
CROSS = dict(story=.55, genre=.25, themes=.05, setting=.10, people=.05)
kind = np.array([t["kind"] == "series" for t in T])
final = np.where(kind[:, None] == kind[None], full, sum(CROSS[k] * B[k] for k in B)) + .12 * SAGA
ids = [np.where(~kind)[0], np.where(kind)[0]]
near = np.array([[ix[pick(final[i, ix], i, ix)] for ix in ids] for i in range(n)])
np.savez(HERE / "sims.npz", final=final, near=near, story=B["story"])
