# vineforce-general-social-post

Central archive of all social media posts published for Vineforce across LinkedIn, X, Facebook, Threads, Bluesky, and Mastodon.

## Directory Structure

```text
├── index/
│   ├── social-index.json     # Machine-readable master index
│   └── SOCIAL-INDEX.md       # Auto-generated master table of all posts
├── templates/
│   └── post-template.md      # Template for manual / Claude-scheduled posts
└── posts/
    ├── vineforce/            # Automated & general Vineforce company/blog posts
    ├── vineforce-teams/      # Automated & general Vineforce Teams posts
    ├── job/                  # Hiring, open roles, and career posts
    └── festival/             # Holiday, festival, and cultural greetings
```

## Automated Sync

- `Vineforce/vineforce-website-new` archives blog social posts into `posts/vineforce-teams/YYYY/YYYY-MM/`.
- `Vineforce/blogs-website` archives blog social posts into `posts/vineforce/YYYY/YYYY-MM/`.
- General posts (`job`, `festival`, etc.) follow `templates/post-template.md` and use `YYYY/YYYY-MM/YYYY-MM-DD-<slug>.md`.
