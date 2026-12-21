---
name: kingsmen-social-media
description: Kingsmen Social Media Skills — independent corporate advisory, tax/compliance, and business services social media guidelines, keyword/hashtag research, and visual standards for Kinsmen Corporate Services.
---

# Kingsmen Social Media Skills

> **Strict Brand Isolation:** This skill applies **exclusively** to **Kinsmen Corporate Services** (`category: kingsmen`). Never mix Vineforce or Vineforce Teams branding, software/SaaS positioning, colors, logos, URLs, or emails into Kingsmen posts.

---

## 1. Verified Brand Identity & Scope

- **Brand Name:** Kinsmen Corporate Services
- **Official Website:** `https://www.kinsmen.in`
- **Positioning:** Corporate advisory, company incorporation, GST/taxation, ROC/MCA compliance, regulatory filings, and business consulting in India.
- **Voice & Tone:** Trustworthy, clear, approachable, and authoritative. Translate complex compliance, tax, and corporate rules into practical, easy-to-understand takeaways for founders, directors, and CFOs.

---

## 2. Target Social Media Accounts (Initially 2 Accounts)

For Kinsmen, initially manage **2 Buffer accounts** (`KINGSMEN` and `KINGSMEN_2` when `ACTIVE_PROJECT=KINGSMEN`):
1. **Primary LinkedIn / Professional Account:** Compliance alerts, startup incorporation guides, founder checklists, regulatory deadlines, and advisory insights.
2. **Secondary Account (X / Facebook / Business Feed):** Crisp deadline reminders, quick business tips, festival greetings, and direct consultation CTAs linking to `https://www.kinsmen.in`.

*(Additional platforms can be added cleanly as the Kinsmen social presence expands.)*

---

## 3. Keyword & Hashtag Research Protocol

1. **Keyword Research:** Focus on high-intent Indian corporate & compliance keywords (e.g., *company registration India*, *GST compliance*, *ROC annual filing*, *startup legal advisory*, *corporate governance*, *tax planning*).
2. **Competitor & Industry Leader Check:** Monitor leading Indian corporate advisory firms, CA/CS thought leaders, and startup legal platforms for timely compliance topics and trending hashtags.
3. **Hashtag Mix:**
   - **Brand:** `#Kinsmen` `#KinsmenCorporateServices`
   - **Niche/Industry:** `#CorporateCompliance`, `#GSTIndia`, `#ROCFiling`, `#StartupIndia`, `#BusinessAdvisory`
   - **Broad/Trending:** `#Entrepreneurship`, `#IndianStartups`, `#FinanceAndTax`
   - Avoid repetitive hashtag blocks; match hashtags to the exact service or deadline in the post.

---

## 4. Visual & Image Design Guidelines (Kinsmen Distinct Theme)

- **Visual Identity:** Distinct **Kinsmen** executive advisory theme—refined dark charcoal/emerald or warm gold-and-navy corporate palette, classic editorial serif/sans-serif pairing, and clean corner placement of the official Kinsmen logo. Visually distinct from Vineforce and Vineforce Teams.
- **Realistic, Non-AI Look:** Avoid flashy tech/neon aesthetics or obvious AI-generated illustrations.
- **Original & Topic-Relevant Visuals:** Use clean compliance calendar cards, checklist infographics, statutory deadline reminders, or genuine corporate advisory visuals.
- **Dimensions:** `1200x628` or `1600x900` for landscape posts; `1080x1080` or `1080x1350` for square/portrait cards.
- **Storage:** Save `post.md` and `creative.png` together under `posts/kingsmen/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/`.

---

## 5. GitHub & Buffer Workflow

- Save every post bundle to `posts/kingsmen/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md` using `templates/post-template.md`.
- Set `category: kingsmen`, `target_accounts: [PROJECT]`, and `publish_mode: direct` (or `scheduled` when timed for a statutory deadline or festival).
- Open sequential stacked PRs targeting `main` and run `node scripts/validate-posts.mjs` before pushing.

---

## 6. Continuous Optimization Loop

- Track compliance-season spikes (quarterly GST, annual ROC, budget/tax updates) and adjust content cadence proactively.
- Test educational carousels vs. deadline alert cards vs. founder Q&A hooks, and refine hashtags/CTAs based on engagement.
