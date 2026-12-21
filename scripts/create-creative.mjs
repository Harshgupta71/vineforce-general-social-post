#!/usr/bin/env node
/**
 * Generates a clean, brand-consistent social media creative PNG (creative.png)
 * embedding the unmodified original brand logo.
 *
 * Usage:
 *   node scripts/create-creative.mjs --post posts/vineforce-teams/2026/2026-12/2026-12-21-slug/post.md [--size 1200x627] [--force]
 *   node scripts/create-creative.mjs --category kingsmen --headline "..." --subtext "..." --cta "..." --out creative.png
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ROOT_DIR, parsePostMarkdown } from './lib/common.mjs';

const BRAND_THEMES = {
  'vineforce-teams': {
    bg: '#F8FAFC',
    cardBg: '#FFFFFF',
    border: '#E2E8F0',
    accent: '#4F46E5',
    accentSoft: '#EEF2FF',
    titleColor: '#0F172A',
    subtextColor: '#475569',
    footerUrl: 'vineforce.net/teams',
    logoFile: 'vineforce-teams.svg',
    defaultEyebrow: 'VINEFORCE TEAMS',
  },
  vineforce: {
    bg: '#0B1324',
    cardBg: '#111C33',
    border: '#1E293B',
    accent: '#38BDF8',
    accentSoft: '#0C4A6E',
    titleColor: '#F8FAFC',
    subtextColor: '#CBD5E1',
    footerUrl: 'vineforce.net',
    logoFile: 'vineforce.svg',
    defaultEyebrow: 'VINEFORCE',
  },
  kingsmen: {
    bg: '#141923',
    cardBg: '#1B2230',
    border: '#2D3748',
    accent: '#D4AF37',
    accentSoft: '#2A2414',
    titleColor: '#F9FAFB',
    subtextColor: '#D1D5DB',
    footerUrl: 'kinsmen.in',
    logoFile: 'kingsmen.png',
    defaultEyebrow: 'KINSMEN CORPORATE SERVICES',
  },
};

function getArg(argv, flag) {
  const idx = argv.indexOf(flag);
  return idx !== -1 && idx + 1 < argv.length ? argv[idx + 1] : null;
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text, maxCharsPerLine, maxLines) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxCharsPerLine) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function parseSize(sizeStr) {
  const match = (sizeStr || '1200x627').match(/^(\d+)x(\d+)$/i);
  if (!match) return { width: 1200, height: 627 };
  return { width: Number(match[1]), height: Number(match[2]) };
}

async function main() {
  const argv = process.argv.slice(2);
  const postArg = getArg(argv, '--post');
  const force = argv.includes('--force');
  const { width, height } = parseSize(getArg(argv, '--size'));

  let category = getArg(argv, '--category') || 'vineforce';
  let headline = getArg(argv, '--headline') || '';
  let subtext = getArg(argv, '--subtext') || '';
  let cta = getArg(argv, '--cta') || '';
  let eyebrow = getArg(argv, '--eyebrow') || '';
  let outPath = getArg(argv, '--out') || '';

  if (postArg) {
    const absPost = path.resolve(ROOT_DIR, postArg);
    if (!fs.existsSync(absPost)) {
      throw new Error(`Post file not found: ${postArg}`);
    }
    const { frontmatter: fm } = parsePostMarkdown(absPost);
    category = fm.category || category;
    headline = headline || fm.headline || fm.title || '';
    subtext = subtext || fm.description || '';
    cta = cta || fm.cta || '';
    eyebrow = eyebrow || (fm.subcategory ? String(fm.subcategory).toUpperCase() : '');
    outPath = outPath || path.join(path.dirname(absPost), 'creative.png');
  }

  if (!outPath) {
    throw new Error('Provide --post <path/to/post.md> or --out <path/to/creative.png>');
  }
  const absOut = path.resolve(ROOT_DIR, outPath);
  if (fs.existsSync(absOut) && !force) {
    console.log(`Creative already exists at ${path.relative(ROOT_DIR, absOut)} (use --force to overwrite).`);
    return;
  }
  if (!headline) {
    throw new Error('Missing headline/title for creative.');
  }

  const themeKey = BRAND_THEMES[category] ? category : 'vineforce';
  const theme = BRAND_THEMES[themeKey];
  const badgeText = eyebrow || theme.defaultEyebrow;

  const pad = Math.round(width * 0.06);
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  const titleFontSize = width >= 1400 ? 56 : width >= 1150 ? 48 : 44;
  const subFontSize = width >= 1400 ? 26 : 22;
  const maxCharsTitle = width >= 1150 ? 34 : 26;
  const maxCharsSub = width >= 1150 ? 58 : 44;

  const titleLines = wrapText(headline, maxCharsTitle, 3);
  const subLines = wrapText(subtext, maxCharsSub, 3);

  const titleStartY = pad + Math.round(innerH * 0.28);
  const titleLineH = Math.round(titleFontSize * 1.22);
  const subStartY = titleStartY + titleLines.length * titleLineH + 22;
  const subLineH = Math.round(subFontSize * 1.4);

  const ctaY = height - pad - 44;
  const accentBarH = 6;

  const titleSvg = titleLines
    .map(
      (line, i) =>
        `<text x="${pad + 48}" y="${titleStartY + i * titleLineH}" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="${titleFontSize}" font-weight="700" fill="${theme.titleColor}">${escapeXml(line)}</text>`,
    )
    .join('\n');

  const subSvg = subLines
    .map(
      (line, i) =>
        `<text x="${pad + 48}" y="${subStartY + i * subLineH}" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="${subFontSize}" font-weight="400" fill="${theme.subtextColor}">${escapeXml(line)}</text>`,
    )
    .join('\n');

  const ctaBlock = cta
    ? `<rect x="${pad + 48}" y="${ctaY - 34}" width="${Math.min(420, Math.max(180, cta.length * 12 + 48))}" height="46" rx="8" fill="${theme.accent}" />
       <text x="${pad + 72}" y="${ctaY - 5}" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="19" font-weight="600" fill="${themeKey === 'vineforce-teams' ? '#FFFFFF' : '#0B1324'}">${escapeXml(cta)}</text>`
    : '';

  const baseSvg = `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="${height}" fill="${theme.bg}" />
    <rect x="${pad}" y="${pad}" width="${innerW}" height="${innerH}" rx="20" fill="${theme.cardBg}" stroke="${theme.border}" stroke-width="2" />
    <rect x="${pad}" y="${pad}" width="${innerW}" height="${accentBarH}" rx="3" fill="${theme.accent}" />
    <rect x="${pad + 48}" y="${pad + 46}" width="${Math.min(360, badgeText.length * 10 + 36)}" height="32" rx="16" fill="${theme.accentSoft}" />
    <text x="${pad + 66}" y="${pad + 67}" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="1.2" fill="${theme.accent}">${escapeXml(badgeText)}</text>
    ${titleSvg}
    ${subSvg}
    ${ctaBlock}
    <text x="${width - pad - 48}" y="${height - pad - 48}" text-anchor="end" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="${theme.subtextColor}">${escapeXml(theme.footerUrl)}</text>
  </svg>`;

  const logoAbs = path.join(ROOT_DIR, 'assets/logos', theme.logoFile);
  const composites = [];
  if (fs.existsSync(logoAbs)) {
    const logoBuf = await sharp(logoAbs)
      .resize({ width: 170, height: 48, fit: 'inside' })
      .png()
      .toBuffer();
    const logoMeta = await sharp(logoBuf).metadata();
    composites.push({
      input: logoBuf,
      top: pad + 38,
      left: width - pad - 48 - (logoMeta.width || 150),
    });
  }

  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  await sharp(Buffer.from(baseSvg))
    .composite(composites)
    .png({ quality: 92 })
    .toFile(absOut);

  console.log(`Generated ${width}x${height} creative at ${path.relative(ROOT_DIR, absOut)}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
