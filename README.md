# vineforce-general-social-post

Central archive and publishing repository for all Vineforce social media posts across **LinkedIn, X, Facebook, Threads, Bluesky, and Mastodon**.

---

## Directory Structure

```text
├── index/
│   ├── social-index.json     # Machine-readable master index
│   └── SOCIAL-INDEX.md       # Auto-generated master table of all posts
├── templates/
│   └── post-template.md      # Template for Claude / manual general social posts
└── posts/
    ├── vineforce/            # Vineforce company & blog.vineforce.net posts
    ├── vineforce-teams/      # Vineforce Teams product & blog posts
    ├── job/                  # Hiring, open roles, and career posts
    └── festival/             # Holiday, festival, and cultural greetings
```

---

## What Changed (Current Setup)

1. **Blog Repos → Archive Sync (Active):**
   - `Vineforce/vineforce-website-new` (`.github/workflows/social-share-blog.yml`) posts new Teams blogs via Buffer and automatically saves the captions + statuses into `posts/vineforce-teams/YYYY/YYYY-MM/`.
   - `Vineforce/blogs-website` (`.github/workflows/social-share-blog.yml`) posts new Vineforce blogs via Buffer and automatically saves the captions + statuses into `posts/vineforce/YYYY/YYYY-MM/`.
   - Both update `index/social-index.json` and `index/SOCIAL-INDEX.md` using the `SOCIAL_POSTS_REPO_TOKEN` secret.

2. **General Social Posts (`job`, `festival`, `vineforce`, `vineforce-teams`):**
   - Stored in `posts/<category>/YYYY/YYYY-MM/YYYY-MM-DD-<slug>.md` using `templates/post-template.md`.

---

## Claude Workflow: Creating Posts with 3 Stacked PRs

When Claude creates general social posts (3 posts per batch), it follows the same **sequential stacked branching** pattern used in the blog repos:

1. **Never push directly to `main`.**
2. **Create 3 stacked branches (`N = 3` posts per batch):**
   - **Branch 1** (`social/<YYYY-MM-DD>-1-<slug>`): branched from `origin/main` → contains **Post 1** → open **PR #1** targeting `main`.
   - **Branch 2** (`social/<YYYY-MM-DD>-2-<slug>`): branched from **Branch 1** → contains **Post 2** → open **PR #2** targeting `main` (*"Depends on PR #1; merge after it"*).
   - **Branch 3** (`social/<YYYY-MM-DD>-3-<slug>`): branched from **Branch 2** → contains **Post 3** → open **PR #3** targeting `main` (*"Depends on PR #2; merge after it"*).
3. **Review & Merge in Order:**
   - Merge **PR #1 → PR #2 → PR #3** one by one using **Create a merge commit** (not squash), so each subsequent PR automatically shrinks to only its own post without merge conflicts.

---

## Publishing Flow (PR Merge → Buffer Scheduling)

- **For Blog Posts (already live):**
  - Merge blog PR in `blogs-website` or `vineforce-website-new` → GitHub Actions posts via Buffer → archives captions here automatically.
- **For General Social Posts (`job`, `festival`, etc.):**
  - Claude opens 3 stacked PRs in this repo → you review & merge each PR to `main` → GitHub Actions sends the post captions to Buffer for scheduling and updates `index/social-index.json` + `index/SOCIAL-INDEX.md`.
  - *(Setup needed to enable Buffer on merge in this repo: add `BUFFER_ACCESS_TOKEN` in this repo's Actions Secrets and add a `.github/workflows/publish-social-post.yml` workflow.)*
