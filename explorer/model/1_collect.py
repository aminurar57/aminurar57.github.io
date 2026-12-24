# © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE.
"""Step 1: collect films and series from Wikidata (CC0), widely known titles first.

"Widely known" = how many Wikipedia languages have an article about the title.
Indian titles get a lower bar, so the list isn't only Hollywood.
Output: titles.json

python 1_collect.py        collects everything
python 1_collect.py --add  keeps titles.json and collects only what it lacks (change EXTRA or the N_ numbers first)
"""
import collections, json, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

OUT = Path(__file__).parent / "titles.json"
UA = "FilmExplorer/1.0 (https://github.com/aminurar57/aminurar57.github.io)"
FILM = "wd:Q11424 wd:Q202866 wd:Q20650540 wd:Q29168811 wd:Q24869 wd:Q506240"  # film, animated, anime, animated feature, feature, TV film
SERIES = "wd:Q5398426 wd:Q1259759 wd:Q581714 wd:Q63952888 wd:Q117467246 wd:Q21191270x wd:Q15416"  # series, miniseries, animated, anime, ...
SERIES = SERIES.replace("wd:Q21191270x ", "").replace(" wd:Q15416", "")
N_FILM, N_FILM_IN, N_SERIES, N_SERIES_IN = 2600, 1000, 920, 100
EXTRA = "Q3438002 Q18387836 Q27959486 Q2690472 Q16248515 Q16248781".split()  # favourites that must be in: Rockstar, Tamasha, Bareilly Ki Barfi, Gangs of Wasseypur 1 and 2, Hamari Adhuri Kahani


def sparql(query):
    body = urllib.parse.urlencode({"query": query, "format": "json"}).encode()
    for wait in (3, 10, 30, 60, None):
        try:
            r = urllib.request.Request("https://query.wikidata.org/sparql", data=body, headers={"User-Agent": UA})
            return json.load(urllib.request.urlopen(r, timeout=90))["results"]["bindings"]
        except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as e:
            if wait is None:
                raise
            print("  retry in", wait, "s:", e)
            time.sleep(wait)


def ranked(classes, floor, extra=""):
    seen = {}
    for c in classes.split():
        for b in sparql(f"SELECT ?f ?n WHERE {{ ?f wdt:P31 {c}; {extra} wikibase:sitelinks ?n. FILTER(?n >= {floor}) }}"):
            seen[b["f"]["value"].rsplit("/", 1)[1]] = int(b["n"]["value"])
    return sorted(seen, key=lambda q: (-seen[q], q)), seen


def pick(classes, floor, n, floor_in, n_in):
    top, pop = ranked(classes, floor)
    ind, pop_in = ranked(classes, floor_in, "wdt:P495 wd:Q668;")
    chosen = top[:n]
    have = set(chosen)
    chosen += [q for q in ind if q not in have][:n_in]
    return chosen, {**pop_in, **pop}


films, pf = pick(FILM, 30, N_FILM, 8, N_FILM_IN)
series, ps = pick(SERIES, 15, N_SERIES, 4, N_SERIES_IN)
films += [q for q in EXTRA if q not in films]
for b in sparql("SELECT ?f ?n WHERE { VALUES ?f { %s } ?f wikibase:sitelinks ?n }" % " ".join("wd:" + q for q in EXTRA)): pf[b["f"]["value"].rsplit("/", 1)[1]] = int(b["n"]["value"])
series = [q for q in series if q not in set(films)]
OLD = json.load(open(OUT)) if "--add" in sys.argv else []
have = {t["id"] for t in OLD}
films, series = [q for q in films if q not in have], [q for q in series if q not in have]
print("films", len(films), "series", len(series), "to collect")
T = {q: {"id": q, "kind": k, "pop": p[q]} for k, qs, p in (("film", films, pf), ("series", series, ps)) for q in qs}

PROPS = dict(genre="P136", director="P57", creator="P170", writer="P58", cast="P161", subject="P921", country="P495",
             language="P364", based="P144", franchise="P179", universe="P1434", composer="P86", company="P272",
             network="P449", place="P840")
