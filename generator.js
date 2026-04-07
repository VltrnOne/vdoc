/**
 * VDOC Generator - Institutional Grade PDF Generator
 *
 * VLTRN Data Rooms - VDOC Protocol Implementation
 * Version: 1.0.0
 * Classification: INTERNAL
 *
 * Generates institutional-quality PDFs from VDOC templates
 * using Chrome headless rendering.
 */

const fs = require('fs-extra');
const path = require('path');
const Handlebars = require('handlebars');
const { sha3_256 } = require('js-sha3');
const dayjs = require('dayjs');

// ============================================================================
// VDOC CONFIGURATION
// ============================================================================

const VDOC_CONFIG = {
  // Template types and their files
  templates: {
    base: 'vdoc-template-base.html',
    financial: 'vdoc-template-financial.html',
    legal: 'vdoc-template-legal.html',
    technical: 'vdoc-template-technical.html',
    executive: 'vdoc-template-executive.html',
    investor: 'vdoc-template-investor.html',
    governance: 'vdoc-template-governance.html'
  },

  // Classification levels
  classifications: {
    ETERNAL: { icon: '🔴', color: '#DC2626', level: 4 },
    CONFIDENTIAL: { icon: '🟠', color: '#EA580C', level: 3 },
    INTERNAL: { icon: '🟡', color: '#CA8A04', level: 2 },
    OPERATIONAL: { icon: '🟢', color: '#16A34A', level: 1 }
  },

  // PDF generation options
  pdf: {
    format: 'A4',
    margin: { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' },
    printBackground: true,
    displayHeaderFooter: false,
    preferCSSPageSize: true
  },

  // Output directory
  outputDir: path.join(__dirname, '..', '..', 'generated_documents')
};

// ============================================================================
// HANDLEBARS HELPERS
// ============================================================================

// Register custom Handlebars helpers
Handlebars.registerHelper('formatDate', (date, format) => {
  return dayjs(date).format(format || 'MMMM D, YYYY');
});

Handlebars.registerHelper('formatCurrency', (value, currency) => {
  const curr = currency || 'USD';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: curr,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
});

Handlebars.registerHelper('formatNumber', (value) => {
  return new Intl.NumberFormat('en-US').format(value);
});

Handlebars.registerHelper('formatPercent', (value) => {
  return `${(value * 100).toFixed(1)}%`;
});

Handlebars.registerHelper('classificationBadge', (classification) => {
  const config = VDOC_CONFIG.classifications[classification];
  if (!config) return classification;
  return `<span class="classification-badge" style="background:${config.color}">${config.icon} ${classification}</span>`;
});

Handlebars.registerHelper('ifEquals', function(arg1, arg2, options) {
  return (arg1 === arg2) ? options.fn(this) : options.inverse(this);
});

Handlebars.registerHelper('ifGt', function(arg1, arg2, options) {
  return (arg1 > arg2) ? options.fn(this) : options.inverse(this);
});

Handlebars.registerHelper('each_with_index', function(context, options) {
  let result = '';
  for (let i = 0; i < context.length; i++) {
    result += options.fn({ ...context[i], _index: i, _first: i === 0, _last: i === context.length - 1 });
  }
  return result;
});

Handlebars.registerHelper('tocItem', (title, id, level) => {
  const indent = '&nbsp;'.repeat((level - 1) * 4);
  return `<li class="toc-level-${level}">${indent}<a href="#${id}">${title}</a></li>`;
});

// ============================================================================
// VDOC GENERATOR CLASS
// ============================================================================

class VDOCGenerator {
  constructor(options = {}) {
    this.templatesDir = options.templatesDir || path.join(__dirname, '..');
    this.outputDir = options.outputDir || VDOC_CONFIG.outputDir;
    this.puppeteer = null;
    this.browser = null;
  }

  /**
   * Initialize puppeteer browser
   */
  async init() {
    if (!this.puppeteer) {
      this.puppeteer = require('puppeteer');
    }
    if (!this.browser) {
      // Use system Chrome on macOS for better compatibility
      const launchOptions = {
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
      };

      // Check for system Chrome on macOS
      const systemChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
      const fs = require('fs');
      if (fs.existsSync(systemChromePath)) {
        launchOptions.executablePath = systemChromePath;
      }

      this.browser = await this.puppeteer.launch(launchOptions);
    }
  }

  /**
   * Close browser instance
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  /**
   * Load and compile a template
   */
  async loadTemplate(templateType) {
    const templateFile = VDOC_CONFIG.templates[templateType];
    if (!templateFile) {
      throw new Error(`Unknown template type: ${templateType}`);
    }

    const templatePath = path.join(this.templatesDir, templateFile);
    const templateContent = await fs.readFile(templatePath, 'utf-8');

    // Also load CSS
    const cssPath = path.join(this.templatesDir, 'vdoc-base.css');
    let cssContent = '';
    if (await fs.pathExists(cssPath)) {
      cssContent = await fs.readFile(cssPath, 'utf-8');
    }

    return { template: Handlebars.compile(templateContent), css: cssContent };
  }

  /**
   * Generate document ID based on VDOC protocol
   */
  generateDocumentId(entityCode, categoryCode, sequence = 1) {
    const year = dayjs().format('YYYY');
    const seqStr = String(sequence).padStart(4, '0');
    return `VDOC-${entityCode}-${categoryCode}-${year}-${seqStr}`;
  }

  /**
   * Calculate document hash (SHA3-256)
   */
  calculateHash(content) {
    return sha3_256(content);
  }

  /**
   * Prepare document data with defaults
   */
  prepareData(data, templateType) {
    const now = dayjs();

    // Default values
    const defaults = {
      DOCUMENT_TITLE: 'Untitled Document',
      DOCUMENT_SUBTITLE: '',
      DOCUMENT_ID: this.generateDocumentId('VLT', 'DOC'),
      CLASSIFICATION: 'INTERNAL',
      CLASSIFICATION_LOWER: 'internal',
      CLASSIFICATION_ICON: '🟡',
      VERSION: '1.0',
      DATE: now.format('MMMM D, YYYY'),
      EFFECTIVE_DATE: now.format('MMMM D, YYYY'),
      NEXT_REVIEW: now.add(1, 'year').format('MMMM D, YYYY'),
      AUTHOR: 'VLTRN Operations',
      OWNER: 'VLTRN Holdings',
      ENTITY_NAME: 'VLTRN Holdings, LLC',
      PREPARED_BY: 'VLTRN Operations Team',
      APPROVED_BY: 'Oracle Council',
      REVIEWERS: 'Oracle Validator Council',
      APPROVER: 'Chairman',
      WATERMARK_TEXT: 'VLTRN CONFIDENTIAL',
      FOOTER_NOTICE: 'VLTRN Proprietary & Confidential',

      // Conditionals
      IF_COVER_PAGE: true,
      IF_TOC: true,
      IF_EXECUTIVE_SUMMARY: true,
      IF_APPENDICES: false,
      IF_SIGNATURES: true
    };

    // Classification config
    const classification = data.CLASSIFICATION || defaults.CLASSIFICATION;
    const classConfig = VDOC_CONFIG.classifications[classification];

    // Merge data with defaults
    const merged = {
      ...defaults,
      ...data,
      CLASSIFICATION_LOWER: classification.toLowerCase(),
      CLASSIFICATION_ICON: classConfig?.icon || '🟡',
      DOCUMENT_HASH: 'PENDING', // Will be updated after content generation

      // Template type flag
      [`IS_${templateType.toUpperCase()}`]: true
    };

    // Generate confidentiality notice based on classification
    if (!merged.CONFIDENTIALITY_NOTICE) {
      merged.CONFIDENTIALITY_NOTICE = this.getConfidentialityNotice(classification);
    }

    return merged;
  }

  /**
   * Get confidentiality notice text based on classification
   */
  getConfidentialityNotice(classification) {
    const notices = {
      ETERNAL: `
        <p><strong>ETERNAL CLASSIFICATION</strong></p>
        <p>This document contains core governance information of the VLTRN ecosystem.
        Unauthorized access, distribution, or disclosure is strictly prohibited and may
        result in legal action. Access restricted to Chairman-level principals only.
        Permanent retention required.</p>
      `,
      CONFIDENTIAL: `
        <p><strong>CONFIDENTIAL</strong></p>
        <p>This document contains sensitive business information intended only for
        authorized recipients. Do not distribute, copy, or disclose without explicit
        written authorization from the document owner. Retain for minimum 25 years.</p>
      `,
      INTERNAL: `
        <p><strong>INTERNAL USE ONLY</strong></p>
        <p>This document is for internal use within VLTRN and its authorized
        representatives. External distribution requires approval from the document owner.</p>
      `,
      OPERATIONAL: `
        <p><strong>OPERATIONAL</strong></p>
        <p>This document contains operational information. Handle according to
        standard business practices.</p>
      `
    };
    return notices[classification] || notices.INTERNAL;
  }

  /**
   * Generate HTML from template and data
   */
  async generateHTML(templateType, data) {
    const { template, css } = await this.loadTemplate(templateType);
    const preparedData = this.prepareData(data, templateType);

    // Render template
    let html = template(preparedData);

    // Inject CSS if not already present
    if (css && !html.includes('vdoc-base.css')) {
      html = html.replace('</head>', `<style>${css}</style></head>`);
    }

    // Calculate and inject document hash
    const hash = this.calculateHash(html);
    html = html.replace(/PENDING|{{DOCUMENT_HASH}}/g, hash.substring(0, 16).toUpperCase());

    return { html, hash };
  }

  /**
   * Generate PDF from HTML
   */
  async generatePDF(html, outputPath, options = {}) {
    await this.init();

    const page = await this.browser.newPage();

    try {
      // Set content
      await page.setContent(html, {
        waitUntil: ['load', 'networkidle0'],
        timeout: 30000
      });

      // Wait for fonts to load
      await page.evaluateHandle('document.fonts.ready');

      // Ensure output directory exists
      await fs.ensureDir(path.dirname(outputPath));

      // Generate PDF
      const pdfOptions = {
        ...VDOC_CONFIG.pdf,
        ...options,
        path: outputPath
      };

      await page.pdf(pdfOptions);

      return outputPath;
    } finally {
      await page.close();
    }
  }

  /**
   * Generate a complete VDOC document (HTML + PDF)
   */
  async generate(templateType, data, options = {}) {
    const { html, hash } = await this.generateHTML(templateType, data);

    // Determine output filename
    const docId = data.DOCUMENT_ID || this.generateDocumentId('VLT', templateType.toUpperCase().substring(0, 3));
    const version = data.VERSION || '1.0';
    const filename = options.filename || `${docId}_v${version}.pdf`;

    // Output paths
    const outputDir = options.outputDir || this.outputDir;
    const pdfPath = path.join(outputDir, filename);
    const htmlPath = pdfPath.replace('.pdf', '.html');

    // Save HTML (for reference/debugging)
    if (options.saveHTML !== false) {
      await fs.writeFile(htmlPath, html);
    }

    // Generate PDF
    await this.generatePDF(html, pdfPath, options.pdf);

    return {
      documentId: docId,
      version,
      hash,
      pdfPath,
      htmlPath: options.saveHTML !== false ? htmlPath : null,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Batch generate multiple documents
   */
  async generateBatch(documents) {
    const results = [];

    for (const doc of documents) {
      try {
        const result = await this.generate(doc.template, doc.data, doc.options);
        results.push({ success: true, ...result });
      } catch (error) {
        results.push({
          success: false,
          error: error.message,
          documentId: doc.data?.DOCUMENT_ID || 'unknown'
        });
      }
    }

    return results;
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  VDOCGenerator,
  VDOC_CONFIG,
  Handlebars
};

// ============================================================================
// CLI EXECUTION
// ============================================================================

if (require.main === module) {
  // Direct execution - show usage
  console.log(`
VDOC Generator - Institutional Grade PDF Generator
===================================================

Usage:
  node generator.js                    Show this help
  node cli.js generate <template>      Generate PDF from template
  node generate-samples.js             Generate sample documents

Templates available:
  - financial   Financial reports and statements
  - legal       Legal documents and contracts
  - technical   Technical specifications
  - executive   Executive summaries and briefs
  - investor    Investor relations materials
  - governance  Governance and policy documents

Example:
  const { VDOCGenerator } = require('./generator');
  const gen = new VDOCGenerator();
  await gen.generate('executive', {
    DOCUMENT_TITLE: 'Q4 2025 Executive Summary',
    CLASSIFICATION: 'CONFIDENTIAL'
  });
  await gen.close();
  `);
}
