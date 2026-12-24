#!/usr/bin/env node
/**
 * Publishes approved general social media posts (merged to main) via Buffer.
 * Supports direct publishing (default) and optional scheduled publishing,
 * multi-account routing, per-platform deduplication, and index/status updates.
 *
 * Usage:
 *   node scripts/publish-social-posts.mjs [--dry-run] [--verify-buffer] [--check-only] [--post <relPath>] [--base <ref> --head <ref>] [--account <name>]
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT_DIR,
  VALID_PLATFORMS,
  parseDdMmYyyy,
  parsePostMarkdown,
  resolveMediaUrl,
  safeMessage,
  updateFrontmatterStatus,
  walkPostFiles,
} from './lib/common.mjs';
import { syncAllMonthlyPostDetails } from './sync-post-details.mjs';
import { fetchBufferProfiles, isBufferConfigured, publishToBufferProfile } from './lib/buffer.mjs';

const INDEX_JSON_PATH = path.join(ROOT_DIR, 'index/social-index.json');
const INDEX_MD_PATH = path.join(ROOT_DIR, 'index/SOCIAL-INDEX.md');

function getArgValue(argv, flag) {
  const idx = argv.indexOf(flag);
  return idx !== -1 && idx + 1 < argv.length ? argv[idx + 1] : null;
}

function getTodayIstDdMmYyyy() {
  const ist = new Date(Date.now() + 330 * 60 * 1000);
  const dd = String(ist.getUTCDate()).padStart(2, '0');
  const mm = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = ist.getUTCFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function parseArgs(argv) {
  const explicitDate = getArgValue(argv, '--date');
  return {
    dryRun: argv.includes('--dry-run'),
    verifyBuffer: argv.includes('--verify-buffer'),
    checkOnly: argv.includes('--check-only'),
    targetPost: getArgValue(argv, '--post'),
    targetDate: explicitDate || (argv.includes('--today-ist') ? getTodayIstDdMmYyyy() : null),
    baseRef: getArgValue(argv, '--base'),
    headRef: getArgValue(argv, '--head') || 'HEAD',
    accountName: (getArgValue(argv, '--account') || process.env.BUFFER_ACCOUNT_NAME || 'DEFAULT').trim(),
    activeProject: (getArgValue(argv, '--project') || process.env.ACTIVE_PROJECT || '').trim().toUpperCase(),
  };
}

function writeGithubOutputs(values) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) return;
  const lines = Object.entries(values).map(([k, v]) => `${k}=${v}`);
  fs.appendFileSync(outputPath, lines.join('\n') + '\n', 'utf8');
}

function readIndex() {
  if (!fs.existsSync(INDEX_JSON_PATH)) {
    return { updatedAt: null, posts: {} };
  }
  const data = JSON.parse(fs.readFileSync(INDEX_JSON_PATH, 'utf8'));
  data.posts ||= {};
  return data;
}

function computeOverallStatus(record) {
  const targets = record.targetPlatforms || [];
  const configuredAccounts = record.targetAccounts || ['DEFAULT'];
  const accounts = configuredAccounts.includes('PROJECT')
    ? Object.keys(record.accounts || {})
    : configuredAccounts;
  let postedCount = 0;
  let failedCount = 0;
  let total = 0;

  for (const acct of accounts) {
    for (const plat of targets) {
      total++;
      const st = record.accounts?.[acct]?.[plat]?.status;
      if (st === 'posted') postedCount++;
      else if (st === 'failed') failedCount++;
    }
  }

  if (total > 0 && postedCount === total) return 'published';
  if (postedCount > 0) return 'partial';
  if (failedCount > 0) return 'failed';
  return 'pending';
}

function writeIndex(index) {
  index.updatedAt = new Date().toISOString();
  fs.mkdirSync(path.dirname(INDEX_JSON_PATH), { recursive: true });
  fs.writeFileSync(INDEX_JSON_PATH, JSON.stringify(index, null, 2) + '\n', 'utf8');

  const rows = Object.values(index.posts)
    .sort((a, b) => (b.createdDate || '').localeCompare(a.createdDate || ''))
    .map((item) => {
      const safeTitle = String(item.title || item.file).replace(/\|/g, '\\|');
      const accts = (item.targetAccounts || []).join(', ') || 'DEFAULT';
      const plats = (item.targetPlatforms || []).join(', ') || '-';
      const mode = item.publishMode === 'scheduled' && item.scheduledAt
        ? `scheduled (${item.scheduledAt})`
        : item.publishMode || 'direct';
      return `| ${item.createdDate || '-'} | ${item.category || '-'} | ${safeTitle} | ${mode} | ${accts} | ${plats} | ${item.status || 'pending'} | [file](../${item.file}) |`;
    })
    .join('\n');

  const md = `# General Social Media Post Index

Automatically maintained by \`.github/workflows/publish-social-post.yml\`.

| Date | Category | Title | Mode | Accounts | Platforms | Status | File |
| --- | --- | --- | --- | --- | --- | --- | --- |
${rows ? rows + '\n' : ''}`;

  fs.writeFileSync(INDEX_MD_PATH, md, 'utf8');
}

function detectAddedPostFiles(baseRef, headRef) {
  if (!baseRef || /^0+$/.test(baseRef)) {
    return walkPostFiles();
  }
  const out = execFileSync(
    'git',
    ['diff', '--name-status', '--diff-filter=A', baseRef, headRef, '--', 'social-media-posts/', 'posts/'],
    { cwd: ROOT_DIR, encoding: 'utf8' },
  );
  return out
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(/\s+/)[1])
    .filter((rel) => rel && rel.endsWith('.md') && !rel.endsWith('/post-details.md'))
    .map((rel) => path.join(ROOT_DIR, rel))
    .filter((abs) => fs.existsSync(abs));
}

function loadPost(filePath) {
  const rel = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
  const { frontmatter: fm, sections } = parsePostMarkdown(filePath);
  const baseName = path.basename(filePath);
  const dirName = path.basename(path.dirname(filePath));
  const ddMm = parseDdMmYyyy(fm.post_date || dirName);
  const isoDate = ddMm
    ? `${ddMm.year}-${ddMm.month}-${ddMm.day}`
    : (baseName === 'post.md' ? dirName.slice(0, 10) : baseName.slice(0, 10));
  const rawMedia = Array.isArray(fm.media) ? fm.media : [];
  const media = rawMedia
    .map((m) => resolveMediaUrl(m, filePath))
    .filter(Boolean);

  return {
    file: rel,
    absPath: filePath,
    title: fm.title || (baseName === 'post.md' || baseName === 'post-content.md' ? dirName : path.basename(filePath, '.md')),
    headline: fm.headline || '',
    description: fm.description || '',
    category: fm.category || 'vineforce-teams',
    project: (fm.project || fm.category || 'vineforce-teams').toUpperCase().replace(/-/g, '_'),
    subcategory: fm.subcategory || '',
    cta: fm.cta || '',
    hashtags: Array.isArray(fm.hashtags) ? fm.hashtags : [],
    targetAccounts: Array.isArray(fm.target_accounts) && fm.target_accounts.length ? fm.target_accounts : ['DEFAULT'],
    targetPlatforms: (Array.isArray(fm.target_platforms) ? fm.target_platforms : []).filter((p) =>
      VALID_PLATFORMS.includes(p),
    ),
    publishMode: fm.publish_mode === 'scheduled' ? 'scheduled' : 'direct',
    scheduledAt: fm.scheduled_at || '',
    linkUrl: fm.link_url || '',
    media,
    status: fm.status || 'draft',
    postDate: ddMm ? `${ddMm.day}-${ddMm.month}-${ddMm.year}` : '',
    createdDate: fm.created_date || isoDate,
    captions: sections,
  };
}

function matchesActiveProject(post, activeProject) {
  if (!activeProject || activeProject === 'ALL' || activeProject === 'DEFAULT') {
    return true;
  }
  return post.project === activeProject;
}

function needsPublishForAccount(post, record, accountName, activeProject, skipUnconnected = false) {
  if (!matchesActiveProject(post, activeProject)) return false;
  const targetsAccount =
    post.targetAccounts.includes(accountName) || post.targetAccounts.includes('PROJECT');
  if (!targetsAccount) return false;
  if (post.targetPlatforms.length === 0) return false;
  const acctPlatforms = record?.accounts?.[accountName] || {};
  return post.targetPlatforms.some((plat) => {
    const entry = acctPlatforms[plat];
    if (entry?.status === 'posted') return false;
    if (skipUnconnected && entry?.error === 'Profile not connected in Buffer') return false;
    return true;
  });
}

async function publishPostForAccount(post, record, failures, profiles, save, accountName) {
  record.accounts ||= {};
  record.accounts[accountName] ||= {};
  const acctPlatforms = record.accounts[accountName];

  for (const key of post.targetPlatforms) {
    if (acctPlatforms[key]?.status === 'posted') {
      console.log(`[${post.file}] [${accountName}] ${key}: already posted, skipping.`);
      continue;
    }

    const caption = post.captions[key];
    if (!caption) {
      console.warn(`[${post.file}] [${accountName}] ${key}: empty caption, skipping.`);
      continue;
    }

    const matching = profiles.filter((p) => p.service === key);
    if (matching.length === 0) {
      console.warn(`[${post.file}] [${accountName}] ${key}: no connected profile in Buffer, marking pending.`);
      acctPlatforms[key] = {
        status: 'pending',
        attempts: acctPlatforms[key]?.attempts || 0,
        error: 'Profile not connected in Buffer',
      };
      save();
      continue;
    }

    const attempts = (acctPlatforms[key]?.attempts || 0) + 1;
    try {
      const ids = [];
      for (const profile of matching) {
        const res = await publishToBufferProfile(profile.id, post, caption, profile.service, profile.token);
        ids.push(res.postId);
      }
      console.log(`[${post.file}] [${accountName}] ${key}: published via Buffer (${ids.join(', ')})`);
      acctPlatforms[key] = {
        status: 'posted',
        postId: ids.join(','),
        mode: post.publishMode,
        postedAt: new Date().toISOString(),
        attempts,
      };
    } catch (err) {
      const msg = safeMessage(err);
      console.error(`[${post.file}] [${accountName}] ${key} failed: ${msg}`);
      acctPlatforms[key] = {
        status: 'failed',
        attempts,
        lastAttemptAt: new Date().toISOString(),
        error: msg,
      };
      failures.push(`${post.file} (${accountName} / ${key}): ${msg}`);
    }
    save();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.verifyBuffer) {
    const profiles = await fetchBufferProfiles();
    console.log(`Verified ${profiles.length} total supported Buffer channel(s).`);
    return;
  }

  const index = readIndex();
  let files;
  if (opts.targetPost) {
    const abs = path.resolve(ROOT_DIR, opts.targetPost);
    if (!fs.existsSync(abs)) throw new Error(`Post file not found: ${opts.targetPost}`);
    files = [abs];
  } else if (opts.baseRef) {
    files = detectAddedPostFiles(opts.baseRef, opts.headRef);
  } else {
    files = walkPostFiles();
  }

  let posts = files.map(loadPost);
  if (opts.targetDate && !opts.targetPost) {
    posts = posts.filter((p) => p.postDate === opts.targetDate);
    console.log(`Filtered posts for IST date ${opts.targetDate}: ${posts.length} matching post(s).`);
  }

  const skipUnconnected = Boolean(opts.targetDate && !opts.targetPost);

  if (opts.checkOnly) {
    const pending = posts.filter((p) => {
      if (!matchesActiveProject(p, opts.activeProject)) return false;
      const rec = index.posts[p.file];
      const acctList = p.targetAccounts.includes('PROJECT') ? [opts.accountName] : p.targetAccounts;
      return acctList.some((acct) => needsPublishForAccount(p, rec, acct, opts.activeProject, skipUnconnected));
    });
    writeGithubOutputs({ has_new: String(pending.length > 0), count: String(pending.length) });
    console.log(`Check-only result: has_new=${pending.length > 0} (${pending.length} post(s))`);
    return;
  }

  const targets = posts.filter((p) =>
    needsPublishForAccount(p, index.posts[p.file], opts.accountName, opts.activeProject, skipUnconnected),
  );
  if (targets.length === 0) {
    console.log(`No pending social posts for account "${opts.accountName}".`);
    return;
  }

  const useBuffer = isBufferConfigured();
  if (!opts.dryRun && !useBuffer) {
    const hint = opts.accountName === 'DEFAULT' ? 'BUFFER_ACCESS_TOKEN' : `BUFFER_ACCESS_TOKEN_${opts.accountName}`;
    throw new Error(`Missing ${hint} secret for account "${opts.accountName}"`);
  }

  const profiles = !opts.dryRun && useBuffer ? await fetchBufferProfiles() : [];
  const failures = [];

  for (const post of targets) {
    if (opts.dryRun) {
      console.log(`\n=== [dry-run] ${post.file} (${post.category}, ${post.publishMode}) ===`);
      for (const key of post.targetPlatforms) {
        console.log(`\n--- ${key.toUpperCase()} ---\n${post.captions[key] || ''}`);
      }
      continue;
    }

    const record = index.posts[post.file] || {
      file: post.file,
      title: post.title,
      headline: post.headline,
      category: post.category,
      subcategory: post.subcategory,
      cta: post.cta,
      hashtags: post.hashtags,
      media: post.media,
      createdDate: post.createdDate,
      publishMode: post.publishMode,
      scheduledAt: post.scheduledAt,
      targetAccounts: post.targetAccounts,
      targetPlatforms: post.targetPlatforms,
      status: 'pending',
      accounts: {},
    };
    record.title = post.title;
    record.headline = post.headline;
    record.category = post.category;
    record.subcategory = post.subcategory;
    record.cta = post.cta;
    record.hashtags = post.hashtags;
    record.media = post.media;
    record.publishMode = post.publishMode;
    record.scheduledAt = post.scheduledAt;
    record.targetAccounts = post.targetAccounts;
    record.targetPlatforms = post.targetPlatforms;
    index.posts[post.file] = record;

    const save = () => {
      record.status = computeOverallStatus(record);
      updateFrontmatterStatus(post.absPath, record.status);
      writeIndex(index);
      syncAllMonthlyPostDetails();
    };

    await publishPostForAccount(post, record, failures, profiles, save, opts.accountName);
    save();
  }

  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(safeMessage(err));
  process.exitCode = 1;
});
