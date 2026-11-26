# Agent tooling (Codex, Kiro, Claude Code)

Recorded 2026-11-26. Machine-readable record: [`agent-tooling.versions.json`](./agent-tooling.versions.json).
Scope of this setup: skills, plugins, and reference assets only. No application source, dependency, or deployment file changed.

## 1. Environment

| Item | Value |
|---|---|
| OS | macOS 26.5.2 (arm64), zsh |
| Codex | codex-cli 0.146.0 (`~/.local/bin/codex`) |
| Claude Code | 2.1.216 (`~/.local/bin/claude`) |
| Kiro | **IDE** 1.4.86 (`/usr/local/bin/kiro` is the IDE launcher). `kiro-cli` is **not installed**, so every Kiro result below is for the IDE only. |
| Node / npm / uv | 26.13.0 / 11.20.0 / 0.11.30 |
| Git | branch `main`, HEAD `532fdbd`. Pre-existing untracked file `ios/App/App/config 2.xml` was left alone. |

`.agents/`, `.codex/`, `.kiro/` are listed in `.gitignore`. Project-local skills therefore exist only on this machine. Reproduce them with section 8. This file, the JSON record, `AGENTS.md`, and `skills-lock.json` are the only committed artifacts.

## 2. Pre-existing installations (found before any change)

| Repo | Codex | Claude Code | Kiro |
|---|---|---|---|
| Agent Skills | plugin 0.6.17 (user) | not installed | stale global copies in `~/.kiro/skills` (no bundled `references/`, no `accessibility-engineering`) |
| Ponytail | plugin 5.3.3 (user, 3 hooks trusted) + stale loose copies `~/.codex/skills/ponytail*` | plugin 4.8.4 (user) | stale global copies `~/.kiro/skills/ponytail*` |
| Graphify | CLI 0.9.99; project `.codex/skills` + `.agents/skills` at 0.9.42; project hooks (`PreToolUse` → `graphify hook-check`) | global skill 0.9.99 | project `.kiro/skills` 0.9.42 + `.kiro/steering/graphify.md` |
| Caveman | none | none | none |
| Impeccable | `~/.codex/skills` and project `.agents/skills` at 4.2.2, project `PostToolUse`/`Stop` hooks | global skill 4.2.2 + hooks in `~/.claude/settings.local.json` | project `.kiro/skills` 4.2.2 |
| Karpathy | none | plugin `andrej-karpathy-skills` 1.0.0 (user) | none |
| Taste Skill | plugin 2.5.1 (user) | none | none |
| Awesome DESIGN.md | none | none | none |
| Design Review | none | none | none |

The three Graphify project copies at 0.9.42 matched a stock install of 0.9.42 byte for byte, so they held no local changes.

## 3. Changes made

### Global or user-level (recorded because they leave the project)
- `uv tool upgrade graphifyy`: 0.9.99 → **0.9.121** (isolated env `~/.local/share/uv/tools/graphifyy`, Python 3.13.5). Executable path unchanged, so the existing Codex hook command is unchanged.
- `codex plugin marketplace upgrade agent-skills`: plugin 0.6.17 → **0.6.18**. Rewrote `last_updated`/`last_revision` for that marketplace in `~/.codex/config.toml` only.
- Claude Code: added marketplaces `addy-agent-skills` and `taste-skill` and installed plugins `agent-skills@addy-agent-skills` 0.6.18 and `taste-skill@taste-skill` 2.5.1. Both are declared at **local scope** (this project, in `.claude/settings.local.json`). Plugin files are cached under `~/.claude/plugins/` as always.
- The Agent Skills Claude install first failed because the marketplace clones over SSH and no GitHub host key is known. It succeeded with a per-command environment override (`GIT_CONFIG_COUNT`/`KEY_0`/`VALUE_0` rewriting `git@github.com:` to HTTPS). No git config was changed.
- Backup of everything touched: `~/.agent-tooling-backup-20261126/`.

