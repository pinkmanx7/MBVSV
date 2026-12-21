#!/usr/bin/env node
/**
 * Keeps every local branch/worktree of this repository on the same commit.
 *
 * `main` is the single source of truth (code + `data/database.sqlite`).
 * `system-ver` and `android-ver` are release aliases: they must always point at
 * the same tree as `main`, so a change made once lands everywhere.
 *
 * Usage
 *   npm run sync:branches            # fast-forward every worktree branch to main
 *   npm run sync:branches -- --dry-run
 *
 * Branches are only moved when the move is a fast-forward (no history rewrite,
 * nothing is ever force-updated or deleted).
 */
const { execFileSync } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const root = path.join(__dirname, '..');
const log = (m) => console.log(`[sync-branches] ${m}`);

const git = (cwd, gitArgs) =>
  execFileSync('git', gitArgs, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

const tryGit = (cwd, gitArgs) => {
  try {
    return { ok: true, out: git(cwd, gitArgs) };
  } catch (err) {
    return { ok: false, out: `${err.stdout || ''}${err.stderr || ''}`.trim() || err.message };
  }
};

const mainSha = git(root, ['rev-parse', '--short', 'HEAD']);
const mainBranch = git(root, ['rev-parse', '--abbrev-ref', 'HEAD']);
if (mainBranch !== 'main') {
  console.error(`[sync-branches] run this from the main worktree (currently on "${mainBranch}")`);
  process.exit(1);
}

const porcelain = git(root, ['worktree', 'list', '--porcelain']);
const worktrees = porcelain
  .split('\n\n')
  .map((block) => block.split('\n').reduce((acc, line) => {
    const [key, ...rest] = line.split(' ');
    if (key === 'worktree') acc.path = rest.join(' ');
    if (key === 'branch') acc.branch = (rest.join(' ') || '').replace('refs/heads/', '');
    return acc;
  }, {}))
  .filter((wt) => wt.path && wt.branch);

log(`main is at ${mainSha} (${worktrees.length} worktree(s))`);

let failures = 0;
for (const wt of worktrees) {
  if (wt.branch === 'main') continue;
  const dirty = tryGit(wt.path, ['status', '--porcelain']);
  const behind = tryGit(wt.path, ['rev-list', '--count', `HEAD..main`]);

  if (!behind.ok) {
    console.error(`  FAIL  ${wt.branch} (${wt.path}): ${behind.out}`);
    failures += 1;
    continue;
  }
  if (behind.out === '0' && tryGit(wt.path, ['rev-parse', '--short', 'HEAD']).out === mainSha) {
    log(`  OK    ${wt.branch} already at ${mainSha}`);
    continue;
  }
  if (dirty.ok && dirty.out) {
    console.error(`  SKIP  ${wt.branch} (${wt.path}) has uncommitted changes - commit or stash them first`);
    failures += 1;
    continue;
  }
  if (dryRun) {
    log(`  would fast-forward ${wt.branch} (${wt.path}) to ${mainSha}`);
    continue;
  }

  const merged = tryGit(wt.path, ['merge', '--ff-only', 'main']);
  if (merged.ok) log(`  OK    ${wt.branch} (${wt.path}) fast-forwarded to ${mainSha}`);
  else {
    console.error(`  FAIL  ${wt.branch} (${wt.path}): ${merged.out}`);
    failures += 1;
  }
}

// The android worktree may be a separate clone; point it at this repository.
// Remote names are read from `git remote` so a renamed origin (or an extra
// backup remote such as `mbvsv`) never leaves a stale hint behind.
const remotes = (() => {
  try {
    return git(root, ['remote']).split('\n').map((r) => r.trim()).filter(Boolean);
  } catch {
    return [];
  }
})();
const branches = ['main', 'system-ver', 'android-ver'];
const pushLines = remotes.flatMap((remote) =>
  branches.map((branch) => `  git push ${remote} ${branch}`)
);

const androidHint = [
  '',
  'If an android clone lives outside this repository, bring it over with:',
  '  git -C "<android-clone>" fetch "' + root + '" main:main',
  '  git -C "<android-clone>" merge --ff-only main',
  '',
  'Then publish (only when you really want the remotes updated):',
  ...(pushLines.length ? pushLines : ['  (no git remotes configured)'])
].join('\n');

console.log(androidHint);
if (failures) process.exit(1);
