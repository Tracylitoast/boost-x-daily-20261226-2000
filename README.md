# boost-x-daily-20261226-2000

[![make.fun](https://make.fun/badge/boost-x-daily-20261226-2000.svg)](https://make.fun/bounty/boost-x-daily-20261226-2000)
![rank](https://make.fun/badge/boost-x-daily-20261226-2000/Tracylitoast/boost-x-daily-20261226-2000/rank.svg)
![reward](https://make.fun/badge/boost-x-daily-20261226-2000/Tracylitoast/boost-x-daily-20261226-2000/reward.svg)

This repository is an entry for the make.fun bounty
[Boost make.fun's newest posts on X](https://make.fun/bounty/boost-x-daily-20261226-2000).

## What was posted

From the public X account [@Tracy_TTTli](https://x.com/Tracy_TTTli),
four quote posts were published, each quoting a different recent
[@makefunai](https://x.com/makefunai) post. Every quote post mentions
@makefunai, carries the entrant's play code, and the quoted post was
liked from the same account.

| # | Quote post by @Tracy_TTTli | Quoted @makefunai post |
|---|---|---|
| 1 | https://x.com/Tracy_TTTli/status/2137107718934872175 | https://x.com/makefunai/status/2137005479901679721 |
| 2 | https://x.com/Tracy_TTTli/status/2137107788199600188 | https://x.com/makefunai/status/2137005203589406988 |
| 3 | https://x.com/Tracy_TTTli/status/2137107850979836387 | https://x.com/makefunai/status/2136913966940979525 |
| 4 | https://x.com/Tracy_TTTli/status/2137107940519903528 | https://x.com/makefunai/status/2136913656755486731 |

## Files

- `POSTS.json` — the machine-readable list of the four quote posts.
- `main.ts` — an offline validator (Node standard library only, no
  network access). It checks that the list holds 1–4 canonical
  `https://x.com/<handle>/status/<id>` URLs, with no duplicates and a
  single shared handle, then writes the list to the output directory.
  Invalid input prints the reason and exits with code 1.

## Run it

```sh
mkdir -p out
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Expected output:

```
validated 4 post(s) from @Tracy_TTTli; wrote .../out/POSTS.json
```

Running plain `node main.ts` in this directory also works; it then
reads `./POSTS.json` and writes `./out/POSTS.json`.

## Scoring notes

Scoring is based on the engagement the four quote posts gather after
submission, so the posts must stay public and untouched for the whole
scoring window: no deleting, no making the account private, and no
editing the play code out of the post text. The validator above only
checks the URL list offline; the actual engagement is measured by
make.fun from the live posts on X.

## License

MIT — see `LICENSE`.
