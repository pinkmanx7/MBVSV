# Start brief — 2026-12-19

| Field | Content |
|---|---|
| Person | kanaku?/none — unresolved to a roster name. Two handles, one email `prasannavenk07.v@gmail.com`: git config author `OnlyBros4k` (also committer of HEAD), `gh` authenticated as `pinkmanx7` (owner of `pinkmanx7/MBVSV`). Agent file `agents/<name>.md`: **not present in this repo** (no `agents/` dir). Confirm the handle before treating this as your identity. |
| Role and pillar | Repository owner / sole maintainer of MBVSV (Sangam Management System — a real customer product, not a Yazhi core repo). Nearest pillar: `startup-bricolage` (ship what the means at hand allow) with `poc-to-production` as the gate. |
| Decision rights | **Can decide:** branch/release layout, data snapshot policy, what goes public vs private. **Must ask:** nothing outstanding (sole owner). **Must not touch:** `database.sqlite`, `uploads/`, exports — personal member data, private-repo-only per `README.md`. |
| Task | `task: none` in any tracker. Plane unreachable (see Provenance) and to `gh issue list` / `gh pr list` there are **zero open issues and zero open PRs**. The one real obligation is a local fact, not a tracker item: **commit `63ff5ab` "Unify flavours on one tree and one database; harden exports and build" exists on neither remote** — `origin/main` and `pinkmanx7/main` both sit at `1a17b16`. |
| Why today | Not overdue by any target date — it is a *release blocker by state*: the tree is clean, the commit is 7 days old (2026-12-19 vs authored 2026-12-19 16:54 IST), the data gate passes, and nothing in it is on any remote. Every day it stays local the only copy of a large security/refactor change is one disk away from gone. |
| Surface | Repo `D:/Git/MBVSV`, branch `main`, HEAD `63ff5ab`, working tree **clean**. Local ahead of `origin/main` 0/1 and `pinkmanx7/main` 0/1. Second worktree `D:/Git/MBVSV-system` on `system-ver` at the same `63ff5ab`. Remotes: `origin` → `prasannavenk07v-collab/MBVSV.git`, `pinkmanx7` → `pinkmanx7/MBVSV.git` (both private). |
| Done when | 1) `63ff5ab` is on the remote that is the source of truth and `git rev-list --left-right --count <remote>/main...HEAD` returns `0 0`; 2) `npm run check:data` still reports all flavour copies matching canonical; 3) `system-ver` and `android-ver` are confirmed aliases of `main` on the remote (the commit's own rule); 4) note in the commit-thread or `README.md` which remote is canonical, so the next session does not repeat this discovery. |
| First file | `scripts/sync-branches.js` — it encodes the branch rules the commit claims ("fast-forwards every worktree branch to main, never force-updates, never deletes"), so it is the file that decides whether pushing `main` also needs the two flavour branches moved. Read `README.md` §requirements/dependency pins already done; `ANDROID.md` only if the phone build is in scope. |
| First command | `npm run check:data`  → ran, passes: `canonical data/database.sqlite 3acde7f69237 (20.28 MB)`, `all flavour copies match`. Cheapest honest gate; re-run after any push. |
| Review queue | None. No open PRs on `pinkmanx7/MBVSV`; PR #1 (`system-ver`) is merged. No 48h review breach exists because there is no reviewer other than you. |
| Provenance | IST date 2026-12-19. `tracker: stale` — Plane is unavailable in this environment: `PLANE_WORKSPACE`, `PLANE_API_TOKEN`, `PLANE_BASE_URL` are all unset, so no member/issue freshness check was possible. Fallback used: GitHub (`gh`), git state, repo docs. Last observed repo update: `63ff5ab` authored 2026-12-19 16:54:09 +0530; remote `updatedAt` 2026-11-21. No issue `updated_at` to compare, so the 24h freshness rule cannot be satisfied — treat all tracker claims as unknown, not empty. |
| Out of scope | Do not `npm run sync:data` (it writes `uploads/` and rebuilds data packs and zips a 20 MB DB — a write op, not a start-of-day op). Do not edit `docs/reports/work-start/*` history, do not run `build:exe`/APK build, do not push the second worktree's branch by hand, and do not make the repo public or move member data. |

## Chain from here

- Publish decision and branch sequencing → `yazhi-git` (branch/worktree/merge) then `yazhi-git-pr` for the push/PR wording; the push itself is human-confirmed.
- If you first want the whole cross-repo picture (`MBVSV`, `MBVSV-android`, `MBVSV-system`, `kadai`) → `yazhi-work-status`.
- If a design choice inside `63ff5ab` still feels open → `yazhi-code-frame`, not another refactor.
- Release framing for the exe + APK pair → `poc-to-production` / `org-release`.

## Smallest next move

Ask one question, then act: **which remote is canonical — `origin` (`prasannavenk07v-collab`) or `pinkmanx7`?** Push `main` to that one, then run `npm run check:data` and `git rev-list --left-right --count <remote>/main...HEAD`.
