#!/usr/bin/env node
/**
 * Validates all general social media post Markdown files under posts/.
 * Supports both bundle folders (posts/<cat>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md)
 * and single files (posts/<cat>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>.md).
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT_DIR,
  VALID_CATEGORIES,
  VALID_PLATFORMS,
  parsePostMarkdown,
  walkPostFiles,
} from './lib/common.mjs';

const PLATFORM_CHAR_LIMITS = {
  x: 280,
  bluesky: 300,
  threads: 500,
  mastodon: 500,
};

const BUNDLE_PATH_RE = /^posts\/([^/]+)\/(\d{4})\/(\d{4}-\d{2})\/(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\/post\.md$/;
const FLAT_PATH_RE = /^posts\/([^/]+)\/(\d{4})\/(\d{4}-\d{2})\/(\d{4}-\d{2}-\d{2})-([a-z0-9-]+)\.md$/;

function validatePostFile(filePath, seenKeys) {
  const rel = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
  const errors = [];

  const pathMatch = rel.match(BUNDLE_PATH_RE) || rel.match(FLAT_PATH_RE);
  if (!pathMatch) {
    errors.push(
      `${rel}: path must match posts/<category>/<YYYY>/<YYYY-MM>/<YYYY-MM-DD>-<slug>/post.md (or .md)`,
    );
    return errors;
  }

  const [, folderCategory, year, yearMonth, fileDate, slug] = pathMatch;
  if (!VALID_CATEGORIES.has(folderCategory)) {
    errors.push(`${rel}: invalid category folder "${folderCategory}". Allowed: ${[...VALID_CATEGORIES].join(', ')}`);
  }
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

  const { frontmatter: fm, sections } = parsed;
  if (!fm.title || typeof fm.title !== 'string') {
    errors.push(`${rel}: missing "title" in frontmatter`);
  }
  if (fm.category !== folderCategory) {
    errors.push(`${rel}: frontmatter category "${fm.category}" must match folder "${folderCategory}"`);
  }

  const accounts = Array.isArray(fm.target_accounts) ? fm.target_accounts : [];
  if (accounts.length === 0) {
    errors.push(`${rel}: "target_accounts" must list at least one Buffer account (e.g. DEFAULT)`);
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

  return errors;
}

function main() {
  const files = walkPostFiles();
  if (files.length === 0) {
    console.log('No post files found under posts/. Validation passed.');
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
