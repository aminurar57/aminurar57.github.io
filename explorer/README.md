# Film and series explorer

Search about 3,600 films and 1,000 series and see the closest ones as bubbles. Live at https://aminurar57.github.io/explorer/

## How it works
| Step | File | What it does |
|---|---|---|
| 1 | `model/1_collect.py` | Gets titles, people, genres and ratings from Wikidata (CC0). About 15 minutes |
| 2 | `model/2_text.py` | Finds each title's Wikipedia article, keeps the opening and the plot. Streams about 20 GB |
| 3 | `model/3_model.py` | TF-IDF + cosine similarity on five kinds of clue, tuned and tested against MovieLens ratings |
| 4 | `model/4_export.py` | Closest titles, reasons and the t-SNE map, written to `data.js` |
| 5 | `model/5_preview.py` | The small bubble cluster on the front page |

`index.html`, `explorer.css` and `explorer.js` draw it on a canvas, with no libraries.

## Results
Half of the 1,030 test films were used for tuning and the other half (515) only for testing. "Liked together" is how much more often people who liked a film also liked its 12 suggestions, compared with random films.

| Method | Liked together | Among the 50 best matches |
|---|---|---|
| Random films | 1.00× | 4.9% |
| Most popular films | 0.54× | 22.0% |
| Same genres | 1.54× | 15.5% |
| Same people | 1.74× | 22.5% |
| Story text only | 1.43× | 13.2% |
| Blend of all | 2.03× | 27.5% |
| Blend with variety (this site) | 1.93× | 25.6% |

## Run it again
```
pip install numpy scikit-learn pyarrow
cd explorer/model
python 1_collect.py && python 2_text.py
# download ml-latest-small from grouplens.org and save links.csv and ratings.csv as movielens/ml_links.csv and movielens/ml_ratings.csv
python 3_model.py && python 4_export.py && python 5_preview.py
```

To add titles later, put their Wikidata IDs in `EXTRA` in `1_collect.py`, then run `python 1_collect.py --add` and the steps after it.

## Known limits
- Only 27 of 1,004 series have an openly licensed rating, so the rest are sized by how widely known they are.
- MovieLens has almost no series, so series and film-to-series matches are untested. Their weights are a judgement.
- Ratings mix critics' averages (Rotten Tomatoes) with viewers' averages (IMDb) where the first is missing.

## Credits
Wikidata (CC0). Wikipedia contributors (CC BY-SA), used to measure similarity and not republished here. F. Maxwell Harper and Joseph A. Konstan, 2015, *The MovieLens Datasets*, used for testing only and not included.
