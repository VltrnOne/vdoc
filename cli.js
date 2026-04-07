#!/usr/bin/env node

/**
 * VDOC CLI - Command Line Interface for VDOC Generator
 *
 * VLTRN Data Rooms - VDOC Protocol Implementation
 * Version: 1.0.0
 */

const { program } = require('commander');
const path = require('path');
const fs = require('fs-extra');
const { VDOCGenerator, VDOC_CONFIG } = require('./generator');

// Dynamic imports for ESM modules
let chalk, ora;

async function loadDependencies() {
  chalk = (await import('chalk')).default;
  ora = (await import('ora')).default;
}

// ============================================================================
// CLI CONFIGURATION
// ============================================================================

program
  .name('vdoc')
  .description('VLTRN VDOC Protocol - Institutional Grade PDF Generator')
  .version('1.0.0');

// ============================================================================
// GENERATE COMMAND
// ============================================================================

program
  .command('generate <template>')
  .description('Generate a VDOC PDF from a template')
  .option('-t, --title <title>', 'Document title')
  .option('-c, --classification <level>', 'Classification level (ETERNAL, CONFIDENTIAL, INTERNAL, OPERATIONAL)', 'INTERNAL')
  .option('-e, --entity <code>', 'Entity code for document ID', 'VLT')
  .option('-d, --data <file>', 'JSON file with document data')
  .option('-o, --output <dir>', 'Output directory')
  .option('--no-html', 'Skip saving HTML version')
  .action(async (template, options) => {
    await loadDependencies();
    const spinner = ora('Initializing VDOC Generator...').start();

    try {
      // Validate template
      if (!VDOC_CONFIG.templates[template]) {
        spinner.fail(chalk.red(`Unknown template: ${template}`));
        console.log(chalk.yellow('\nAvailable templates:'));
        Object.keys(VDOC_CONFIG.templates).forEach(t => {
          console.log(`  - ${t}`);
        });
        process.exit(1);
      }

      // Load data from file if provided
      let data = {};
      if (options.data) {
        const dataPath = path.resolve(options.data);
        if (await fs.pathExists(dataPath)) {
          data = await fs.readJson(dataPath);
          spinner.text = 'Loaded document data...';
        } else {
          spinner.fail(chalk.red(`Data file not found: ${dataPath}`));
          process.exit(1);
        }
      }

      // Apply CLI options
      if (options.title) data.DOCUMENT_TITLE = options.title;
      if (options.classification) data.CLASSIFICATION = options.classification.toUpperCase();
      if (options.entity) data.ENTITY_CODE = options.entity;

      // Initialize generator
      const generator = new VDOCGenerator();
      spinner.text = 'Generating document...';

      // Generate options
      const genOptions = {
        saveHTML: options.html !== false,
        outputDir: options.output ? path.resolve(options.output) : undefined
      };

      // Generate document
      const result = await generator.generate(template, data, genOptions);
      await generator.close();

      spinner.succeed(chalk.green('Document generated successfully!'));

      // Display results
      console.log('\n' + chalk.bold('Document Details:'));
      console.log(chalk.gray('─'.repeat(50)));
      console.log(`  ${chalk.cyan('Document ID:')}    ${result.documentId}`);
      console.log(`  ${chalk.cyan('Version:')}        ${result.version}`);
      console.log(`  ${chalk.cyan('Hash:')}           ${result.hash.substring(0, 32)}...`);
      console.log(`  ${chalk.cyan('PDF Path:')}       ${result.pdfPath}`);
      if (result.htmlPath) {
        console.log(`  ${chalk.cyan('HTML Path:')}      ${result.htmlPath}`);
      }
      console.log(`  ${chalk.cyan('Generated:')}      ${result.timestamp}`);
      console.log(chalk.gray('─'.repeat(50)));

    } catch (error) {
      spinner.fail(chalk.red(`Generation failed: ${error.message}`));
      if (process.env.DEBUG) {
        console.error(error);
      }
      process.exit(1);
    }
  });

// ============================================================================
// LIST COMMAND
// ============================================================================

program
  .command('list')
  .description('List available templates and classifications')
  .action(async () => {
    await loadDependencies();

    console.log('\n' + chalk.bold.blue('VDOC Protocol - Available Templates'));
    console.log(chalk.gray('═'.repeat(50)));

    console.log('\n' + chalk.bold('Document Templates:'));
    Object.entries(VDOC_CONFIG.templates).forEach(([key, file]) => {
      console.log(`  ${chalk.cyan(key.padEnd(12))} ${chalk.gray(file)}`);
    });

    console.log('\n' + chalk.bold('Classification Levels:'));
    Object.entries(VDOC_CONFIG.classifications).forEach(([key, config]) => {
      console.log(`  ${config.icon} ${chalk.hex(config.color)(key.padEnd(14))} Level ${config.level}`);
    });

    console.log('\n' + chalk.bold('Document ID Format:'));
    console.log(`  ${chalk.gray('VDOC-{ENTITY}-{CATEGORY}-{YEAR}-{SEQUENCE}')}`);
    console.log(`  ${chalk.gray('Example: VDOC-VLT-FIN-2026-0001')}`);

    console.log(chalk.gray('\n' + '═'.repeat(50)));
  });

