# CLAUDE.md

This repository is exclusively for **general social media posts**.

## Workflow Instructions
- Always read and follow `docs/social-workflow.md` and `templates/post-template.md`.
- Check `index/social-index.json` before generating new posts to avoid repeating recent topics.
- Classify each post using caption, hashtags, and creative image into one of the 6 allowed categories:
  `vineforce`, `vineforce-teams`, `job`, `educational`, `festival`, `promotional`.
- Save each post's complete content and creative image together under:
  `posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md` (and `creative.png` when applicable).
- Default to `publish_mode: direct` unless a specific future date/time is requested (`publish_mode: scheduled` + `scheduled_at`).
- Use sequential stacked branches (`origin/main` → `social/<YYYY-MM-DD>-1-<slug>` → `social/<YYYY-MM-DD>-2-<slug>` → ...) and open 1 ready-for-review PR per post.
- Run `node scripts/validate-posts.mjs` before committing and pushing each branch.
