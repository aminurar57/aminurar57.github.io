# © 2026 Aminur (github.com/aminurar57). All rights reserved. See LICENSE.
"""Step 2: find each title's Wikipedia article (CC BY-SA) and keep the opening and the plot.

The text is only used to measure similarity. It is not republished on the site.
Source: a monthly copy of English Wikipedia on Hugging Face (October 2026). About 20 GB is streamed, 25 MB is kept.
Output: text.json (git-ignored)
"""
import concurrent.futures as cf, json, re, tempfile, time, urllib.parse, urllib.request
from pathlib import Path
import pyarrow.parquet as pq

HERE = Path(__file__).parent
REPO, DATE = "omarkamali/wikipedia-monthly", "20261001"
norm = lambda u: urllib.parse.unquote(u.rsplit("/wiki/", 1)[1]).replace("_", " ")
DONE = json.load(open(HERE / "text.json")) if (HERE / "text.json").exists() else {}   # delete text.json to start afresh
want = {norm(t["wiki"]): t["id"] for t in json.load(open(HERE / "titles.json")) if "wiki" in t and t["id"] not in DONE}
STORY = re.compile(r"\n+(?:Plot|Plot summary|Premise|Synopsis|Story|Overview|Series overview|Plot synopsis|Summary|Setting|Format|Plot and themes) *\n(.*?)(?=\n\n[A-Z][^\n.]{2,60}\n|\Z)", re.S)


def files():
    u = f"https://huggingface.co/api/datasets/{REPO}/tree/main/{DATE}/en/train"
    while u:
        r = urllib.request.urlopen(u)
        yield from (x["path"] for x in json.load(r))
        m = re.search(r'<([^>]+)>; rel="next"', r.headers.get("Link", ""))
        u = m and m[1]


def part(path):
    for attempt in range(5):
        try:
            with tempfile.NamedTemporaryFile(suffix=".parquet") as f:
                urllib.request.urlretrieve(f"https://huggingface.co/datasets/{REPO}/resolve/main/{path}", f.name)
                titles = pq.read_table(f.name, columns=["title"]).column(0).to_pylist()
                hit = [k for k, t in enumerate(titles) if t in want]
                if not hit: return {}
                texts, got = pq.read_table(f.name, columns=["text"]).column(0), {}
                for k in hit:
                    x = texts[k].as_py()
                    plot = STORY.search(x)
                    got[want[titles[k]]] = {"lead": x[:2500], "plot": plot[1][:7000] if plot else ""}
                return got
        except OSError:
            time.sleep(4 * (attempt + 1))
    raise SystemExit(f"could not fetch {path}")


out, todo = {}, list(files())
with cf.ThreadPoolExecutor(8) as ex:
    for k, g in enumerate(ex.map(part, todo)):
        out.update(g)
        if k % 100 == 0: print(k, "of", len(todo), "files,", len(out), "articles", flush=True)
json.dump({**DONE, **out}, open(HERE / "text.json", "w"), ensure_ascii=False)
print("text for", len(out), "of", len(want), "| with a plot section", sum(bool(v["plot"]) for v in out.values()))
