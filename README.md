# aminurar57.github.io

My portfolio: a static site whose hero is an interactive mountain scene: a hiker and his dog who follow your cursor, can be dragged and tossed, and play fetch. It's free to host and has no build step or dependencies, and it makes no third-party requests.

Live at **https://aminurar57.github.io**

## Editing (the only thing you'll do regularly)

All the text on the site lives in **`content.js`**. You don't need to touch anything else.

**In the browser, with no tools needed:**
1. Open `content.js` on GitHub and click the pencil icon (Edit).
2. Change the text between the quotes. Keep the commas and brackets.
3. Click **Commit changes**. The site updates in about a minute.

Common edits:
| I want to… | In `content.js`… |
|---|---|
| Mark a project as shipped | set `status: "live"` and fill `repo`, `demo` and `post` |
| Rename the dog or change what the hiker says | edit `dog` and `quips` near the top |
| Add a new project | replace one of the `status: "soon"` placeholder blocks in `projects` |
| Add a LinkedIn post | copy a line in `notes`, paste it at the top, and set `date`, `title`, `url` |
| Add my résumé | upload `resume.pdf` next to `index.html`, then set `links.resume: "resume.pdf"` |
| Add an email | set `links.email` (optional; it's visible to spam bots) |
| Update skills | edit `toolkit` (in use) or `learning` (`[skill, when]`) |

**Before every commit:** no Amex numbers, thresholds, rule logic or internal names. Public or synthetic data only.

**If the page goes blank after an edit,** a comma or quote is probably missing in `content.js`. Open the browser console (F12) to see the line number, or revert the last commit on GitHub (History → … → Revert).

## First-time deploy (about 5 minutes, free)

1. Sign in to GitHub as **aminurar57**, then click **+ → New repository**.
2. Name it exactly **`aminurar57.github.io`**, set it to **Public**, and click **Create**.
3. Click **uploading an existing file**, drag in *everything inside this folder* (including the `assets` folder and the hidden `.nojekyll` file), and commit.
4. Go to **Settings → Pages**. Under *Source*, choose **Deploy from a branch**, then **main** and **/ (root)**, and click **Save**.
5. Wait about a minute, then open https://aminurar57.github.io. Under **Settings → Pages**, also tick **Enforce HTTPS**.

If the hidden `.nojekyll` file doesn't upload on macOS (press Cmd+Shift+. in Finder to show it), the site still works. The file just skips GitHub's Jekyll processing.

## Files

```
index.html        page shell and meta tags (for LinkedIn and Google previews)
content.js        ← ALL your content. Edit this.
assets/app.js     renders the notebook and runs the alert demo
assets/site.css   design
assets/fonts/     Hanken Grotesk and DM Mono, self-hosted (SIL Open Font License, see OFL.txt)
favicon.svg       tab icon
og.png            link preview image (1200×630)
404.html          "page not found" page
.nojekyll         tells GitHub Pages to serve the files as they are
```

## Why it's safe

- **Strict Content Security Policy:** only this site's own scripts, styles and fonts can load. No inline scripts, no outside requests.
- **Everything from `content.js` is escaped** before it reaches the page, and links are restricted to `https:`, `mailto:`, `#` or relative paths.
- **No forms, cookies, analytics, packages or servers,** so there's nothing to patch and nothing to leak.
- External links open with `rel="noopener noreferrer"`.

## Optional later

- **Custom domain** (around ₹800/year, the only part that isn't free): add a `CNAME` file containing the domain, then point the domain's DNS at GitHub Pages under Settings → Pages.
- **Privacy-friendly analytics:** GoatCounter's free tier works, but you'd need to allow its domain in the CSP line in `index.html`.
