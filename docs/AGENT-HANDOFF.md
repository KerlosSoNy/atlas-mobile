# Agent handoff: how to continue safely

For any AI agent that continues this project. Read `AGENTS.md` first. Its rules win over this file.

**Last checked:** 2026-12-21

## Safe way to work

1. **Never work on `main`.** Start each task on its own branch:
   `git checkout main && git pull && git checkout -b agent/<task-name>`
2. **One task per branch.** One task = one row of the screen map in `docs/PROGRESS-UI.md`.
3. **Do not change these files:** `.env`, `package.json`, `package-lock.json`, `app.json`, `babel.config.js`, `metro.config.js`, `tsconfig.json`, `tailwind.config.js`, `AGENTS.md`, `/ios`, `/android`. Do not install or remove packages. Do not touch `../atlas` or the live store.
4. **Do not read out, print or send `.env`.**
5. **After the task, run `bash scripts/check.sh`.** It must end with `ALL CHECKS PASSED`. If it fails, fix the problem or undo with `git checkout . && git clean -fd`.
6. **Commit on the branch only:** `git add -A && git commit -m "<row>: <what>"`. Do not merge into `main`. The owner reviews and merges.
7. **If something is unclear** (an endpoint, a rule, a design), stop and ask the owner. Do not guess.

## How to build a screen

- Copy the web page and components named in its screen map row (`../atlas/src/...`), read only.
- API calls go through an RTK Query slice in `src/redux/slices/` with the shared `baseQuery`.
- All text goes through `t()`. Add new keys to both `en.json` and `ar.json`, with real Arabic.
- Use NativeWind `className`, brand tokens, and RTL-safe classes (`ms-`, `me-`, `ps-`, `pe-`).
- Update the row's status in `docs/PROGRESS-UI.md`, and `docs/PROGRESS-API.md` if you add an endpoint.

## Next tasks, in order

| Order | Screen map row | Screen | Note |
|---|---|---|---|
| 1 | 17 | `app/payment-result.tsx` | Success and failed states |
| 2 | 23 | `app/orders/index.tsx`, `app/orders/[id].tsx` | Order history |
| 3 | 20 | `app/addresses.tsx` | `AddressesSlice` already exists |
| 4 | 19 | `app/account.tsx` | Account details |
| 5 | 12 | `app/search.tsx` | Search |
| 6 | 13 | `app/track-order.tsx` | Guest order tracking |
| 7 | 6–10, 24 | Subjects, teachers, about, help, rewards | |
| — | 25 | E-book reader | **Do not start.** Ask the owner first. |

## Owner: how to review an agent's work

```bash
git checkout agent/<task-name>
git diff main --stat        # which files changed
bash scripts/check.sh       # must pass
git checkout main && git merge agent/<task-name>   # only if happy
git branch -D agent/<task-name>                    # or throw it away
```