ids = list(T)
for name, p in PROPS.items():
    n = 0
    for i in range(0, len(ids), 250):
        vals = " ".join("wd:" + q for q in ids[i:i + 250])
        for b in sparql(f"""SELECT ?f ?v ?en ?mul WHERE {{ VALUES ?f {{ {vals} }} ?f p:{p} ?s. ?s ps:{p} ?v; wikibase:rank ?r. FILTER(?r != wikibase:DeprecatedRank)
              OPTIONAL {{ ?v rdfs:label ?en FILTER(LANG(?en) = "en") }} OPTIONAL {{ ?v rdfs:label ?mul FILTER(LANG(?mul) = "mul") }} }}"""):
            label = b.get("en") or b.get("mul")  # Wikidata keeps many names under "mul" (all languages)
            if not label or b["v"]["type"] != "uri": continue
            t = T[b["f"]["value"].rsplit("/", 1)[1]]
            row = [b["v"]["value"].rsplit("/", 1)[1], label["value"]]
            if row not in t.setdefault(name, []):
                t[name].append(row); n += 1
    print(name, n, "facts on", sum(name in t for t in T.values()), "titles")

scores = collections.defaultdict(list)
for i in range(0, len(ids), 250):
    vals = " ".join("wd:" + q for q in ids[i:i + 250])
    for b in sparql(f"""SELECT ?f ?l ?lm ?d ?a (MIN(?y0) AS ?y) ?imdb WHERE {{ VALUES ?f {{ {vals} }}
          OPTIONAL {{ ?f rdfs:label ?l FILTER(LANG(?l) = "en") }} OPTIONAL {{ ?f rdfs:label ?lm FILTER(LANG(?lm) = "mul") }} OPTIONAL {{ ?f schema:description ?d FILTER(LANG(?d) = "en") }}
          OPTIONAL {{ ?a schema:about ?f; schema:isPartOf <https://en.wikipedia.org/> }}
          OPTIONAL {{ ?f wdt:P577|wdt:P580 ?dt. BIND(YEAR(?dt) AS ?y0) }} OPTIONAL {{ ?f wdt:P345 ?imdb }} }} GROUP BY ?f ?l ?lm ?d ?a ?imdb"""):
        t = T[b["f"]["value"].rsplit("/", 1)[1]]
        for k, s in (("title", "l"), ("title", "lm"), ("about", "d"), ("wiki", "a"), ("imdb", "imdb")):
            if s in b: t.setdefault(k, b[s]["value"])
        if "y" in b: t["year"] = int(b["y"]["value"])
    for b in sparql(f"""SELECT ?f ?s ?by ?m WHERE {{ VALUES ?f {{ {vals} }} ?f p:P444 ?st. ?st ps:P444 ?s; pq:P447 ?b. ?b rdfs:label ?by. FILTER(LANG(?by) IN ("en", "mul"))
          OPTIONAL {{ ?st pq:P459 ?m0. ?m0 rdfs:label ?m FILTER(LANG(?m) = "en") }} }}"""):
        got = T[b["f"]["value"].rsplit("/", 1)[1]].setdefault("scores", [])
        row = [b["by"]["value"], b["s"]["value"], b.get("m", {}).get("value", "")]
        if row not in got: got.append(row)

LISTS = re.compile(r"100|greatest|list of|registry|top \d", re.I)   # "BBC's 100 Greatest Films" is a list, not a franchise
for t in T.values():
    if "franchise" in t: t["franchise"] = [f for f in t["franchise"] if not LISTS.search(f[1])]
ADULT = set("Q1313289 Q1442306 Q217685 Q300552 Q506013".split())  # explicit titles, left out of a public portfolio
rows = [t for t in T.values() if t.get("title") and t.get("year") and t["id"] not in ADULT]
rows = OLD + rows
OUT.write_text(json.dumps(rows, ensure_ascii=False, indent=0))
print("kept", collections.Counter(t["kind"] for t in rows))
for k in ("film", "series"):
    r = [t for t in rows if t["kind"] == k]
    print(k, "with any score", sum("scores" in t for t in r), "| sources", collections.Counter(s[0] + "/" + s[2] for t in r for s in t.get("scores", [])).most_common(6))
