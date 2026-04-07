#!/usr/bin/env node
/**
 * VDOC Batch Markdown-to-PDF Converter
 * Converts all .md files in VLTRN_DATA_ROOMS to branded institutional-grade PDFs
 *
 * Usage:
 *   node convert-md-batch.js                          # Convert VLTRN_DATA_ROOMS
 *   node convert-md-batch.js --section 08_INVESTOR_RELATIONS  # One section
 *   node convert-md-batch.js --source /path/to/dir    # Convert any directory
 *   node convert-md-batch.js --source /path --output /path/out  # Custom output
 *   node convert-md-batch.js --dry-run                # Preview only
 */

const fs = require('fs-extra');
const path = require('path');
const { marked } = require('marked');
const puppeteer = require('puppeteer');
const dayjs = require('dayjs');

// ============================================================================
// CONFIGURATION
// ============================================================================

const DATA_ROOMS_ROOT = path.resolve(__dirname, '..', '..');
const CSS_PATH = path.resolve(__dirname, '..', 'vdoc-base.css');
const OUTPUT_DIR = path.join(DATA_ROOMS_ROOT, 'PDF_OUTPUT');
const CONCURRENCY = 5;

const EXCLUDE_DIRS = ['TEMPLATES', 'sample_documents', 'node_modules', 'PDF_OUTPUT', '.git', '_templates', 'DISTRIBUTIONS', 'installers', 'website', '.claude'];

const CLASSIFICATION_MAP = [
  // VLTRN_DATA_ROOMS sections
  { prefix: '02_FINANCIAL',          level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '03_LEGAL',              level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '08_INVESTOR_RELATIONS', level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '01_GOVERNANCE',         level: 'INTERNAL',     color: '#EAB308' },
  { prefix: '05_TECHNOLOGY',         level: 'INTERNAL',     color: '#EAB308' },
  { prefix: '06_BUSINESSES',         level: 'INTERNAL',     color: '#EAB308' },
  { prefix: '07_CREATIVE_IP',        level: 'INTERNAL',     color: '#EAB308' },
  { prefix: '09_AUDIT_TRAIL',        level: 'INTERNAL',     color: '#EAB308' },
  { prefix: '04_OPERATIONS',         level: 'OPERATIONAL',  color: '#22C55E' },
  // VLTRN_SOLUTIONS_DATAROOM sections
  { prefix: '01_TRADING',            level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '02_AUTHENTICATION',     level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '07_SMART_CONTRACTS',    level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '03_INFRASTRUCTURE',     level: 'INTERNAL',     color: '#EAB308' },
  { prefix: '04_API_INTEGRATIONS',   level: 'INTERNAL',     color: '#EAB308' },
  { prefix: '05_DATA_PIPELINES',     level: 'INTERNAL',     color: '#EAB308' },
  { prefix: '06_AUTOMATION',         level: 'INTERNAL',     color: '#EAB308' },
  { prefix: '08_DEPLOYMENT',         level: 'OPERATIONAL',  color: '#22C55E' },
  { prefix: '09_UTILITIES',          level: 'OPERATIONAL',  color: '#22C55E' },
  // VLTRN_BACK_OFFICE sections (all CONFIDENTIAL)
  { prefix: '01_ENTITY_FINANCIALS',   level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '02_BANKING',             level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '03_VENDOR_CONTRACTS',    level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '04_CLIENT_CONTRACTS',    level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '05_AP_AR',               level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: '06_PAYROLL',             level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: 'BACKOFFICE',             level: 'CONFIDENTIAL', color: '#F97316' },
  // Root-level VLTRN docs
  { prefix: 'VLTRN_VEVAL',           level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: 'VLTRN_IP_VALUATION',    level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: 'VLTRN_SOVEREIGN',       level: 'CONFIDENTIAL', color: '#F97316' },
  { prefix: 'VLTRN_COMPREHENSIVE',   level: 'INTERNAL',     color: '#EAB308' },
  { prefix: 'VLTRN_CROSSBORDER',     level: 'INTERNAL',     color: '#EAB308' },
  { prefix: 'VLTRN_GLOBAL',          level: 'INTERNAL',     color: '#EAB308' },
  { prefix: 'VLTRN_PROPERTY',        level: 'INTERNAL',     color: '#EAB308' },
];

// ============================================================================
// HELPERS
// ============================================================================

function classifyPath(relPath) {
  for (const rule of CLASSIFICATION_MAP) {
    if (relPath.startsWith(rule.prefix) || relPath.includes(`/${rule.prefix}`)) {
      return { level: rule.level, color: rule.color };
    }
  }
  return { level: 'OPERATIONAL', color: '#22C55E' };
}

