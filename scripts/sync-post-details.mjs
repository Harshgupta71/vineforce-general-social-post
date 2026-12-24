#!/usr/bin/env node
/**
 * Automatically creates/updates each month's post-details.md table under
 * social-media-posts/<YYYY>/<MMMM>/post-details.md from the actual post folders.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, parseDdMmYyyy, parsePostMarkdown } from './lib/common.mjs';

const POST_TYPE_LABELS = {
  festival: 'Festival Post',
  educational: 'Educational Post',
  promotional: 'Promotional Post',
  job: 'Job Post',
  'vineforce-teams': 'General Social Media',
  vineforce: 'General Social Media',
};

function findBannerInFolder(folderAbs, dateStr) {
  for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) {
    const candidate = `${dateStr}${ext}`;
    if (fs.existsSync(path.join(folderAbs, candidate))) {
      return candidate;
    }
  }
  return `${dateStr}.png`;
}

export function syncAllMonthlyPostDetails(baseDir = path.join(ROOT_DIR, 'social-media-posts')) {
  if (!fs.existsSync(baseDir)) {
    console.log('No social-media-posts/ directory found yet.');
    return 0;
  }

  let updatedCount = 0;
  for (const yearEntry of fs.readdirSync(baseDir, { withFileTypes: true })) {
    if (!yearEntry.isDirectory() || !/^\d{4}$/.test(yearEntry.name)) continue;
    const yearAbs = path.join(baseDir, yearEntry.name);

    for (const monthEntry of fs.readdirSync(yearAbs, { withFileTypes: true })) {
      if (!monthEntry.isDirectory()) continue;
      const monthAbs = path.join(yearAbs, monthEntry.name);

      const seenDates = new Set();
      const rows = [];

      const dateDirs = fs
        .readdirSync(monthAbs, { withFileTypes: true })
        .filter((d) => d.isDirectory() && parseDdMmYyyy(d.name))
        .sort((a, b) => a.name.localeCompare(b.name));

      for (const d of dateDirs) {
        const parsedDate = parseDdMmYyyy(d.name);
        if (!parsedDate || parsedDate.year !== yearEntry.name || parsedDate.monthName !== monthEntry.name) {
          continue;
        }
        if (seenDates.has(d.name)) continue;
        seenDates.add(d.name);

        const postFile = path.join(monthAbs, d.name, 'post-content.md');
        if (!fs.existsSync(postFile)) continue;

        const { frontmatter: fm } = parsePostMarkdown(postFile);
        const postName = String(fm.title || fm.headline || d.name).replace(/\|/g, '\\|');
        const bannerName = findBannerInFolder(path.join(monthAbs, d.name), d.name);
        const postType = fm.post_type || POST_TYPE_LABELS[fm.category] || 'General Social Media';
        const publishingTime = fm.publishing_time || '10:00 AM';

        rows.push({
          date: d.name,
          postName,
          bannerName,
          postType,
          publishingTime,
        });
      }

      const tableRows = rows
        .map(
          (r, idx) =>
            `| ${idx + 1} | ${r.date} | ${r.postName} | ${r.bannerName} | ${r.postType} | ${r.publishingTime} |`,
        )
        .join('\n');

      const md = `# Monthly Post Details — ${monthEntry.name} ${yearEntry.name}

| S. No. | Post Date | Post Name | Banner Name | Post Type | Publishing Time |
| --- | --- | --- | --- | --- | --- |
${tableRows ? tableRows + '\n' : ''}`;

      const detailsPath = path.join(monthAbs, 'post-details.md');
      fs.writeFileSync(detailsPath, md, 'utf8');
      updatedCount++;
    }
  }

  return updatedCount;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('sync-post-details.mjs')) {
  const count = syncAllMonthlyPostDetails();
  console.log(`Synced post-details.md for ${count} month folder(s).`);
}
