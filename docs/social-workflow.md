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

1. **Manual Topic File Verification (`social-media-topics.md`):**
   - Read `social-media-topics.md` first.
   - Claim any rows with `Status: planned` (prioritizing rows whose `Date` falls in the upcoming 7-day target week, ordered `High` → `Medium` → `Low`), up to `7` total posts.
   - Follow the exact topic, brand, category, and caption/specific instructions written in that row.
   - On that post's PR branch, update the row's `Status` from `planned` to `PR-created`.

2. **Upcoming Festival & Special Occasion Verification:**
   - Research upcoming festivals, holidays, and important occasions online for the upcoming 7-day target week (for example, New Year, Republic Day, Diwali, Christmas).
   - If a festival or special occasion falls in the target week (and is not already covered by a manual row in Step 1), create a dedicated festival post for Vineforce and/or Vineforce Teams (`category: festival`).
   - Count festival posts toward the **7** weekly posts (for example: `1 festival + 6 regular = 7 total`).

3. **Weekly Topic Repetition Prevention:**
   - Check `index/social-index.json`, open PRs (`gh pr list --state open`), remote branches (`git ls-remote --heads origin "refs/heads/social/*"`), and all posts already selected for the current week.
   - **Duplicate-run guard:** If remote branches for today's UTC run date (`refs/heads/social/<YYYY-MM-DD>-*`) already exist, stop and report that today's batch already exists.
   - Never repeat the same feature, topic, or content angle within the same week (for example, if an Idle Detection post is already created/queued this week, do not create another Idle Detection post that week).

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

6. **Sequential Stacked Branching (`origin/main` → Branch 1 → ... → Branch 7):**
   - Never push directly to `main`, and never merge, approve, or force-push PRs.
   - Branch `i` (`social/<YYYY-MM-DD>-<i>-<slug>`) is cut from `origin/main` (for `i = 1`) or Branch `i - 1` (for `i > 1`).
   - Run `node scripts/sync-post-details.mjs` and `node scripts/validate-posts.mjs` on each branch, commit once, push, and open a ready-for-review PR targeting `main` (for `i > 1`, note `"Depends on #<prev>; merge after it"`).
   - Human reviewers merge **PR #1 → ... → PR #7** in order using **Create a merge commit**.
