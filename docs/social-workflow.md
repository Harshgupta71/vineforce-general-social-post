# General Social Media Post Workflow

Use this workflow when asked to create scheduled or manual general social media post PRs in `Vineforce/vineforce-general-social-post`.

## Configuration
- **`POSTS_PER_RUN`: `7`** — Exact total number of general social media posts to generate per weekly run (including manual topics and festival posts). Never generate more than 7 posts in a week.
- **Brand Mix:** Prioritize **Vineforce Teams** (`vineforce-teams`) content; include **Vineforce** (`vineforce`, `job`, etc.) company posts occasionally at a lower frequency.

## Social Media Skills (Mandatory — Read Before Generating Any Post)
Before drafting any post or creative, read and follow **all four** files in `social-media-skills/`:
- `social-media-skills/copywriting.md` — Captions, hooks, tone of voice, brand details, and CTAs
- `social-media-skills/banner-design.md` — Creative design, layouts, branding, colours, and image rules
- `social-media-skills/platform-guidelines.md` — Platform-specific lengths, formatting, and dimensions
- `social-media-skills/hashtag-guidelines.md` — Keyword/hashtag research, tiers, and limits

Never mix branding, URLs, or visual themes between **Vineforce Teams** and **Vineforce**.

---

## Required Scheduler Execution Order (Exact Sequence)

Every weekly scheduler run **must** follow these steps in order:

1. **Weekly Festival & Special Occasion Check (First Priority):**
   - Research upcoming festivals, holidays, and important occasions online for the upcoming 7-day target week (for example: 1 January – New Year's Day, 13 January – Makar Sankranti, 26 January – India's Republic Day, Diwali, Christmas).
   - If a festival or special occasion falls in the target week, create a dedicated festival post for Vineforce and/or Vineforce Teams (`category: festival`).
   - Count festival posts toward the **7** weekly posts (for example: `1 festival + 6 regular = 7 total`).

2. **Manual Topic File Verification (`social-media-topics.md`):**
   - After checking festivals, read `social-media-topics.md`.
   - Use all manually provided rows with `Status: planned` whose `Date` falls in the upcoming 7-day target week (ordered `High` → `Medium` → `Low`) — never ignore or replace manually added topics.
   - Follow the exact topic, brand, category, and caption/specific instructions written in each row.
   - On that post's PR branch, update the row's `Status` from `planned` to `PR-created`.

3. **Weekly Topic & Content-Intent Repetition Prevention:**
   - Check `index/social-index.json`, open PRs (`gh pr list --state open`), remote branches (`git ls-remote --heads origin "refs/heads/social/*"`), and all posts already selected for the current week.
   - **Duplicate-run guard:** If a remote branch for today's UTC run date (`refs/heads/social/<YYYY-MM-DD>-weekly-posts` or `refs/heads/social/<YYYY-MM-DD>-*`) already exists, stop and report that this week's batch already exists.
   - Before generating each additional post, check:
     - Is the topic already covered this week?
     - Is the main purpose or search/content intent the same?
     - Are the captions and messaging communicating the same idea?
   - Different posts can cover the same broad subject (such as employee time tracking), **only if their intentions are different** (for example: Post 1 Informational – *Why employee time tracking matters*, Post 2 Buyer-focused – *What to check before choosing time tracking software*).
   - **Main rule:** No repeated topics or repeated content intentions within the same week.

4. **Generate Remaining Posts (Exact Weekly Total = 7):**
   - Fill `7 - (manual_count + festival_count)` remaining slots following `social-media-skills/` (`copywriting.md`, `banner-design.md`, `platform-guidelines.md`, `hashtag-guidelines.md`), prioritizing **Vineforce Teams** content with occasional **Vineforce** company updates.
   - Maintain variety across features, educational tips, promotional angles, and company/hiring updates.

5. **Draft Each Post Bundle (`social-media-posts/<YYYY>/<MMMM>/<DD-MM-YYYY>/`):**
   - Save each post under its scheduled publishing date folder (`DD-MM-YYYY`) inside the matching year and full month name (for example, `social-media-posts/2026/December/28-12-2026/` or `social-media-posts/2027/January/01-01-2027/`).
   - Create `post-content.md` from `templates/post-template.md` with:
     - `post_date: <DD-MM-YYYY>`, `publishing_time: "10:00 AM"`, `post_type` (`General Social Media` | `Festival Post` | `Educational Post` | `Promotional Post` | `Job Post`)
     - `target_accounts: [PROJECT]`
     - `target_platforms`: all 6 platforms (`linkedin`, `x`, `facebook`, `threads`, `bluesky`, `mastodon`) with a tailored caption for each (never omit `bluesky` or `x`)
     - `publish_mode: direct` (unless a specific future `scheduled_at` UTC time is requested)
     - `headline`, `description`, `cta`, `hashtags`, `media: ["./<DD-MM-YYYY>.png"]`
   - Generate the date-named banner `<DD-MM-YYYY>.png` (never use the post title as the banner filename):
     ```bash
     npm install --no-audit --no-fund && node scripts/create-creative.mjs --post social-media-posts/<YYYY>/<MMMM>/<DD-MM-YYYY>/post-content.md
     ```
   - Update that month's `social-media-posts/<YYYY>/<MMMM>/post-details.md` table automatically by running:
     ```bash
     node scripts/sync-post-details.mjs
     ```

6. **Single Weekly Branch & Single Pull Request (`origin/main` → 1 Weekly PR):**
   - Never push directly to `main`, and never merge, approve, or force-push PRs.
   - **Strictly one PR per week:** Do **not** create separate branches or separate PRs for individual posts.
   - Cut **one single branch** from `origin/main`: `social/<YYYY-MM-DD>-weekly-posts`.
   - Include all **7** generated date-wise post folders (`social-media-posts/<YYYY>/<MMMM>/<DD-MM-YYYY>/post-content.md` and `<DD-MM-YYYY>.png`), the updated monthly `post-details.md`, and any `social-media-topics.md` status updates in this single branch.
   - Run `node scripts/sync-post-details.mjs` and `node scripts/validate-posts.mjs` (must pass with 0 errors).
   - Commit once, push `social/<YYYY-MM-DD>-weekly-posts`, and open **one ready-for-review Pull Request** targeting `main`.
   - The PR description **must** clearly list all 7 post dates and post names (for example, in a summary table with `S. No. | Post Date | Post Name | Banner Name | Post Type`) so reviewers can review, approve, and merge all 7 posts together in one PR.
