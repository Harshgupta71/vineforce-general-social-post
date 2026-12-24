import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, '../..');

export const VALID_CATEGORIES = new Set([
  'vineforce',
  'vineforce-teams',
  'job',
  'educational',
  'festival',
  'promotional',
]);

export const VALID_PLATFORMS = ['linkedin', 'x', 'facebook', 'threads', 'bluesky', 'mastodon'];

export const PLATFORM_HEADINGS = {
  linkedin: 'linkedin',
  x: 'x',
  'x (twitter)': 'x',
  twitter: 'x',
  facebook: 'facebook',
  threads: 'threads',
  bluesky: 'bluesky',
  mastodon: 'mastodon',
};

export function safeMessage(err) {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]');
}

export async function fetchWithTimeout(url, options = {}, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function withRetry(fn, { maxAttempts = 3, baseDelayMs = 1500, label = 'operation' } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = err?.status;
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw err;
      }
      if (attempt < maxAttempts) {
        const waitMs = baseDelayMs * 2 ** (attempt - 1);
        console.warn(`${label} failed (attempt ${attempt}/${maxAttempts}): ${safeMessage(err)}. Retrying in ${waitMs}ms...`);
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
  }
  throw lastErr;
}

function stripInlineComment(raw) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble && (i === 0 || /\s/.test(raw[i - 1]))) {
      return raw.slice(0, i).trim();
    }
  }
  return raw.trim();
}

function parseScalar(raw) {
  const val = stripInlineComment(raw);
  if (val === '[]') return [];
  if (val === 'true') return true;
  if (val === 'false') return false;
  if (val.startsWith('[') && val.endsWith(']')) {
    return val
      .slice(1, -1)
      .split(',')
      .map((s) => parseScalar(s))
      .filter((s) => s !== '');
  }
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.slice(1, -1);
  }
  return val;
}

export function parseYamlFrontmatter(yamlText) {
  const data = {};
  const lines = yamlText.split(/\r?\n/);
  let currentListKey = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentListKey) {
      if (!Array.isArray(data[currentListKey])) data[currentListKey] = [];
      const item = parseScalar(listMatch[1]);
      if (item !== '') data[currentListKey].push(item);
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_]+)\s*:\s*(.*)$/);
    if (!kvMatch) {
      currentListKey = null;
      continue;
    }
    const [, key, rawVal] = kvMatch;
    const cleaned = stripInlineComment(rawVal);
    if (cleaned === '') {
      data[key] = [];
      currentListKey = key;
    } else {
      data[key] = parseScalar(cleaned);
      currentListKey = null;
    }
  }
  return data;
}

export function parsePostMarkdown(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Missing YAML frontmatter in ${filePath}`);
  }

  const frontmatter = parseYamlFrontmatter(match[1]);
  const body = match[2];

  const sections = {};
  let activeKey = null;
  let buffer = [];

  for (const line of body.split(/\r?\n/)) {
    const headingMatch = line.match(/^##\s+(.+?)\s*$/);
    if (headingMatch) {
      if (activeKey) {
        sections[activeKey] = cleanCaption(buffer.join('\n'));
      }
      const normalized = headingMatch[1].toLowerCase().trim();
      activeKey = PLATFORM_HEADINGS[normalized] || null;
      buffer = [];
      continue;
    }
    if (activeKey) {
      buffer.push(line);
    }
  }
  if (activeKey) {
    sections[activeKey] = cleanCaption(buffer.join('\n'));
  }

  return { raw, frontmatter, sections };
}

function cleanCaption(text) {
  return text
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
}

export function updateFrontmatterStatus(filePath, newStatus) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const match = raw.match(/^(---\r?\n)([\s\S]*?)(\r?\n---\r?\n?[\s\S]*)$/);
  if (!match) return false;

  const [, prefix, yamlBlock, suffix] = match;
  let updatedYaml;
  if (/^status\s*:/m.test(yamlBlock)) {
    updatedYaml = yamlBlock.replace(/^status\s*:.*$/m, `status: ${newStatus}`);
  } else {
    updatedYaml = `${yamlBlock}\nstatus: ${newStatus}`;
  }

  const next = `${prefix}${updatedYaml}${suffix}`;
  if (next === raw) return false;
  fs.writeFileSync(filePath, next, 'utf8');
  return true;
}

export function resolveMediaUrl(mediaEntry, postAbsPath, repoSlug = process.env.GITHUB_REPOSITORY || 'Vineforce/vineforce-general-social-post', branch = 'main') {
  if (!mediaEntry || typeof mediaEntry !== 'string') return null;
  const trimmed = mediaEntry.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  const absMedia = path.resolve(path.dirname(postAbsPath), trimmed);
  const relMedia = path.relative(ROOT_DIR, absMedia).replace(/\\/g, '/');
  if (relMedia.startsWith('..')) return null;
  return `https://raw.githubusercontent.com/${repoSlug}/${branch}/${relMedia}`;
}

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function parseDdMmYyyy(dateStr) {
  const m = String(dateStr || '').trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (dt.getUTCFullYear() !== year || dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) {
    return null;
  }
  return { day: m[1], month: m[2], year: m[3], monthName: MONTH_NAMES[month - 1] };
}

export function walkPostFiles() {
  const roots = [path.join(ROOT_DIR, 'social-media-posts'), path.join(ROOT_DIR, 'posts')];
  const results = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'post-details.md') {
        results.push(full);
      }
    }
  }
  for (const r of roots) {
    if (fs.existsSync(r)) walk(r);
  }
  return results.sort();
}
