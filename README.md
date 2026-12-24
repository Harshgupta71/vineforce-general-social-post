# Vineforce General Social Media Hub (`vineforce-general-social-post`)

Centralized GitHub-based content management, category archive, PR approval, and automated Buffer publishing system for **general social media posts** across **LinkedIn, X, Facebook, Threads, Bluesky, and Mastodon**.

---

## Task 1 – Repository Structure & Setup

- **Runtime:** Node.js `>=22` (zero external npm dependencies; uses native `fetch` and `fs`).
- **Common Commands:**

| Command | Purpose |
| :--- | :--- |
| `node scripts/sync-post-details.mjs` | Automatically update each month's `post-details.md` table |
| `node scripts/validate-posts.mjs` | Validate post paths, date folders, `post-details.md`, media files, and character limits |
| `node scripts/create-creative.mjs --post <path>` | Generate a branded `creative.png` embedding the official unmodified logo (`npm install` required once) |
| `node scripts/publish-social-posts.mjs --dry-run` | Preview pending posts and captions without calling Buffer |
| `node scripts/publish-social-posts.mjs --verify-buffer` | Verify configured Buffer accounts and connected channels |
| `node scripts/publish-social-posts.mjs --post <path>` | Manually publish or retry a specific `post.md` file |

- **Directory Layout:**

```text
vineforce-general-social-post/
├── social-media-skills/
│   ├── copywriting.md              # Captions, hooks, tone of voice & CTAs
│   ├── banner-design.md            # Banner design, branding, colours & image rules
│   ├── platform-guidelines.md      # Platform-specific formatting & dimensions
│   └── hashtag-guidelines.md       # Hashtag & keyword research guidelines
├── .github/workflows/
│   ├── validate-pr.yml             # PR validation gate
│   └── publish-social-post.yml     # Automated Buffer publishing on merge to main
├── docs/social-workflow.md         # Claude & single weekly PR workflow rules
├── index/
│   ├── social-index.json           # Machine-readable master index & dedup log
│   └── SOCIAL-INDEX.md             # Human-readable master status table
├── social-media-posts/
│   └── <YYYY>/
│       └── <MMMM>/
│           ├── <DD-MM-YYYY>/
│           │   ├── post-content.md
│           │   └── <DD-MM-YYYY>.png
│           └── post-details.md
├── scripts/
│   ├── lib/buffer.mjs              # Multi-account Buffer GraphQL client
│   ├── lib/common.mjs              # Frontmatter parser, media URL resolver & retry helpers
│   ├── create-creative.mjs         # Branded <DD-MM-YYYY>.png banner generator
│   ├── publish-social-posts.mjs    # Buffer publishing & index/status updater
│   ├── sync-post-details.mjs       # Monthly post-details.md table generator
│   └── validate-posts.mjs          # PR validation script
├── templates/post-template.md      # Standard post bundle template
├── social-media-topics.md          # Manual weekly topics & custom instructions table
└── CLAUDE.md                       # Claude instructions
```

---

## Task 2 – Year/Month Date-Based Storage & `post-details.md`

Every post is stored by its scheduled publishing date (`DD-MM-YYYY`) inside `social-media-posts/<YYYY>/<MMMM>/`:

```text
social-media-posts/
├── 2026/December/
│   ├── 28-12-2026/
│   │   ├── post-content.md
│   │   └── 28-12-2026.png
│   └── post-details.md
└── 2027/January/
    ├── 01-01-2027/
    │   ├── post-content.md
    │   └── 01-01-2027.png
    └── post-details.md
```

- **Monthly `post-details.md`:** Maintained automatically via `node scripts/sync-post-details.mjs` with columns `S. No. | Post Date | Post Name | Banner Name | Post Type | Publishing Time` (keeping `Post Name` and date-based `Banner Name` separate with zero duplicate dates).

| Category | Scope |
| :--- | :--- |
| `vineforce` | Company updates, milestones, culture, announcements |
| `vineforce-teams` | Vineforce Teams product features, workflows, tips |
| `job` | Job openings, hiring campaigns, career posts |
| `educational` | How-to guides, industry insights, educational posts |
| `festival` | Holiday, cultural, and seasonal greetings |
| `promotional` | Campaigns, product launches, demo/offer CTAs |

**Hybrid Classification (AI Context + Validation Guardrails):**
1. Claude classifies each post using **post content + hashtags + creative image** into one primary `category` (and optional `subcategory`).
2. `scripts/validate-posts.mjs` verifies that the frontmatter `category` matches the folder path and that referenced local `media` files exist.

---

## Task 3 – Claude Content Generation & Single Weekly PR Workflow

- **Weekly Execution Order (Exact 7 Posts/Week):**
  1. **Weekly Festival Check (First Priority):** Researches upcoming 7-day festivals/occasions and adds festival posts (counted toward the 7-post weekly total).
  2. **Manual Topics (`social-media-topics.md`):** Uses all `Status: planned` manual rows for the target week (ordered `High → Medium → Low`).
  3. **Weekly Topic & Intent Repetition Check:** Inspects `index/social-index.json`, open PRs, and current week's topics so no topic or content intent is repeated within the same week.
  4. **Brand-Weighted Generation:** Fills remaining slots up to **exactly 7 posts** following `social-media-skills/` (`copywriting.md`, `banner-design.md`, `platform-guidelines.md`, `hashtag-guidelines.md`), prioritizing **Vineforce Teams** with occasional **Vineforce** updates.
