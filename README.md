# Traffic Tutor 🚦

Practice app for the Kerala RTO learner's licence test: 873 questions in Malayalam (with an English toggle),
sorted easy → medium → hard into levels of 10, asked by Officer Kunjan, an elephant traffic cop.

- Wrong answers are asked again in later levels, with the options shuffled (up to 3 per level).
- Kunjan gets **mad** at a missed easy question, **sad** at a medium one, and stays **calm** on a hard one ("I'll ask again later").
- Light/dark mode and Malayalam/English can be switched at any time.
- Progress is a single small `localStorage` entry (`trafficTutor`): name, language, theme, level, position, and the ids to re-ask.

## Folders

| Path | What |
|---|---|
| `site/` | The whole app — static files, no build step. This is what gets deployed. |
| `tools/extract.py` | Pulls questions, green-marked answers and sign images out of the source PDF. |
| `tools/build.py` | Merges the cleaned/translated batches into `site/questions.json` and copies used images. |
| `SKIPPED.md` | Question numbers left out and why. |

## Run locally

```sh
cd site
python -m http.server 8000
# open http://localhost:8000
```

## Deploy

**GitHub Pages:** push this folder to a GitHub repo (branch `main`), then in the repo go to
*Settings → Pages → Source: GitHub Actions*. The workflow in `.github/workflows/pages.yml` publishes `site/`.

**Vercel:** import the repo at vercel.com/new; `vercel.json` already points the output at `site/` (no build command).