### Project-level
- `.agents/skills/`: `caveman`, `ultracave`, `megacave`, `karpathy-guidelines`, `design-review` (new). `graphify` removed from here (see section 6).
- `.codex/skills/graphify`, `.claude/skills/graphify`, `.kiro/skills/graphify`: stock 0.9.121 variants, one per agent.
- `.claude/skills/{caveman,ultracave,megacave,design-review}`: relative symlinks into `.agents/skills`. Excluded from git through `.git/info/exclude` (local only), because their targets are gitignored.
- `.kiro/skills/`: real copies of every skill below (no symlinks, see section 5).
- `.agents/references/awesome-design-md/`: reference library (not a skill directory).
- `AGENTS.md`: appended one short section pointing at the reference library. Existing content untouched.
- `skills-lock.json`: the skills CLI added Caveman entries (with commit) and **also rewrote the file to format version 2 and recomputed the `brag` hash**. Revert with `git checkout skills-lock.json` if you do not want that; the Caveman entries would then be lost.

### Not changed
No commits, no branch switch, no hook installed or trusted, no `.gitignore`, `package.json`, lockfile, `src/`, `next.config.ts` or `tsconfig.json` change. No project graph was generated.

### Addendum: unplanned global side effect
The first `graphify query` run after the CLI upgrade auto-refreshed the **global** `~/.claude/skills/graphify` from 0.9.99 to 0.9.121 (previous file kept as `SKILL.md.bak`). Set `GRAPHIFY_NO_AUTO_REFRESH=1` to stop this. The Claude duplicate in section 6 is now same-version, and the "stale global copy" remarks elsewhere no longer apply to Claude.

### Kiro steering
`.kiro/steering/` (gitignored): `product.md`, `tech.md`, `structure.md` (always), `design-system.md` and `islamic-content.md` (file match), `agent-skills.md` (auto), plus the existing `graphify.md`.

## 4. Per-repository results

Legend: **Installed** = files/plugin present. **Discoverable (verified)** = confirmed with the agent's own listing. **Docs-only** = expected from vendor docs, not observable here.

### Agent Skills (0.6.18, `e997ac5`)
- Codex: native plugin. Discoverable (verified, `codex debug prompt-input` lists `agent-skills:*`). Invoke `$agent-skills:spec-driven-development` or `/skills`.
- Claude Code: native plugin, local scope. Discoverable (verified, init event lists `agent-skills:*`). Invoke `/agent-skills:spec-driven-development`. The plugin also ships Claude-only slash commands and agent personas. They were not ported to Codex or Kiro. The plugin wires no hooks.
- Kiro: 26 skill directories copied to `.kiro/skills` with their bundled `references/shared/`. Docs-only. Invoke `/spec-driven-development`.

### Ponytail (5.3.3, `ebd8654`)
- Codex: plugin 5.3.3 already installed. Not updated (see section 7). Invoke `$ponytail:ponytail-review` etc.
- Claude Code: plugin 4.8.4 already installed. Not updated. Invoke `/ponytail:ponytail-review`.
- Kiro: six skills copied from upstream (`ponytail`, `-audit`, `-debt`, `-gain`, `-help`, `-review`). Upstream's own Kiro path is an always-on steering file; that was **not** installed because it would load on every prompt. Hooks and the statusline do not exist for Kiro.
- Hooks (Codex/Claude plugin): `SessionStart`, `SubagentStart`, `UserPromptSubmit`, running local Node scripts. They write a mode flag under `~/.claude` and may spawn a detached `ponytail-band-import.js`. Reviewed in `ponytail/hooks/`. No URL fetches seen in the activate/tracker/config/runtime scripts.

### Graphify (CLI 0.9.121, repo `0f22ae7`)
- CLI: `graphify --version` → 0.9.121 (runtime checked). `graphify hook-check </dev/null` exits 0.
- Codex: `.codex/skills/graphify` (codex variant, uses `spawn_agent`). Invoke `$graphify`. Verified listed once.
- Claude Code: `.claude/skills/graphify` project copy. Invoke `/graphify`. Listed twice (project copy plus stale global 0.9.99).
- Kiro: `.kiro/skills/graphify` plus existing `.kiro/steering/graphify.md` (byte-identical to the 0.9.121 steering text). Invoke `/graphify`.
- Installers were run only in throwaway temp projects with a temp `HOME`. They write `.codex/hooks.json`, `AGENTS.md`, `.claude/settings.json` hooks and Kiro steering. None of those outputs were copied, so project hooks and instruction files are unchanged (`.codex/hooks.json` verified identical to backup).
- Codex parallel extraction needs `multi_agent = true` under `[features]` in `~/.codex/config.toml`. Not set (global config). Needed only when you build a graph.