- **Single Weekly Branch & Single PR (`N = 7` Posts in 1 PR):**
  - Cut **one branch** (`social/<YYYY-MM-DD>-weekly-posts`) from `origin/main` containing all 7 date-wise post folders (`post-content.md` + `<DD-MM-YYYY>.png`) and the updated monthly `post-details.md`.
  - Open **one Pull Request** targeting `main` with all 7 post dates and post names listed clearly in the PR description.
- **Approval & Merge:** Review and approve that **one PR** to approve all 7 weekly posts together. Once merged to `main`, all 7 posts enter the approved content on `main`.

---

## Task 4 – Single-Variable Project Selection & Buffer Publishing

You can switch between projects by changing **only ONE GitHub Variable (`ACTIVE_PROJECT`)** (or by passing `project` in `workflow_dispatch`):

| `ACTIVE_PROJECT` Value | Buffer Tokens Used Automatically | Posts Published |
| :--- | :--- | :--- |
| `VINEFORCE` | `BUFFER_ACCESS_TOKEN_VINEFORCE_1`, `BUFFER_ACCESS_TOKEN_VINEFORCE_2` | `posts/vineforce/...` only |
| `VINEFORCE_TEAMS` | `BUFFER_ACCESS_TOKEN_VINEFORCE_TEAMS_1`, `BUFFER_ACCESS_TOKEN_VINEFORCE_TEAMS_2` | `posts/vineforce-teams/...` only |
| `DEFAULT` *(fallback)* | `BUFFER_ACCESS_TOKEN` (or `vars.BUFFER_ACCOUNTS`) | All pending posts |

**How to switch projects (1 variable change):**
1. Open **Settings → Secrets and variables → Actions → Variables** on `Vineforce/vineforce-general-social-post`.
2. Edit **`ACTIVE_PROJECT`** and set it to `VINEFORCE` or `VINEFORCE_TEAMS`.
3. Every post with `target_accounts: [PROJECT]` automatically routes **only** to that project's Buffer tokens—other projects' posts are skipped so cross-project leaks never happen.

**Adding future projects without editing the workflow:**
- Set Actions Variable **`PROJECT_ACCOUNTS_MAP`** to JSON, e.g. `{"NEW_BRAND":["NEW_BRAND_1","NEW_BRAND_2"]}`, add the matching `BUFFER_ACCESS_TOKEN_<NAME>` secrets, and set `ACTIVE_PROJECT` to `NEW_BRAND`.

- **Workflows:**
  - `.github/workflows/validate-pr.yml` runs `node scripts/validate-posts.mjs` on every PR targeting `main`.
  - `.github/workflows/publish-social-post.yml` runs on `push` to `main` (`posts/**`) and `workflow_dispatch` (`project`, `post_path`, `verify_only`, `dry_run`).
- **Publishing Modes:**
  - **`publish_mode: direct` (Default):** Publishes immediately via Buffer (`mode: shareNow`) to avoid Buffer queue/slot limits.
  - **`publish_mode: scheduled` (Optional):** Uses `mode: customScheduled` with `dueAt: <scheduled_at>` (ISO-8601 UTC timestamp).
- **Media Resolution:** Relative paths like `./creative.png` in `media` are automatically converted to `https://raw.githubusercontent.com/Vineforce/vineforce-general-social-post/main/...` for Buffer's `assets.images` API.
- **Configured Variables & Secrets (`Settings → Secrets and variables → Actions`):**

| Type | Name | Purpose |
| :--- | :--- | :--- |
| **Variable** | `ACTIVE_PROJECT` | Single switch variable: `VINEFORCE`, `VINEFORCE_TEAMS`, or `DEFAULT` |
| **Variable** | `PROJECT_ACCOUNTS_MAP` | *(Optional)* JSON map to add future projects without editing workflow YAML |
| **Secret** | `BUFFER_ACCESS_TOKEN_VINEFORCE_1` / `_2` | Buffer API tokens for `VINEFORCE` |
| **Secret** | `BUFFER_ACCESS_TOKEN` | Buffer API token for `DEFAULT` |
| **Secret** | `BUFFER_PROFILE_IDS_<NAME>` | *(Optional)* Comma-separated channel ID filters per account |

---

## Task 5 – Status Tracking, Error Handling & Duplicate Prevention

- **GitHub Backup First:** Every post and creative is committed under `posts/` before Buffer is called.
- **Per-Platform Persistence:** After each platform publishes, `scripts/publish-social-posts.mjs` updates `index/social-index.json`, `index/SOCIAL-INDEX.md`, and the post's frontmatter `status` (`published`, `partial`, or `failed`).
- **Duplicate Prevention:** Before calling Buffer for any `(post, account, platform)`, the script checks `index/social-index.json` and skips any combination already marked `posted`.
- **Retries & Security:** Transient HTTP 429/5xx errors are retried with exponential backoff (`scripts/lib/common.mjs`), 4xx errors fail fast, and Bearer tokens are redacted from all logs.
