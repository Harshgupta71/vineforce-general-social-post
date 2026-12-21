# General Social Media Post Workflow

This repository manages **general social media posts only** (company updates, product features, job announcements, educational content, festival/seasonal posts, and promotional campaigns).

## Categories & Classification

Every post is classified using caption context, hashtags, and creative image content into one primary category folder:
- `posts/vineforce/` — Vineforce company updates
- `posts/vineforce-teams/` — Vineforce Teams product features
- `posts/job/` — Job-related announcements
- `posts/educational/` — Educational and informational posts
- `posts/festival/` — Festival and seasonal posts
- `posts/promotional/` — Promotional and marketing campaigns

## Post Bundle Format

Store each post's complete content and creative image together:
```text
posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/
├── post.md          # Complete metadata, headline, description, CTA, hashtags & captions
└── creative.png     # Original post image / creative (optional)
```
*(Single-file `posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>.md` is also supported when there is no local image.)*

## Strict Rules

1. **Never push directly to `main`.** Every new post must go through a Pull Request.
2. **Never merge, approve, or force-push PRs** from automation. A human reviews and merges PRs in order.
3. **Avoid repetitive content:** Before creating posts, inspect `index/social-index.json` and open PRs (`gh pr list --state open`) to ensure no duplicate topics or angles.
4. **Always save in GitHub before publishing:** Both `post.md` and `creative.png` are backed up in `posts/` via PR first, and only merged posts enter Buffer.

## Sequential Stacked Branching (`N` Posts per Batch)

When generating `N` posts in one run (for example, `N = 3` or `N = 4`):
1. Run `git fetch origin`.
2. Branch 1 (`social/<YYYY-MM-DD>-1-<slug>`) is cut from `origin/main` → add Post 1 bundle → run `node scripts/validate-posts.mjs` → commit once → push → open **PR #1** targeting `main`.
3. Branch 2 (`social/<YYYY-MM-DD>-2-<slug>`) is cut from **Branch 1** → add Post 2 bundle → validate → commit → push → open **PR #2** targeting `main` (*"Depends on PR #1; merge after it"*).
4. Continue sequentially up to Branch `N` (`social/<YYYY-MM-DD>-N-<slug>`), each branched from `N - 1`.
5. Human reviewers merge **PR #1 → PR #2 → ... → PR #N** one by one using **Create a merge commit** (not squash), so each subsequent PR shrinks cleanly to its own diff.

## Publishing Modes

- **`publish_mode: direct` (Default):** On PR merge to `main`, GitHub Actions immediately publishes via Buffer (`shareNow`) to the configured `target_accounts` and `target_platforms`.
- **`publish_mode: scheduled` (Optional):** Set `scheduled_at` to an ISO-8601 UTC timestamp (e.g. `2026-12-25T09:00:00Z`) when a specific future time is required.