### Caveman (4.2.0, `e74a11c`)
- Installed, skills only: **`caveman`** (default voice), **`ultracave`** (maximum compression), **`megacave`** (Classical Chinese). Installed with `npx skills@1.9.0`, telemetry disabled by env.
- Omitted on purpose: the `npx @caveman-ai/cli` installer, `install.sh`, the Claude plugin, hooks, statusline, always-on activation, Caveman Cloud/Auto routing, the CLI's usage-stats telemetry, and the other 18 skills (`caveman-compress`, `-commit`, `-review`, `-stats`, `cavecrew`, `lean-build`, etc.).
- Not active after install. Activate by invocation: Codex `$caveman`, Claude `/caveman`, Kiro `/caveman`. Stop with "stop caveman". The skill description also lists phrases such as "be brief" and "less tokens" as triggers, so the agent may load it implicitly on those words.
- Codex: discoverable (verified). Claude: discoverable (verified, via symlink). Kiro: docs-only.

### Impeccable (installed 4.2.2, upstream 4.11.1, `2fc5e14`)
- **Not updated.** It already has hooks that run an engine binary on every UI edit and on `Stop`. An update replaces that binary, so the code those hooks execute would change. Approval needed (section 7).
- Existing: Codex (`$impeccable`, project `.agents/skills` and `~/.codex/skills`, both listed), Claude (`/impeccable`, global), Kiro (`/impeccable`, project). All discoverable as before (Codex, Claude verified).
- Hooks present: Codex project `.codex/hooks.json` (`PostToolUse` Edit/Write/apply_patch, `Stop`) and `~/.claude/settings.local.json` (`PostToolUse`, `Stop`). Their state was not modified. `~/.codex/config.toml` has no `hooks.state` trust record for the project hooks, so their Codex trust state is unconfirmed; check `/hooks` in Codex.
- Upstream notes: telemetry is limited to which design directions were shown; disable with `npx impeccable telemetry off` or `DO_NOT_TRACK=1`. Live mode "Apply" can run `codex`/`claude` with approvals bypassed. Do not enable live mode without reading its docs.

### Karpathy Guidelines (`2c60614`, `skills/karpathy-guidelines`)
- Only the one skill was installed. Codex: `.agents/skills/karpathy-guidelines`, `$karpathy-guidelines` (verified). Kiro: `.kiro/skills/karpathy-guidelines`, `/karpathy-guidelines` (docs-only).
- Claude: no new install. The existing plugin `andrej-karpathy-skills` 1.0.0 carries a byte-identical `SKILL.md` from the same commit. Invoke `/andrej-karpathy-skills:karpathy-guidelines` (verified). A second copy would only duplicate it.

### Taste Skill (2.5.1, `d1a2bb4`)
- Current skill name is **`design-taste-frontend`** (read from `SKILL.md`; the repo directory is `skills/taste-skill`, and older names moved to other repos).
- Codex: existing plugin, content identical to upstream HEAD. `$taste-skill:design-taste-frontend` (verified). Note `~/.codex/config.toml` pins the marketplace to ref `12af471`; left as is.
- Claude: plugin, local scope. `/taste-skill:design-taste-frontend` (verified).
- Kiro: 39 MB copy at `.kiro/skills/design-taste-frontend`. Docs-only.
- Runtime: Node 22+ (26.13 present), Chrome/Edge/Chromium (Google Chrome present), ffmpeg optional (present). Needs network only to fetch extra photographs, Google Fonts, or icons.

### Awesome DESIGN.md (`fcc7028`)
- Treated as a reference library. No executable skill exists upstream. Copied without `.git` to `.agents/references/awesome-design-md/` (84 brand folders under `design-md/`). It is outside every skill discovery path. No design direction was chosen. The project's existing root `DESIGN.md` is untouched.
- All three agents read it on demand through the pointer in `AGENTS.md` (Claude imports it through `CLAUDE.md`).

### Design Review (`d4d2609`)
- Original is a Claude plugin/skill. Its `SKILL.md` sends an anonymous usage ping to `superfuture-metrics.pages.dev` on each review and has a license-gated Pro mode that POSTs the artifact to `design-review-pro.jprimiani.workers.dev`. The Claude plugin was therefore **not** installed.
- Adaptation (single portable copy at `.agents/skills/design-review`): removed section 0 (ping) and section 5 (Pro and remote report), replaced "WebFetch" wording with "your agent's web-fetch/browser tool, only for a user-supplied URL" and added a "never upload project content" line. `checklist.md` (the rubric) and all other steps are unchanged. A provenance footer was added.
- Codex: `$design-review` (verified). Claude: `/design-review` via symlink (verified). Kiro: `/design-review` copy (docs-only). Review is local and needs no extra runtime.

