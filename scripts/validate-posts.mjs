#!/usr/bin/env node
/**
 * Validates all general social media post Markdown files under social-media-posts/ (and legacy posts/).
 * Enforces DD-MM-YYYY folder + date-named banner + YYYY/MMMM placement + post-details.md sync.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT_DIR,
  VALID_CATEGORIES,
  VALID_PLATFORMS,
  parseDdMmYyyy,
  parsePostMarkdown,
  walkPostFiles,
} from './lib/common.mjs';

const PLATFORM_CHAR_LIMITS = {
  x: 280,
  bluesky: 300,
  threads: 500,
  mastodon: 500,
};

const DATE_BUNDLE_RE = /^social-media-posts\/(\d{4})\/([A-Za-z]+)\/(\d{2}-\d{2}-\d{4})\/post-content\.md$/;
const LEGACY_BUNDLE_RE = /^posts\/([^/]+)\/(\d{4})\/(\d{4}-\d{2})\/(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\/post\.md$/;
const LEGACY_FLAT_RE = /^posts\/([^/]+)\/(\d{4})\/(\d{4}-\d{2})\/(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\.md$/;

function validateCommonFields(rel, fm, sections, filePath, errors) {
  if (!fm.title || typeof fm.title !== 'string') {
    errors.push(`${rel}: missing "title" in frontmatter`);
  }
  if (!VALID_CATEGORIES.has(fm.category)) {
    errors.push(`${rel}: invalid category "${fm.category}". Allowed: ${[...VALID_CATEGORIES].join(', ')}`);
  }

  const accounts = Array.isArray(fm.target_accounts) ? fm.target_accounts : [];
  if (accounts.length === 0) {
    errors.push(`${rel}: "target_accounts" must list at least one Buffer account (e.g. PROJECT or DEFAULT)`);
  }

  const platforms = Array.isArray(fm.target_platforms) ? fm.target_platforms : [];
  if (platforms.length === 0) {
    errors.push(`${rel}: "target_platforms" must list at least one platform`);
  }

  for (const p of platforms) {
    if (!VALID_PLATFORMS.includes(p)) {
      errors.push(`${rel}: unsupported target_platform "${p}"`);
      continue;
    }
    const caption = sections[p] || '';
    if (!caption) {
      errors.push(`${rel}: missing caption content under "## ${p}" for target platform "${p}"`);
      continue;
    }
    const limit = PLATFORM_CHAR_LIMITS[p];
    if (limit && caption.length > limit) {
      errors.push(`${rel}: "${p}" caption is ${caption.length} chars (limit ${limit})`);
    }
  }

  const mediaList = Array.isArray(fm.media) ? fm.media : [];
  for (const item of mediaList) {
    if (typeof item !== 'string' || !item.trim()) continue;
    if (/^https?:\/\//i.test(item.trim())) continue;
    const absMedia = path.resolve(path.dirname(filePath), item.trim());
    if (!absMedia.startsWith(ROOT_DIR) || !fs.existsSync(absMedia)) {
      errors.push(`${rel}: media file not found: "${item}"`);
    }
  }

  const mode = fm.publish_mode || 'direct';
  if (mode !== 'direct' && mode !== 'scheduled') {
    errors.push(`${rel}: "publish_mode" must be "direct" or "scheduled" (got "${mode}")`);
  }
  if (mode === 'scheduled') {
    if (!fm.scheduled_at || Number.isNaN(Date.parse(fm.scheduled_at))) {
      errors.push(`${rel}: "scheduled_at" must be a valid ISO-8601 timestamp when publish_mode is "scheduled"`);
    }
  }
}

function validatePostFile(filePath, seenKeys) {
  const rel = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
  const errors = [];

  const dateMatch = rel.match(DATE_BUNDLE_RE);
  if (dateMatch) {
    const [, yearFolder, monthFolder, dateFolder] = dateMatch;
    const parsedDate = parseDdMmYyyy(dateFolder);
    if (!parsedDate) {
      errors.push(`${rel}: invalid DD-MM-YYYY folder date "${dateFolder}"`);
      return errors;
    }
    if (parsedDate.year !== yearFolder || parsedDate.monthName !== monthFolder) {
      errors.push(
        `${rel}: folder "${yearFolder}/${monthFolder}" does not match date "${dateFolder}" (expected "${parsedDate.year}/${parsedDate.monthName}")`,
      );
    }

    if (seenKeys.has(dateFolder)) {
      errors.push(`${rel}: duplicate post date folder "${dateFolder}"`);
    }
    seenKeys.add(dateFolder);

    let parsed;
    try {
      parsed = parsePostMarkdown(filePath);
    } catch (err) {
      errors.push(`${rel}: ${err.message}`);
      return errors;
    }

    const { frontmatter: fm, sections } = parsed;
    if (fm.post_date && fm.post_date !== dateFolder) {
      errors.push(`${rel}: frontmatter post_date "${fm.post_date}" must match folder "${dateFolder}"`);
    }

    // Banner must be named <DD-MM-YYYY>.<ext>
    const postDir = path.dirname(filePath);
    const validBanner = ['.png', '.jpg', '.jpeg', '.webp'].find((ext) =>
      fs.existsSync(path.join(postDir, `${dateFolder}${ext}`)),
    );
    if (!validBanner) {
      errors.push(`${rel}: missing date-named banner "${dateFolder}.png" (or .jpg/.webp) in ${dateFolder}/`);
    }

    // Check monthly post-details.md exists and contains this date
    const detailsPath = path.join(path.dirname(postDir), 'post-details.md');
    if (!fs.existsSync(detailsPath)) {
      errors.push(`${rel}: missing monthly post-details.md at social-media-posts/${yearFolder}/${monthFolder}/post-details.md`);
    } else {
      const detailsText = fs.readFileSync(detailsPath, 'utf8');
      if (!detailsText.includes(`| ${dateFolder} |`)) {
        errors.push(`${rel}: post-details.md is missing row for date "${dateFolder}" (run node scripts/sync-post-details.mjs)`);
      }
    }

    validateCommonFields(rel, fm, sections, filePath, errors);
    return errors;
  }

  const legacyMatch = rel.match(LEGACY_BUNDLE_RE) || rel.match(LEGACY_FLAT_RE);
  if (!legacyMatch) {
    errors.push(
      `${rel}: path must match social-media-posts/<YYYY>/<MMMM>/<DD-MM-YYYY>/post-content.md`,
    );
    return errors;
  }

  const [, folderCategory, year, yearMonth, fileDate, slug] = legacyMatch;
  if (!yearMonth.startsWith(year) || !fileDate.startsWith(yearMonth)) {
    errors.push(`${rel}: folder date (${year}/${yearMonth}) does not match filename date (${fileDate})`);
  }

  const dedupKey = `${folderCategory}/${fileDate}-${slug}`;
  if (seenKeys.has(dedupKey)) {
    errors.push(`${rel}: duplicate post key "${dedupKey}"`);
  }
  seenKeys.add(dedupKey);

  let parsed;
  try {
    parsed = parsePostMarkdown(filePath);
  } catch (err) {
    errors.push(`${rel}: ${err.message}`);
    return errors;
  }

  if (parsed.frontmatter.category !== folderCategory) {
    errors.push(`${rel}: frontmatter category "${parsed.frontmatter.category}" must match folder "${folderCategory}"`);
  }
  validateCommonFields(rel, parsed.frontmatter, parsed.sections, filePath, errors);
  return errors;
}

function main() {
  const files = walkPostFiles();
  if (files.length === 0) {
    console.log('No post files found. Validation passed.');
    return;
  }

  const seenKeys = new Set();
  const allErrors = [];
  for (const file of files) {
    allErrors.push(...validatePostFile(file, seenKeys));
  }

  if (allErrors.length > 0) {
    console.error('Post validation failed:\n' + allErrors.map((e) => `- ${e}`).join('\n'));
    process.exitCode = 1;
    return;
  }

  console.log(`Validated ${files.length} social post file(s) with 0 errors.`);
}

main();
