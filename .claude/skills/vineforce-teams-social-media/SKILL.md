---
name: vineforce-teams-social-media
description: Vineforce Teams Social Media Skills — independent content, keyword/hashtag research, realistic product visual guidelines, and multi-platform publishing workflow for Vineforce Teams.
---

# Vineforce Teams Social Media Skills

> **Strict Brand Isolation:** This skill applies **exclusively** to **Vineforce Teams** (`category: vineforce-teams`). Never mix Vineforce corporate/agency messaging or Kinsmen Corporate Services content, colors, logos, or URLs into Vineforce Teams posts.

---

## 1. Verified Brand Identity & Mandatory Caption Elements

- **Product Name:** Vineforce Teams
- **Official URL (verify live HTTP 200 before publishing):** `https://www.vineforce.net/teams` *(Note: official domain is `.net`, not `.com`—always verify before publishing)*
- **Business Email:** `info@vineforce.net` (general/product inquiries) or `sales@vineforce.net` (demos/pricing)
- **Voice & Tone:** Natural, conversational, practical, and engaging. Avoid stiff corporate jargon or overly formal phrasing. Speak directly to operations managers, team leads, HR/IT admins, and hybrid/remote teams.
- **Every Caption Must Include:**
  1. A clear, relatable hook (problem → workflow solution → outcome).
  2. Natural product keywords (without keyword stuffing).
  3. The verified Vineforce Teams URL: `https://www.vineforce.net/teams`.
  4. A relevant business email (`info@vineforce.net` or `sales@vineforce.net`).
  5. Researched, trending, topic-matched hashtags.

---

## 2. Target Social Media Platforms (5–10 Channels)

Research and tailor content per platform (never copy-paste identical text across all channels):

| Priority | Platform | Content Focus & Format | Length / Style |
| :--- | :--- | :--- | :--- |
| 1 | **LinkedIn** (Company + Team Leads) | Workflow breakdowns, productivity ROI, feature spotlights, team polls | 150–300 words, scannable line breaks, 3–5 hashtags |
| 2 | **X (Twitter)** | Crisp product tips, 1-stat hooks, quick feature threads | `<= 280` chars, 1–2 targeted hashtags |
| 3 | **Facebook** | Team culture + remote/hybrid productivity stories, demo CTAs | Conversational 80–180 words, 2–4 hashtags |
| 4 | **Threads** | Relatable day-in-the-life team management observations | `<= 500` chars, conversational, 1–2 hashtags |
| 5 | **Bluesky** | Clean, no-fluff product tips for tech/SaaS builders | `<= 300` chars, 1–2 hashtags |
| 6 | **Mastodon** | Privacy-friendly, open-productivity & remote-work tips | `<= 500` chars, 2–4 hashtags |
| 7 | **Instagram** *(visual)* | Carousel/infographic feature cards & short reels | Visual-first caption, 5–8 niche + broad hashtags |
| 8 | **YouTube Shorts / Community** | 30–60s real product walkthrough clips & polls | Actionable hook + link in description |

---

## 3. Keyword & Hashtag Research Protocol (Before Writing)

1. **Keyword Research:** Identify 2–3 high-intent terms relevant to the post angle (e.g., *employee time tracking*, *hybrid team management*, *task tracking software*, *automated timesheets*, *remote team productivity*).
2. **Competitor & Industry Leader Check:** Review what leading SaaS productivity brands (e.g., Hubstaff, Time Doctor, ClickUp, Asana, ActivTrak) are discussing and which hashtags get real engagement.
3. **Hashtag Mix (No Spam/Repetition):**
   - **Niche/Product:** `#VineforceTeams`, `#EmployeeTimeTracking`, `#HybridWorkTools`
   - **Industry:** `#TeamProductivity`, `#RemoteWork`, `#ProjectManagement`, `#WorkforceManagement`
   - **Broad/Trending:** `#SaaS`, `#FutureOfWork`, `#WorkplaceProductivity`
   - Rotate hashtag sets across posts—never paste the exact same block on every post.

---

## 4. Visual & Image Design Guidelines (Vineforce Teams Theme)

- **Visual Identity:** Distinct **Vineforce Teams** SaaS product theme—clean light/slate UI surfaces, crisp indigo/blue product accents, modern sans-serif typography, and uncluttered layouts. Keep it visually distinct from Vineforce (enterprise IT/cloud) and Kinsmen (corporate/legal/CA).
- **No Obvious AI-Generated Look:** Avoid generic AI-style glowing brains, robotic hands, or stock-looking 3D clutter.
- **Original Screenshots & Genuine Assets:** Use real Vineforce Teams UI screenshots, clean feature callout cards, or real-world hybrid-team workspace photography with the unmodified `Vineforce-Teams-Logo` placed cleanly in a corner.
- **Platform-Appropriate Dimensions:**
  - LinkedIn / X / Facebook / Threads / Bluesky: `1200x628` or `1600x900` (16:9 / 1.91:1)
  - Instagram / Square Feed: `1080x1080` (1:1) or `1080x1350` (4:5)
- **Storage:** Save the creative alongside `post.md` as `creative.png` (or `.jpg`/`.webp`) inside `posts/vineforce-teams/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/`.

---

## 5. GitHub & Buffer Workflow

- Save every post bundle to `posts/vineforce-teams/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md` using `templates/post-template.md`.
- Set `category: vineforce-teams`, `target_accounts: [PROJECT]`, and `publish_mode: direct` (or `scheduled` with `scheduled_at` when timed).
- Open sequential stacked PRs targeting `main` and run `node scripts/validate-posts.mjs` before pushing.

---

## 6. Continuous Optimization Loop

Act as a Digital Marketing & Social Media Expert—never repeat the exact same formula blindly:
- Track which hooks (question, stat, mini-story, feature demo) and formats (screenshot vs. comparison card) earn higher clicks/engagement in `index/social-index.json`.
- Refresh keyword pools, competitor benchmarks, and trending hashtags monthly.
- Refine caption structure and CTA placement based on real platform performance.