## 5. Discovery mechanisms used

| Agent | Paths used | Notes |
|---|---|---|
| Codex | plugins (`~/.codex/plugins`), project `.agents/skills`, project `.codex/skills`, `~/.codex/skills` | Verified with `codex debug prompt-input` (renders the model-visible skill list without a model call). Codex follows symlinks per its docs. New skills appear automatically; restart Codex if one does not. |
| Claude Code | plugins, project `.claude/skills`, `~/.claude/skills` | Verified from the `system/init` event of `claude -p` (stopped right after init). Needs a new session to see these changes. |
| Kiro IDE | project `.kiro/skills`, `~/.kiro/skills` (workspace wins on name clash) | Kiro docs describe `/skill-name` invocation. There is no non-interactive skill listing, so discovery of the new copies is **not runtime-verified**. Kiro symlink handling is not documented, so copies are used. Reload the window or start a new chat. |

## 6. Conflicts and duplicates

- Codex lists Ponytail twice: plugin (`ponytail:*`) and stale loose copies in `~/.codex/skills/ponytail*`. Impeccable twice: project `.agents` and `~/.codex/skills`.
- Claude lists Graphify twice: the project copy (0.9.121) and the global copy (0.9.99).
- Kiro global `~/.kiro/skills` holds older Agent Skills and Ponytail copies. The new project copies take priority by name.
- Removed `.agents/skills/graphify` (stock 0.9.42 generic variant) to avoid a second Graphify entry in Codex. The Codex variant in `.codex/skills/graphify` replaces it. Backup is in `~/.agent-tooling-backup-20261126/project/dot-agents/`.
- No `.cursor/` or `.gemini/` skills were touched (outside the requested agents).

## 7. Pending approvals / remaining user actions

1. **Impeccable update 4.2.2 → 4.11.1.** Proposed: `npx impeccable install --providers=claude,codex,kiro --scope=project --no-hooks --force` for project copies, and the same with `--scope=global` for `~/.claude` and `~/.codex`. Existing hooks keep running, but against the new engine, and Codex needs `/hooks` re-approval if the hook entry changes. Say "approve impeccable update" to proceed.
2. **Ponytail update** (Claude 4.8.4 → 5.3.3; Codex hook scripts differ from upstream HEAD while still labelled 5.3.3). Codex trusted hashes cover the hook entries in `claude-codex-hooks.json`, which are identical upstream, but the scripts they run would change. Commands: `claude plugin update ponytail@ponytail`, `codex plugin marketplace upgrade ponytail`. Approval needed.
3. **Stale global duplicates** (`~/.codex/skills/ponytail*`, `~/.codex/skills/impeccable`, `~/.claude/skills/graphify`, `~/.kiro/skills/{agent-skills,ponytail}*`). Not removed. `graphify install --platform claude` would refresh the Claude one but edits `~/.claude/CLAUDE.md` and hooks, so it was not run.
4. **Restart/reload**: start a new Claude Code session; restart Codex if skills are missing; reload Kiro (Command Palette → Reload Window) and check the Agent Steering & Skills panel.
5. **Codex hooks**: open `/hooks` and confirm the trust state of the project Impeccable and Graphify hooks. Nothing was approved on your behalf.
6. Decide whether to keep the `skills-lock.json` rewrite and whether to commit `docs/agent-tooling*`, `AGENTS.md`, `skills-lock.json`.

## 8. Reproduce / update