// ============================================================================
// BATCH COMMAND
// ============================================================================

program
  .command('batch <manifest>')
  .description('Generate multiple documents from a manifest file')
  .option('-o, --output <dir>', 'Output directory')
  .action(async (manifestPath, options) => {
    await loadDependencies();
    const spinner = ora('Loading manifest...').start();

    try {
      const manifestFile = path.resolve(manifestPath);
      if (!await fs.pathExists(manifestFile)) {
        spinner.fail(chalk.red(`Manifest file not found: ${manifestFile}`));
        process.exit(1);
      }

      const manifest = await fs.readJson(manifestFile);
      if (!Array.isArray(manifest.documents)) {
        spinner.fail(chalk.red('Manifest must contain a "documents" array'));
        process.exit(1);
      }

      const generator = new VDOCGenerator();
      const results = [];
      const total = manifest.documents.length;

      for (let i = 0; i < total; i++) {
        const doc = manifest.documents[i];
        spinner.text = `Generating document ${i + 1}/${total}: ${doc.data?.DOCUMENT_TITLE || 'Untitled'}`;

        try {
          const docOptions = {
            ...doc.options,
            outputDir: options.output ? path.resolve(options.output) : doc.options?.outputDir
          };
          const result = await generator.generate(doc.template, doc.data, docOptions);
          results.push({ success: true, ...result });
        } catch (error) {
          results.push({
            success: false,
            error: error.message,
            title: doc.data?.DOCUMENT_TITLE || 'Unknown'
          });
        }
      }

      await generator.close();

      // Summary
      const successful = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;

      if (failed === 0) {
        spinner.succeed(chalk.green(`All ${successful} documents generated successfully!`));
      } else {
        spinner.warn(chalk.yellow(`Generated ${successful}/${total} documents (${failed} failed)`));
      }

      // Display results
      console.log('\n' + chalk.bold('Generation Results:'));
      console.log(chalk.gray('─'.repeat(60)));

      results.forEach((result, i) => {
        if (result.success) {
          console.log(`  ${chalk.green('✓')} ${result.documentId} → ${path.basename(result.pdfPath)}`);
        } else {
          console.log(`  ${chalk.red('✗')} ${result.title}: ${result.error}`);
        }
      });

      console.log(chalk.gray('─'.repeat(60)));

    } catch (error) {
      spinner.fail(chalk.red(`Batch generation failed: ${error.message}`));
      process.exit(1);
    }
  });

// ============================================================================
// VALIDATE COMMAND
// ============================================================================

program
  .command('validate <file>')
  .description('Validate a VDOC document hash')
  .action(async (file) => {
    await loadDependencies();
    const spinner = ora('Validating document...').start();

    try {
      const filePath = path.resolve(file);
      const ext = path.extname(filePath).toLowerCase();

      if (ext !== '.html') {
        spinner.fail(chalk.red('Validation requires the HTML version of the document'));
        process.exit(1);
      }

      if (!await fs.pathExists(filePath)) {
        spinner.fail(chalk.red(`File not found: ${filePath}`));
        process.exit(1);
      }

      const content = await fs.readFile(filePath, 'utf-8');
      const { sha3_256 } = require('js-sha3');

      // Extract embedded hash
      const hashMatch = content.match(/SHA3-256:\s*([A-F0-9]{16,64})/i);
      if (!hashMatch) {
        spinner.fail(chalk.red('No document hash found in file'));
        process.exit(1);
      }
      const embeddedHash = hashMatch[1].toLowerCase();

      // Calculate current hash (excluding the hash itself)
      const contentWithoutHash = content.replace(embeddedHash, 'PENDING');
      const calculatedHash = sha3_256(contentWithoutHash).substring(0, embeddedHash.length);

      if (embeddedHash === calculatedHash) {
        spinner.succeed(chalk.green('Document integrity verified!'));
        console.log(`\n  ${chalk.cyan('Hash:')} ${embeddedHash}`);
      } else {
        spinner.fail(chalk.red('Document integrity check FAILED!'));
        console.log(`\n  ${chalk.red('Embedded:')}   ${embeddedHash}`);
        console.log(`  ${chalk.green('Calculated:')} ${calculatedHash}`);
        console.log(chalk.yellow('\n  ⚠ Document may have been modified after generation'));
        process.exit(1);
      }

    } catch (error) {
      spinner.fail(chalk.red(`Validation failed: ${error.message}`));
      process.exit(1);
    }
  });

// ============================================================================
// PARSE AND EXECUTE
// ============================================================================

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
