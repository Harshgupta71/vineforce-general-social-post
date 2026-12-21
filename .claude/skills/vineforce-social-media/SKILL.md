---
name: vineforce-social-media
description: Vineforce Social Media Skills — independent enterprise IT, software engineering, and company branding guidelines, keyword/hashtag research, and realistic visual standards for Vineforce.
---

# Vineforce Social Media Skills

> **Strict Brand Isolation:** This skill applies **exclusively** to **Vineforce** (`category: vineforce`, plus Vineforce-branded `job`, `educational`, `festival`, and `promotional` posts). Never mix Vineforce Teams SaaS-only product positioning or Kinsmen Corporate Services content into Vineforce posts.

---

## 1. Verified Brand Identity & Mandatory Elements

- **Brand Name:** Vineforce
- **Official Website:** `https://www.vineforce.net`
- **Business Emails:** `info@vineforce.net` (general), `sales@vineforce.net` (client/enterprise inquiries), `career@vineforce.net` (hiring/job posts)
- **Positioning:** Enterprise software engineering, .NET / Azure / Cloud architecture, AI & MCP solutions, SaaS MVP development, and company culture/careers.
- **Voice & Tone:** Authoritative yet approachable, engineering-credible, modern, and clear. Avoid buzzword fluff—focus on real business outcomes, architecture clarity, and team expertise.

---

## 2. Target Social Media Platforms (5–10 Channels)

| Priority | Platform | Content Focus & Format | Length / Style |
| :--- | :--- | :--- | :--- |
| 1 | **LinkedIn** (Company Page) | Engineering case studies, AI/Cloud insights, company milestones, hiring | 150–300 words, structured takeaways, 3–5 hashtags |
| 2 | **X (Twitter)** | Tech insights, .NET/Azure/AI highlights, quick engineering takes | `<= 280` chars, 1–2 hashtags |
| 3 | **Facebook** | Company culture, festival greetings, team achievements, hiring | 80–160 words, warm & engaging, 2–4 hashtags |
| 4 | **Threads** | Behind-the-scenes engineering culture & quick tech thoughts | `<= 500` chars, conversational, 1–2 hashtags |
| 5 | **Bluesky** | Developer-focused cloud/AI/open-standards commentary | `<= 300` chars, 1–2 hashtags |
| 6 | **Mastodon** | Software architecture, open-source & engineering best practices | `<= 500` chars, 2–4 hashtags |
| 7 | **Instagram** | Team culture, office moments, festival creatives, hiring carousels | Visual-first, 5–8 hashtags |
| 8 | **YouTube** *(optional)* | Tech talks, solution demos, recruitment spotlights | Short hook + `https://www.vineforce.net` |

---

## 3. Keyword & Hashtag Research Protocol

1. **Keyword Research:** Target real industry search/topic terms per post (e.g., *custom software development*, *Azure cloud migration*, *enterprise AI integration*, *ASP.NET Zero*, *hire full-stack developers*).
2. **Competitor & Industry Leader Check:** Monitor engineering consultancies, Microsoft partner ecosystems, and cloud/AI leaders for trending topics and high-signal hashtags.
3. **Hashtag Mix:**
   - **Brand:** `#Vineforce`
   - **Niche/Tech:** `#DotNet`, `#AzureCloud`, `#EnterpriseAI`, `#SaaSDevelopment`
   - **Category/Broad:** `#SoftwareEngineering`, `#TechCareers`, `#DigitalTransformation`
   - Rotate hashtags by post topic and category (`vineforce`, `job`, `educational`, `festival`, `promotional`).

---

## 4. Visual & Image Design Guidelines (Vineforce Corporate Theme)

- **Visual Identity:** Distinct **Vineforce** corporate engineering theme—deep navy/slate backgrounds or clean white surfaces, Vineforce brand blue/teal accents, sharp geometric typography, and consistent corner logo placement (`vineforce-logo-main`). Keep visually distinct from Vineforce Teams and Kinsmen.
- **Realistic, Non-AI Look:** Never use stereotypical glowing sci-fi AI faces or cluttered stock 3D graphics.
- **Original Visuals:** Use real architecture diagrams, genuine team/office photos, clean code/solution cards, or custom editorial graphics matched to the exact topic.
- **Dimensions:** `1200x628` or `1600x900` for link/landscape feeds; `1080x1080` or `1080x1350` for square/portrait feeds.
- **Storage:** Save `post.md` and `creative.png` together under `posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/`.

---

## 5. GitHub & Buffer Workflow

- Save post bundles using `templates/post-template.md` with `target_accounts: [PROJECT]` and `publish_mode: direct` (or `scheduled` when timed).
- Open sequential stacked PRs targeting `main` and run `node scripts/validate-posts.mjs` before pushing.

---

## 6. Continuous Optimization Loop

- Review `index/social-index.json` to ensure variety across `vineforce`, `job`, `educational`, `festival`, and `promotional`.
- Continuously test new post formats (architecture breakdowns, hiring spotlights, festival cards, client-problem hooks) and update keywords/hashtags based on industry trends and engagement.
