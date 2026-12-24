# CLAUDE.md

This repository is exclusively for **general social media posts** across Vineforce and Vineforce Teams.

## Brand-Specific Social Media Skills (Mandatory)
Always load and follow the matching skill for the brand you are creating posts for—**never mix branding, URLs, emails, or visual themes across projects**:
- **Vineforce Teams:** `.claude/skills/vineforce-teams-social-media/SKILL.md`
- **Vineforce:** `.claude/skills/vineforce-social-media/SKILL.md`

## Workflow Instructions
- Always read and follow `docs/social-workflow.md`, `social-media-topics.md`, `.claude/rules/creative-design.md`, and `templates/post-template.md`.
- **Execution order:** Check `social-media-topics.md` (`Status: planned`) first → research upcoming festivals/occasions for the target week → check `index/social-index.json` + open PRs + current week's posts to prevent repetition → generate remaining posts up to **exactly 7 posts per week** (prioritizing Vineforce Teams).
- Save each post's complete content and creative image together under:
  `posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md` and `creative.png`.
- If a genuine screenshot/photo is not already supplied, generate `creative.png` using:
  `npm install --no-audit --no-fund && node scripts/create-creative.mjs --post posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md`
- Always include all supported `target_platforms` (`linkedin`, `x`, `facebook`, `threads`, `bluesky`, `mastodon`) with a tailored caption for each (never omit `bluesky` or `x`).
- Use `target_accounts: [PROJECT]` and `publish_mode: direct` unless a specific future date/time is requested (`publish_mode: scheduled` + `scheduled_at`).
- Use sequential stacked branches (`origin/main` → `social/<YYYY-MM-DD>-1-<slug>` → ... → `social/<YYYY-MM-DD>-7-<slug>`) and open 1 ready-for-review PR per post.
- Run `node scripts/validate-posts.mjs` before committing and pushing each branch.