```bash
export DISABLE_TELEMETRY=1 DO_NOT_TRACK=1
# Graphify CLI (isolated)
uv tool upgrade graphifyy
#   then regenerate skill variants in a throwaway dir and copy only the skill folders:
#   mkdir /tmp/g && cd /tmp/g && git init -q && HOME=/tmp/g/home graphify install --project --platform codex   # also: claude, kiro (use `graphify kiro install`)
# Caveman (skills only) and Karpathy (project scope, symlinks for Claude)
npx skills@1.9.0 add JuliusBrussee/caveman -s caveman -s ultracave -s megacave -a codex -a claude-code -y
npx skills@1.9.0 add multica-ai/andrej-karpathy-skills -s karpathy-guidelines -a codex -y
# Codex plugins
codex plugin marketplace upgrade agent-skills
codex plugin marketplace upgrade taste-skill
# Claude plugins (HTTPS rewrite for this one command only)
GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0='url.https://github.com/.insteadOf' GIT_CONFIG_VALUE_0='git@github.com:' \
  claude plugin install agent-skills@addy-agent-skills --scope local
claude plugin install taste-skill@taste-skill --scope local
# Kiro copies: re-copy from clones pinned in agent-tooling.versions.json
#   skills/* of agent-skills and ponytail, skills/taste-skill -> .kiro/skills/design-taste-frontend,
#   and cp -RL .agents/skills/{caveman,ultracave,megacave,karpathy-guidelines,design-review} .kiro/skills/
# Design Review: re-apply the three adaptations in section 4 to a fresh upstream SKILL.md
# Awesome DESIGN.md: clone at the recorded commit into .agents/references/awesome-design-md and delete its .git
# Claude project symlinks
cd .claude/skills && for n in caveman ultracave megacave design-review; do ln -sfn ../../.agents/skills/$n $n; done
```

## 9. Verification performed

| Check | Result |
|---|---|
| `codex debug prompt-input` in project | Lists caveman, ultracave, megacave, karpathy-guidelines, design-review, graphify, impeccable, `agent-skills:*`, `taste-skill:design-taste-frontend`, `ponytail:*` |
| `claude -p` init event in project | Lists caveman, ultracave, megacave, design-review, graphify (x2), impeccable, `agent-skills:*`, `taste-skill:*`, `andrej-karpathy-skills:*`, `ponytail:*` |
| Kiro IDE | Not runtime-verifiable here. Files present in `.kiro/skills`. |
| `graphify --version` | 0.9.121 |
| `codex plugin list`, `claude plugin list` | agent-skills 0.6.18, taste-skill 2.5.1 enabled; ponytail unchanged |
| App files (`package.json`, lockfile, `tsconfig.json`, `next.config.ts`, hash of `src/`) | Identical before and after |
| `npx tsc --noEmit` | exit 0 |
| `git status` | Only `AGENTS.md`, `skills-lock.json` modified, plus the pre-existing untracked file |

## 10. Summary

| Repository | Installation type | Codex | Kiro (IDE) | Claude Code | Notes |
|---|---|---|---|---|---|
| Agent Skills | Native plugin (Codex, Claude), copies (Kiro) | Discoverable (verified), `$agent-skills:<skill>` | Installed, docs-only, `/<skill>` | Discoverable (verified), `/agent-skills:<skill>` | 0.6.18. Claude-only commands not ported. |
| Ponytail | Existing plugins, Kiro skill copies | Existing 5.3.3, `$ponytail:<skill>`. Update pending | Installed, docs-only, `/ponytail` | Existing 4.8.4, `/ponytail:<skill>`. Update pending | Hooks reviewed, not changed. No Kiro steering. |
| Graphify | uv tool CLI + per-agent skill variant | Verified, `$graphify` | Installed, docs-only, `/graphify` | Verified, `/graphify` | CLI 0.9.121. No graph built. Stale global Claude copy remains. |
| Caveman | Skills only (project) | Verified, `$caveman` | Installed, docs-only, `/caveman` | Verified, `/caveman` | 3 skills. No hooks, telemetry, or auto-activation. |
| Impeccable | Pre-existing, not updated | Verified, `$impeccable` | Existing, `/impeccable` | Verified, `/impeccable` | 4.2.2 vs 4.11.1. Hooks active. Update needs approval. |
| Karpathy Guidelines | Single skill (Codex, Kiro); existing plugin (Claude) | Verified, `$karpathy-guidelines` | Installed, docs-only, `/karpathy-guidelines` | Verified, `/andrej-karpathy-skills:karpathy-guidelines` | Identical content, same commit. |
| Taste Skill | Native plugin (Codex, Claude), copy (Kiro) | Verified, `$taste-skill:design-taste-frontend` | Installed, docs-only, `/design-taste-frontend` | Verified, `/taste-skill:design-taste-frontend` | Skill is `design-taste-frontend`. Needs Node 22+ and Chrome. |
| Awesome DESIGN.md | Reference library, not a skill | Read via AGENTS.md pointer | Read via AGENTS.md pointer | Read via CLAUDE.md → AGENTS.md | `.agents/references/awesome-design-md`. No design direction chosen. |
| Design Review | Adapted portable skill | Verified, `$design-review` | Installed, docs-only, `/design-review` | Verified, `/design-review` | Telemetry and Pro service removed. |
