# CLAUDE.md

This repository is exclusively for **general social media posts** across three strictly separated brands.

## Brand-Specific Social Media Skills (Mandatory)
Always load and follow the matching skill for the brand you are creating posts for—**never mix branding, URLs, emails, or visual themes across projects**:
- **Vineforce Teams:** `.claude/skills/vineforce-teams-social-media/SKILL.md`
- **Vineforce:** `.claude/skills/vineforce-social-media/SKILL.md`
- **Kingsmen:** `.claude/skills/kingsmen-social-media/SKILL.md`

## Workflow Instructions
- Always read and follow `.claude/rules/creative-design.md`, `docs/social-workflow.md`, and `templates/post-template.md`.
- Check `index/social-index.json` before generating new posts to avoid repeating recent topics.
- Save each post's complete content and creative image together under:
  `posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md` and `creative.png`.
- If a genuine screenshot/photo is not already supplied, generate `creative.png` using:
  `npm install --no-audit --no-fund && node scripts/create-creative.mjs --post posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md`
- Always include all supported `target_platforms` (`linkedin`, `x`, `facebook`, `threads`, `bluesky`, `mastodon`) with a tailored caption for each (never omit `bluesky` or `x`).
- Use `target_accounts: [PROJECT]` and `publish_mode: direct` unless a specific future date/time is requested (`publish_mode: scheduled` + `scheduled_at`).
- Use sequential stacked branches (`origin/main` → `social/<YYYY-MM-DD>-1-<slug>` → `social/<YYYY-MM-DD>-2-<slug>` → ...) and open 1 ready-for-review PR per post.
- Run `node scripts/validate-posts.mjs` before committing and pushing each branch.
