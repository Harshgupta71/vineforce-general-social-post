# CLAUDE.md

This repository is exclusively for **general social media posts** across Vineforce and Vineforce Teams.

## Social Media Skills (Mandatory)
Always read and follow all four skill files in `social-media-skills/` before generating any post:
- `social-media-skills/copywriting.md`
- `social-media-skills/banner-design.md`
- `social-media-skills/platform-guidelines.md`
- `social-media-skills/hashtag-guidelines.md`

## Workflow Instructions
- Always read and follow `docs/social-workflow.md`, `social-media-topics.md`, and `templates/post-template.md`.
- **Execution order:** Research upcoming festivals/occasions for the target week **first priority** → check `social-media-topics.md` (`Status: planned`) and include all manual topics for that week → check `index/social-index.json` + open PRs + current week's posts to prevent **topic and content-intent repetition** → generate remaining posts up to **exactly 7 posts per week** (prioritizing Vineforce Teams).
- Save each post's complete content and date-named banner image together under:
  `social-media-posts/<YYYY>/<MMMM>/<DD-MM-YYYY>/post-content.md` and `<DD-MM-YYYY>.png`.
- If a genuine screenshot/photo is not already supplied, generate `<DD-MM-YYYY>.png` using:
  `npm install --no-audit --no-fund && node scripts/create-creative.mjs --post social-media-posts/<YYYY>/<MMMM>/<DD-MM-YYYY>/post-content.md`
- Always run `node scripts/sync-post-details.mjs` so each month's `post-details.md` table stays updated with `S. No. | Post Date | Post Name | Banner Name | Post Type | Publishing Time`.
- Always include all supported `target_platforms` (`linkedin`, `x`, `facebook`, `threads`, `bluesky`, `mastodon`) with a tailored caption for each (never omit `bluesky` or `x`).
- Use `target_accounts: [PROJECT]` and `publish_mode: direct` unless a specific future date/time is requested (`publish_mode: scheduled` + `scheduled_at`).
- Use **one single weekly branch** (`social/<YYYY-MM-DD>-weekly-posts`) cut from `origin/main` containing all **7** generated posts (their `post-content.md`, `<DD-MM-YYYY>.png`, and updated `post-details.md`), and open **one single ready-for-review PR** targeting `main` (never 7 separate PRs).
- In the PR description, clearly list all 7 post dates and post names for easy review.
- Run `node scripts/validate-posts.mjs` before committing and pushing each branch.
