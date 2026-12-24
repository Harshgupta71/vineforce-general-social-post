# General Social Media Post Workflow

Use this workflow when asked to create scheduled or manual general social media post PRs in `Vineforce/vineforce-general-social-post` (do **not** create blog posts here).

## Configuration
- **`POSTS_PER_RUN`: `3`** — Number of general social media posts to generate per scheduled run across distinct categories.

## Brand Skills & Design Rules (Mandatory)
Before drafting, read:
- `.claude/rules/creative-design.md`
- The matching brand skill for each post's brand (never mix branding across projects):
  - **Vineforce Teams:** `.claude/skills/vineforce-teams-social-media/SKILL.md`
  - **Vineforce:** `.claude/skills/vineforce-social-media/SKILL.md`
  - **Kingsmen:** `.claude/skills/kingsmen-social-media/SKILL.md`

## Categories & Bundle Format
Pick distinct categories across `vineforce`, `vineforce-teams`, `kingsmen`, `job`, `educational`, `festival`, and `promotional`.

Store each post's complete content and creative image together:
```text
posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/
├── post.md          # Complete metadata, headline, description, CTA, hashtags & captions
└── creative.png     # Branded creative image
```

If a genuine screenshot/photo is not supplied, generate `creative.png` using:
```bash
npm install --no-audit --no-fund && node scripts/create-creative.mjs --post posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md
```

## Strict Rules
1. **Never push directly to `main`.** Every new post must go through a Pull Request.
2. **Never merge, approve, or force-push PRs.** A human reviews and merges PRs in order.
3. **Avoid repetitive content & duplicate runs:** Read `index/social-index.json`, open PRs (`gh pr list --state open`), and remote branches (`git ls-remote --heads origin "refs/heads/social/*"`) before creating posts.
4. **Required post fields (from `templates/post-template.md`):**
   - `target_accounts: [PROJECT]`
   - `target_platforms`: include all 6 platforms (`linkedin`, `x`, `facebook`, `threads`, `bluesky`, `mastodon`) with a tailored caption for each (never omit `bluesky` or `x`)
   - `publish_mode: direct` (unless a specific future `scheduled_at` UTC time is requested)
   - `headline`, `description`, `cta`, `hashtags`, `media: ["./creative.png"]`

## Sequential Stacked Branching (`POSTS_PER_RUN = 3`)
1. Run `git fetch origin`.
2. Branch 1 (`social/<YYYY-MM-DD>-1-<slug>`) is cut from `origin/main` → add Post 1 bundle (`post.md` + `creative.png`) → run `node scripts/validate-posts.mjs` → commit once → push → open **PR #1** targeting `main`.
3. Branch 2 (`social/<YYYY-MM-DD>-2-<slug>`) is cut from **Branch 1** → add Post 2 bundle → validate → commit → push → open **PR #2** targeting `main` (*"Depends on PR #1; merge after it"*).
4. Branch 3 (`social/<YYYY-MM-DD>-3-<slug>`) is cut from **Branch 2** → add Post 3 bundle → validate → commit → push → open **PR #3** targeting `main` (*"Depends on PR #2; merge after it"*).
5. Human reviewers merge **PR #1 → PR #2 → PR #3** one by one using **Create a merge commit**.