function extractTitle(mdContent, filename) {
  const match = mdContent.match(/^#\s+(.+)$/m);
  if (match) return match[1].trim();
  return filename.replace(/\.md$/i, '').replace(/[-_]/g, ' ');
}

function generateDocId(relPath) {
  const hash = Buffer.from(relPath).toString('base64url').slice(0, 8).toUpperCase();
  return `VDOC-${hash}`;
}

function buildHtml(title, bodyHtml, css, classification, docId, relPath) {
  const date = dayjs().format('MMMM YYYY');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
${css}

/* Batch converter overrides */
@page {
  size: letter;
  margin: 1.25in 1in 1in 1in;
}
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: #1F2937;
  line-height: 1.6;
  font-size: 11pt;
}
.vdoc-cover {
  page-break-after: always;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
  text-align: center;
}
.vdoc-cover h1 {
  font-size: 28pt;
  color: #1E40AF;
  margin-bottom: 16px;
  font-weight: 700;
}
.vdoc-cover .subtitle {
  font-size: 14pt;
  color: #6B7280;
  margin-bottom: 32px;
}
.vdoc-cover .classification-badge {
  display: inline-block;
  padding: 6px 20px;
  border-radius: 4px;
  font-size: 11pt;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: white;
  background: ${classification.color};
  margin-bottom: 24px;
}
.vdoc-cover .doc-meta {
  font-size: 10pt;
  color: #9CA3AF;
  margin-top: 24px;
}
.vdoc-cover .logo-text {
  font-size: 18pt;
  font-weight: 700;
  color: #1E40AF;
  letter-spacing: 0.15em;
  margin-bottom: 48px;
}
.vdoc-header-bar {
  background: #1E40AF;
  color: white;
  padding: 8px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 8pt;
  margin: -1.25in -1in 24px -1in;
  padding-left: 1in;
  padding-right: 1in;
}
.vdoc-header-bar .badge {
  background: ${classification.color};
  padding: 2px 10px;
  border-radius: 3px;
  font-weight: 600;
  letter-spacing: 0.05em;
}
.vdoc-body { }
.vdoc-body h1 { color: #1E40AF; border-bottom: 2px solid #1E40AF; padding-bottom: 8px; }
.vdoc-body h2 { color: #1E40AF; margin-top: 1.5em; }
.vdoc-body h3 { color: #374151; margin-top: 1.2em; }
.vdoc-body table { width: 100%; border-collapse: collapse; margin: 1em 0; page-break-inside: avoid; }
.vdoc-body thead th {
  background: #1E40AF;
  color: white;
  padding: 10px 12px;
  text-align: left;
  font-weight: 600;
  font-size: 10pt;
}
.vdoc-body tbody td {
  padding: 8px 12px;
  border-bottom: 1px solid #E5E7EB;
  font-size: 10pt;
}
.vdoc-body tbody tr:nth-child(even) { background: #F9FAFB; }
.vdoc-body code {
  font-family: 'JetBrains Mono', monospace;
  background: #F3F4F6;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 9pt;
}
.vdoc-body pre {
  background: #1F2937;
  color: #E5E7EB;
  padding: 16px;
  border-radius: 6px;
  overflow-x: auto;
  font-size: 9pt;
  page-break-inside: avoid;
}
.vdoc-body pre code { background: none; padding: 0; color: inherit; }
.vdoc-body blockquote {
  border-left: 4px solid #1E40AF;
  margin: 1em 0;
  padding: 8px 16px;
  background: #EFF6FF;
  color: #1E40AF;
}
.vdoc-body img { max-width: 100%; }
.vdoc-body a { color: #1E40AF; text-decoration: none; }
.vdoc-body hr { border: none; border-top: 2px solid #E5E7EB; margin: 2em 0; }
.vdoc-body li { margin-bottom: 4px; }
</style>
</head>
<body>

<!-- Cover Page -->
<div class="vdoc-cover">
  <div class="logo-text">VLTRN</div>
  <h1>${escapeHtml(title)}</h1>
  <div class="subtitle">VLTRN Data Rooms</div>
  <div class="classification-badge">${classification.level}</div>
  <div class="doc-meta">
    Document ID: ${docId}<br>
    Generated: ${date}<br>
    Source: ${escapeHtml(relPath)}
  </div>
</div>

<!-- Header Bar -->
<div class="vdoc-header-bar">
  <span>VLTRN DATA ROOMS &mdash; ${docId}</span>
  <span class="badge">${classification.level}</span>
</div>

<!-- Body -->
<div class="vdoc-body">
${bodyHtml}
</div>

</body>
</html>`;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function findMarkdownFiles(root, section) {
  const results = [];

  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (EXCLUDE_DIRS.includes(entry.name)) continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        results.push(fullPath);
      }
    }
  }

  const searchRoot = section ? path.join(root, section) : root;
  if (!(await fs.pathExists(searchRoot))) {
    console.error(`Section not found: ${searchRoot}`);
    process.exit(1);
  }
  await walk(searchRoot);
  return results;
}

// ============================================================================
// PROMISE POOL (bounded concurrency)
// ============================================================================

async function promisePool(items, concurrency, fn) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const i = index++;
      results[i] = await fn(items[i], i);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  const sectionIdx = args.indexOf('--section');
  const section = sectionIdx !== -1 ? args[sectionIdx + 1] : null;
  const sourceIdx = args.indexOf('--source');
  const sourceDir = sourceIdx !== -1 ? path.resolve(args[sourceIdx + 1]) : DATA_ROOMS_ROOT;
  const outputIdx = args.indexOf('--output');
  const outputDir = outputIdx !== -1 ? path.resolve(args[outputIdx + 1]) : OUTPUT_DIR;
  const dryRun = args.includes('--dry-run');

  console.log('\n╔══════════════════════════════════════════════════╗');
  console.log('║   VDOC Batch MD → PDF Converter                 ║');
  console.log('║   VLTRN Data Rooms — Institutional Grade         ║');
  console.log('╚══════════════════════════════════════════════════╝\n');

  console.log(`  Source: ${sourceDir}`);
  console.log(`  Output: ${outputDir}\n`);

  // Load CSS
  const css = await fs.readFile(CSS_PATH, 'utf8');
  console.log(`✓ Loaded vdoc-base.css (${css.length} chars)`);

  // Find files
  const files = await findMarkdownFiles(sourceDir, section);
  console.log(`✓ Found ${files.length} markdown files${section ? ` in ${section}` : ''}`);

  if (files.length === 0) {
    console.log('No files to convert.');
    return;
  }

  if (dryRun) {
    console.log('\n[DRY RUN] Files that would be converted:');
    for (const f of files) {
      const rel = path.relative(sourceDir, f);
      const cls = classifyPath(rel);
      console.log(`  ${cls.level.padEnd(14)} ${rel}`);
    }
    console.log(`\nTotal: ${files.length} files`);
    return;
  }

  // Ensure output dir
  await fs.ensureDir(outputDir);

  // Configure marked
  marked.setOptions({
    gfm: true,
    breaks: false,
  });

  // Launch browser
  console.log('⏳ Launching headless browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
  console.log('✓ Browser ready\n');

  let success = 0;
  let failed = 0;
  const errors = [];
  const startTime = Date.now();

  await promisePool(files, CONCURRENCY, async (filePath, idx) => {
    const relPath = path.relative(sourceDir, filePath);
    const outRelPath = relPath.replace(/\.md$/i, '.pdf');
    const outPath = path.join(outputDir, outRelPath);
    const progress = `[${idx + 1}/${files.length}]`;

    try {
      // Read markdown
      const mdContent = await fs.readFile(filePath, 'utf8');

      // Extract metadata
      const title = extractTitle(mdContent, path.basename(filePath));
      const classification = classifyPath(relPath);
      const docId = generateDocId(relPath);

      // Convert MD → HTML
      const bodyHtml = marked.parse(mdContent);

      // Build full branded HTML
      const fullHtml = buildHtml(title, bodyHtml, css, classification, docId, relPath);

      // Ensure output directory
      await fs.ensureDir(path.dirname(outPath));

      // Render PDF
      const page = await browser.newPage();
      await page.setContent(fullHtml, { waitUntil: 'networkidle0', timeout: 30000 });
      await page.pdf({
        path: outPath,
        format: 'Letter',
        margin: { top: '1.25in', right: '1in', bottom: '1in', left: '1in' },
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: `<div style="width:100%;font-size:8px;font-family:Inter,sans-serif;color:#1E40AF;padding:0 1in;display:flex;justify-content:space-between;">
          <span>VLTRN DATA ROOMS</span>
          <span style="background:${classification.color};color:white;padding:1px 8px;border-radius:2px;font-weight:600;">${classification.level}</span>
        </div>`,
        footerTemplate: `<div style="width:100%;font-size:8px;font-family:Inter,sans-serif;color:#6B7280;padding:0 1in;display:flex;justify-content:space-between;">
          <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
          <span>VLTRN Proprietary &amp; Confidential</span>
          <span>${dayjs().format('MMMM YYYY')}</span>
        </div>`,
      });
      await page.close();

      success++;
      process.stdout.write(`\r  ${progress} ✓ ${relPath}`);
      process.stdout.write(' '.repeat(20) + '\r');
      if ((idx + 1) % 20 === 0 || idx + 1 === files.length) {
        console.log(`  ${progress} ${success} converted, ${failed} failed`);
      }
    } catch (err) {
      failed++;
      errors.push({ file: relPath, error: err.message });
      console.log(`  ${progress} ✗ ${relPath}: ${err.message}`);
    }
  });

  await browser.close();

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  // Summary
  console.log('\n══════════════════════════════════════════════════');
  console.log('  CONVERSION COMPLETE');
  console.log('══════════════════════════════════════════════════');
  console.log(`  Total files:   ${files.length}`);
  console.log(`  Converted:     ${success}`);
  console.log(`  Failed:        ${failed}`);
  console.log(`  Time:          ${elapsed}s`);
  console.log(`  Output:        ${outputDir}`);
  console.log('══════════════════════════════════════════════════\n');

  if (errors.length > 0) {
    console.log('Failed files:');
    for (const e of errors) {
      console.log(`  ✗ ${e.file}: ${e.error}`);
    }
    console.log('');
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
