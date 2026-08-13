# Deploy guide — GitHub + Claude Code install

There's no server or website to "deploy" here — `diagram-design` is a folder of files (a Claude Code skill). "Deploying" it means two separate things, and you probably want both:

1. **Push it to GitHub** — so it's backed up, versioned, and shareable.
2. **Install it as a Claude Code skill** — so Claude actually picks it up and uses it when you ask for a diagram.

Do them in that order. Everything below runs in **Terminal on your Mac** (not in this chat) — open Terminal and `cd` into the project first:

```bash
cd ~/Desktop/projects/my-products/Build-10x-Version/design-digram/diagram-design
```

---

## 0. One-time cleanup

While building this I tested some git commands in my sandbox and it left behind a broken, empty `.git` folder in your project (harmless, but git will complain if you don't clear it first). Remove it before starting:

```bash
rm -rf .git
```

---

## Part A — Push to GitHub

### A1. Prerequisites

- **Git installed.** Check with `git --version`. If missing, install via `xcode-select --install` (Mac) or [git-scm.com](https://git-scm.com/downloads).
- **A GitHub account.** If you don't have one, sign up at [github.com/join](https://github.com/join) — free.
- **Git knows who you are** (skip if you've committed before):
  ```bash
  git config --global user.name "Your Name"
  git config --global user.email "you@example.com"
  ```

### A2. Create the repository on GitHub

1. Go to **[github.com/new](https://github.com/new)** in your browser (sign in first if needed).
2. **Repository name**: `diagram-design` (or anything you want — `diagram-design-toolkit`, `my-diagrams`, etc.)
3. **Description** (optional): `32 editorial diagram types as self-contained HTML + SVG, brand-matched from your website.`
4. **Public or Private**: your call. Public if you want to share it or use it as a Claude Code plugin others can install; Private if it's just for you.
5. **Leave every checkbox unchecked** — don't add a README, .gitignore, or license from GitHub's UI. You already have all three locally, and letting GitHub create its own would conflict with pushing your existing files.
6. Click **Create repository**.
7. GitHub shows you a page with a URL like `https://github.com/YOUR_USERNAME/diagram-design.git` — keep that page open, you need the URL in the next step.

### A3. Connect your local folder and push

Back in Terminal, still inside the `diagram-design` folder:

```bash
git init
git add -A
git commit -m "Initial commit: diagram-design skill, 32 types"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/diagram-design.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username (and the repo name if you called it something else).

**On `git push`, one of two things happens:**

- **A browser window pops up** asking you to authorize Git/GitHub — click "Authorize," done. (This is the normal flow on a modern Mac with Git's built-in credential manager.)
- **Terminal asks for a username and password** — for the password, GitHub no longer accepts your account password here. You need a **Personal Access Token** instead:
  1. Go to [github.com/settings/tokens](https://github.com/settings/tokens) → **Generate new token** → **Generate new token (classic)**.
  2. Give it a name (`diagram-design-push`), check the **`repo`** scope, click **Generate token**.
  3. Copy the token (you only see it once) and paste it as the "password" when Terminal prompts you. Your username is your GitHub username as usual.

### A4. Verify

Refresh the GitHub repo page in your browser — you should see all the files (`SKILL.md`, `README.md`, `assets/`, `references/`, `scripts/`, etc.). That's it, it's pushed.

From now on, after making changes:

```bash
git add -A
git commit -m "describe what changed"
git push
```

---

## Part B — Install it as your Claude Code skill

This is the step that actually makes Claude use it. Two options — pick one.

### Option 1 — Symlink (recommended: edits stay live)

```bash
mkdir -p ~/.claude/skills
ln -s ~/Desktop/projects/my-products/Build-10x-Version/design-digram/diagram-design/skills/diagram-design ~/.claude/skills/diagram-design
```

This points Claude Code at the real files in your project folder — future edits to `style-guide.md`, new types you scaffold with `new-type.js`, etc. show up immediately, no reinstall needed.

### Option 2 — Copy (simpler, but edits don't sync back)

```bash
mkdir -p ~/.claude/skills
cp -r ~/Desktop/projects/my-products/Build-10x-Version/design-digram/diagram-design/skills/diagram-design ~/.claude/skills/diagram-design
```

### Then restart Claude Code

Quit and reopen Claude Code (or start a new Cowork session). Test it by asking:

> "Make me an architecture diagram of a simple web app: frontend, backend, database."

If it works, the skill is installed. If Claude doesn't seem to pick it up, check `~/.claude/skills/diagram-design/SKILL.md` actually exists and isn't empty.

---

## Part C — (Optional) Make it installable as a plugin

Useful if you want teammates (or anyone) to install it with one command instead of manually symlinking. You already have the two files this needs: `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`.

`.claude-plugin/marketplace.json` already lists you as the owner — edit `.claude-plugin/marketplace.json` if you'd rather use a different display name or your GitHub handle, then commit and push that change.

Once it's pushed to GitHub (Part A), anyone (including you, on another machine) installs it with:

```
/plugin marketplace add YOUR_USERNAME/diagram-design
/plugin install diagram-design@diagram-design
```

typed directly into Claude Code. No symlinking, no cloning by hand.

---

## Part D — (Optional) Polish before sharing publicly

If you're making the repo public and want it to look good to other people:

- **Add topics** on the GitHub repo page (gear icon next to "About") — e.g. `claude-code`, `svg`, `diagrams`, `design-system`.
- **Add a couple of screenshots** to the README — open a few files from `assets/` in a browser, screenshot them, drop the images in a `docs/screenshots/` folder, and reference them in `README.md`.

None of this is required for the skill to work — it only matters if you want the repo itself to be a good public-facing project.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `fatal: not a git repository` | You're not `cd`'d into the right folder — run the `cd` command from the top of this guide first. |
| `fatal: Unable to create '.git/index.lock': File exists` | Run `rm -f .git/index.lock` then retry. (This is the leftover from step 0 if you skipped it.) |
| `remote origin already exists` | You already ran `git remote add origin` once — run `git remote set-url origin https://github.com/YOUR_USERNAME/diagram-design.git` instead. |
| `git push` asks for password and rejects it | GitHub needs a Personal Access Token, not your account password — see A3 above. |
| `Support for password authentication was removed` | Same as above — use a token or let the browser-auth popup handle it. |
| Claude doesn't seem to use the skill after install | Confirm the symlink target is correct: `ls -la ~/.claude/skills/diagram-design` should show it pointing at your project's `skills/diagram-design` folder. Fully restart Claude Code (quit, not just close the window). |
| Want to rename the GitHub repo later | GitHub Settings → rename — old URLs redirect automatically, no need to re-clone. |
