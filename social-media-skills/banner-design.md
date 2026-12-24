# Social Media Banner & Creative Design Guidelines (`banner-design.md`)

Standards for creating authentic, brand-consistent social media creatives for **Vineforce** and **Vineforce Teams**.

---

## 1. Design Philosophy & Authenticity
- Every creative must look natural, modern, and professionally designed—never like a generic AI-generated graphic.
- Avoid excessive gradients, unnecessary 3D effects, random icons, or decorative clutter.
- Communicate the core message within **2–3 seconds** using clean hierarchy, alignment, and whitespace.
- Keep text concise on the image (headline, short supporting benefit, optional CTA, unmodified corner logo). Put detailed copy in the caption.
- **Never** invent product screenshots, software dashboards, testimonials, or customer results.

---

## 2. Strict Image & Photography Rules
- **NEVER Use:**
  - Personal photographs, employee photographs, staff portraits, or individual team-member images.
  - Employee celebration photos, lifestyle photos, or event photos featuring employees/individuals.
  - Random stock photos of people posing in offices or fake company events.
- **Prioritize:**
  1. Original software screenshots and genuine product interfaces (without confidential customer data).
  2. People-free professional office interiors, desk setups, and technology environments.
  3. Clean branded cards, infographics, data visualizations, and workflow diagrams.

---

## 3. Distinct Brand Themes & Unmodified Logos
Never mix branding between Vineforce and Vineforce Teams, and **never** stretch, recreate, or modify the original logos:
- **Vineforce Teams (`vineforce-teams`):**
  - Theme: Clean light/slate SaaS UI surfaces (`#F8FAFC` / `#FFFFFF`) with indigo/blue accents (`#4F46E5`) and `vineforce.net/teams`.
  - Logo: `assets/logos/vineforce-teams.svg`
- **Vineforce (`vineforce`, `job`, `educational`, `festival`, `promotional`):**
  - Theme: Deep navy corporate engineering palette (`#0B1324` / `#111C33`) with sky-blue accents (`#38BDF8`) and `vineforce.net`.
  - Logo: `assets/logos/vineforce.svg`

---

## 4. Competitor Visual Benchmarks (Vineforce Teams)
Study layout, typography, and B2B SaaS visual presentation from (without copying designs verbatim, and never claiming to have reviewed inaccessible profiles):
1. Desklog (`https://www.instagram.com/desklog/`)
2. Srimax Apps (`https://www.instagram.com/srimaxapps/reels/`)
3. Pocket HRMS (`https://www.instagram.com/pockethrms/?hl=en`)
4. TrackMySquad (`https://www.instagram.com/trackmysquad/`)
5. Krowdbase (`https://www.instagram.com/krowdbase/`)

---

## 5. Automated Creative Generation
If a genuine screenshot/photo is not already supplied, generate `<DD-MM-YYYY>.png` next to `post-content.md` using:
```bash
npm install --no-audit --no-fund && node scripts/create-creative.mjs --post social-media-posts/<YYYY>/<MMMM>/<DD-MM-YYYY>/post-content.md
```
