# black-friday-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Jalen-lab/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Jalen-lab/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

DealHound: a static Black Friday deal finder of 54 real deals, each checked at its store on Nov 27, 2026. Every deal shows its product, store, store link, sale price, usual price, discount, when the price was checked and where it was read — plus an honest verdict on whether it is really a deal (new low, strong price, or routine sale, with the evidence). Searchable and filterable by category, store, discount, price range and verdict, with a sort by biggest discount, lowest price or biggest saving. It runs in a web browser from static files with no network request, on a desktop and on a phone.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. To hand the entry in (the way the grader does):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/bounty/black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
