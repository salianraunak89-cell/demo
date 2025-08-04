#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');

// Import analyzers
const CodeAnalyzer = require('./backend/analyzers/codeAnalyzer');
const SecurityAnalyzer = require('./backend/analyzers/securityAnalyzer');
const BestPracticesAnalyzer = require('./backend/analyzers/bestPracticesAnalyzer');
const ExternalSecurityTools = require('./backend/utils/externalSecurityTools');

class DevOpsScanner {
  constructor() {
    this.codeAnalyzer = new CodeAnalyzer();
    this.securityAnalyzer = new SecurityAnalyzer();
    this.bestPracticesAnalyzer = new BestPracticesAnalyzer();
    this.externalTools = new ExternalSecurityTools();
  }

  async scanProject(projectPath, options = {}) {
    console.log(`🔍 Scanning project: ${projectPath}`);
    console.log('=' .repeat(50));

    try {
      // Find all source files
      const files = await this.findSourceFiles(projectPath, options.exclude);
      console.log(`Found ${files.length} source files to analyze\n`);

      if (files.length === 0) {
        console.log('❌ No source files found to analyze');
        return;
      }

      // Convert file paths to file objects (simulating multer format)
      const fileObjects = files.map(filePath => ({
        originalname: path.basename(filePath),
        path: filePath,
        size: fs.statSync(filePath).size
      }));

      // Run comprehensive analysis
      const results = await this.runAnalysis(fileObjects, options);

      // Generate and display report
      await this.generateReport(results, options);

      return results;
    } catch (error) {
      console.error('❌ Analysis failed:', error.message);
      if (options.verbose) {
        console.error(error.stack);
      }
    }
  }

  async findSourceFiles(projectPath, excludePatterns = []) {
    const defaultExclude = [
      '**/node_modules/**',
      '**/vendor/**',
      '**/build/**',
      '**/dist/**',
      '**/.git/**',
      '**/coverage/**',
      '**/*.min.js',
      '**/*.min.css'
    ];

    const exclude = [...defaultExclude, ...excludePatterns];
    
    const patterns = [
      '**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx',
      '**/*.py', '**/*.java', '**/*.cs', '**/*.go',
      '**/*.rs', '**/*.php', '**/*.rb', '**/*.cpp',
      '**/*.c', '**/*.h', '**/*.yaml', '**/*.yml',
      '**/*.json', '**/*.xml', '**/*.html', '**/*.css'
    ];

    const files = [];
    
    for (const pattern of patterns) {
      const matches = glob.sync(path.join(projectPath, pattern), {
        ignore: exclude,
        absolute: true
      });
      files.push(...matches);
    }

    // Remove duplicates and filter out directories
    return [...new Set(files)].filter(file => fs.statSync(file).isFile());
  }

  async runAnalysis(files, options) {
    const results = {
      timestamp: new Date().toISOString(),
      projectPath: options.projectPath,
      totalFiles: files.length,
      codeAnalysis: null,
      securityAnalysis: null,
      bestPracticesAnalysis: null,
      externalToolsAnalysis: null
    };

    // 1. Code Analysis
    if (!options.skipCode) {
      console.log('📊 Running code analysis...');
      results.codeAnalysis = await this.codeAnalyzer.analyzeFiles(files);
      console.log('✅ Code analysis completed\n');
    }

    // 2. Security Analysis
    if (!options.skipSecurity) {
      console.log('🔒 Running security analysis...');
      const securityResults = [];
      
      for (const file of files) {
        try {
          const content = await fs.readFile(file.path, 'utf-8');
          const language = this.detectLanguage(file.originalname);
          const analysis = await this.securityAnalyzer.analyzeFile(file.path, content, language);
          securityResults.push(analysis);
        } catch (error) {
          console.warn(`⚠️  Security analysis failed for ${file.originalname}: ${error.message}`);
        }
      }
      
      results.securityAnalysis = await this.securityAnalyzer.generateSecurityReport(securityResults);
      console.log('✅ Security analysis completed\n');
    }

    // 3. Best Practices Analysis
    if (!options.skipBestPractices) {
      console.log('📋 Running best practices analysis...');
      results.bestPracticesAnalysis = await this.bestPracticesAnalyzer.analyzeFiles(files);
      console.log('✅ Best practices analysis completed\n');
    }

    // 4. External Security Tools
    if (options.useExternalTools) {
      console.log('🛠️  Running external security tools...');
      const language = this.detectPrimaryLanguage(files);
      results.externalToolsAnalysis = await this.externalTools.runSecurityScan(options.projectPath, language);
      console.log('✅ External tools analysis completed\n');
    }

    return results;
  }

  async generateReport(results, options) {
    console.log('📈 ANALYSIS REPORT');
    console.log('=' .repeat(50));

    // Summary
    this.printSummary(results);

    // Code Analysis Results
    if (results.codeAnalysis && !options.skipCode) {
      this.printCodeAnalysis(results.codeAnalysis);
    }

    // Security Analysis Results
    if (results.securityAnalysis && !options.skipSecurity) {
      this.printSecurityAnalysis(results.securityAnalysis);
    }

    // Best Practices Results
    if (results.bestPracticesAnalysis && !options.skipBestPractices) {
      this.printBestPracticesAnalysis(results.bestPracticesAnalysis);
    }

    // External Tools Results
    if (results.externalToolsAnalysis && options.useExternalTools) {
      this.printExternalToolsAnalysis(results.externalToolsAnalysis);
    }

    // Save report to file if requested
    if (options.output) {
      await this.saveReport(results, options.output);
    }
  }

  printSummary(results) {
    console.log('\n📊 PROJECT SUMMARY');
    console.log('-' .repeat(30));
    console.log(`Files analyzed: ${results.totalFiles}`);
    console.log(`Analysis date: ${new Date(results.timestamp).toLocaleString()}`);
    
    if (results.codeAnalysis) {
      const metrics = results.codeAnalysis.metrics;
      console.log('\n🎯 OVERALL SCORES:');
      console.log(`Code Quality: ${Math.round(metrics.codeQuality)}/100`);
      console.log(`Security: ${Math.round(metrics.security)}/100`);
      console.log(`Best Practices: ${Math.round(metrics.bestPractices || 0)}/100`);
      console.log(`Documentation: ${Math.round(metrics.documentation)}/100`);
      console.log(`Test Coverage: ${Math.round(metrics.testCoverage)}/100`);
      console.log(`Modernization: ${Math.round(metrics.modernization)}/100`);
    }
  }

  printCodeAnalysis(analysis) {
    console.log('\n💻 CODE ANALYSIS');
    console.log('-' .repeat(30));
    
    // Languages breakdown
    console.log('📚 Languages:');
    for (const [lang, count] of Object.entries(analysis.summary.languages)) {
      console.log(`  ${lang}: ${count} files`);
    }

    // Frameworks and technologies
    if (analysis.summary.frameworks.length > 0) {
      console.log('\n🚀 Frameworks:');
      analysis.summary.frameworks.forEach(fw => console.log(`  • ${fw}`));
    }

    if (analysis.summary.technologies.length > 0) {
      console.log('\n☁️  Technologies:');
      analysis.summary.technologies.forEach(tech => console.log(`  • ${tech}`));
    }
  }

  printSecurityAnalysis(analysis) {
    console.log('\n🔒 SECURITY ANALYSIS');
    console.log('-' .repeat(30));
    
    const summary = analysis.summary;
    console.log(`Total vulnerabilities: ${summary.totalVulnerabilities}`);
    console.log(`Average security score: ${Math.round(summary.averageScore)}/100`);
    
    if (analysis.severityBreakdown) {
      console.log('\n🚨 Severity Breakdown:');
      console.log(`  Critical: ${analysis.severityBreakdown.critical}`);
      console.log(`  High: ${analysis.severityBreakdown.high}`);
      console.log(`  Medium: ${analysis.severityBreakdown.medium}`);
      console.log(`  Low: ${analysis.severityBreakdown.low}`);
    }

    if (analysis.topVulnerabilities && analysis.topVulnerabilities.length > 0) {
      console.log('\n🎯 Top Vulnerabilities:');
      analysis.topVulnerabilities.slice(0, 5).forEach(vuln => {
        console.log(`  • ${vuln.type}: ${vuln.count} occurrences`);
      });
    }

    if (analysis.recommendations && analysis.recommendations.length > 0) {
      console.log('\n💡 Security Recommendations:');
      analysis.recommendations.slice(0, 5).forEach(rec => {
        console.log(`  • ${rec}`);
      });
    }
  }

  printBestPracticesAnalysis(analysis) {
    console.log('\n📋 BEST PRACTICES ANALYSIS');
    console.log('-' .repeat(30));
    
    const summary = analysis.summary;
    console.log(`Overall score: ${Math.round(summary.overallScore)}/100`);
    console.log(`Total violations: ${summary.categories ? Object.values(summary.categories).length : 0}`);
    
    if (summary.categories) {
      console.log('\n📊 Category Scores:');
      for (const [category, score] of Object.entries(summary.categories)) {
        console.log(`  ${category}: ${Math.round(score)}/100`);
      }
    }

    if (analysis.recommendations && analysis.recommendations.length > 0) {
      console.log('\n🎯 Recommendations:');
      analysis.recommendations.slice(0, 5).forEach(rec => {
        console.log(`  • ${rec}`);
      });
    }
  }

  printExternalToolsAnalysis(analysis) {
    console.log('\n🛠️  EXTERNAL TOOLS ANALYSIS');
    console.log('-' .repeat(30));
    
    console.log(`Tools used: ${analysis.toolsUsed.join(', ')}`);
    console.log(`Total issues: ${analysis.summary.totalIssues}`);
    console.log(`High severity: ${analysis.summary.highSeverity}`);
    console.log(`Medium severity: ${analysis.summary.mediumSeverity}`);
    console.log(`Low severity: ${analysis.summary.lowSeverity}`);

    if (analysis.findings.length > 0) {
      console.log('\n🔍 Sample Findings:');
      analysis.findings.slice(0, 5).forEach(finding => {
        console.log(`  • [${finding.tool}] ${finding.message} (${finding.severity})`);
      });
    }
  }

  async saveReport(results, outputPath) {
    try {
      const reportData = {
        ...results,
        generatedAt: new Date().toISOString(),
        version: '1.0.0'
      };

      if (outputPath.endsWith('.json')) {
        await fs.writeJSON(outputPath, reportData, { spaces: 2 });
        console.log(`\n💾 Report saved to: ${outputPath}`);
      } else {
        // Generate markdown report
        const markdown = this.generateMarkdownReport(results);
        await fs.writeFile(outputPath, markdown);
        console.log(`\n💾 Report saved to: ${outputPath}`);
      }
    } catch (error) {
      console.error(`❌ Failed to save report: ${error.message}`);
    }
  }

  generateMarkdownReport(results) {
    let markdown = `# DevOps Excellence Scanner Report\n\n`;
    markdown += `**Generated:** ${new Date(results.timestamp).toLocaleString()}\n`;
    markdown += `**Files Analyzed:** ${results.totalFiles}\n\n`;

    if (results.codeAnalysis) {
      markdown += `## Code Analysis\n\n`;
      const metrics = results.codeAnalysis.metrics;
      markdown += `- Code Quality: ${Math.round(metrics.codeQuality)}/100\n`;
      markdown += `- Security: ${Math.round(metrics.security)}/100\n`;
      markdown += `- Documentation: ${Math.round(metrics.documentation)}/100\n`;
      markdown += `- Test Coverage: ${Math.round(metrics.testCoverage)}/100\n\n`;
    }

    if (results.securityAnalysis) {
      markdown += `## Security Analysis\n\n`;
      const summary = results.securityAnalysis.summary;
      markdown += `- Total Vulnerabilities: ${summary.totalVulnerabilities}\n`;
      markdown += `- Average Security Score: ${Math.round(summary.averageScore)}/100\n\n`;
    }

    if (results.bestPracticesAnalysis) {
      markdown += `## Best Practices Analysis\n\n`;
      const summary = results.bestPracticesAnalysis.summary;
      markdown += `- Overall Score: ${Math.round(summary.overallScore)}/100\n\n`;
    }

    return markdown;
  }

  detectLanguage(filename) {
    const ext = path.extname(filename).toLowerCase();
    const langMap = {
      '.js': 'javascript', '.jsx': 'javascript', '.ts': 'typescript', '.tsx': 'typescript',
      '.py': 'python', '.java': 'java', '.cs': 'csharp', '.go': 'go',
      '.rs': 'rust', '.php': 'php', '.rb': 'ruby', '.cpp': 'cpp', '.c': 'c'
    };
    return langMap[ext] || 'unknown';
  }

  detectPrimaryLanguage(files) {
    const langCounts = {};
    
    for (const file of files) {
      const lang = this.detectLanguage(file.originalname);
      langCounts[lang] = (langCounts[lang] || 0) + 1;
    }

    return Object.entries(langCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'javascript';
  }
}

// CLI Interface
async function main() {
  const argv = yargs(hideBin(process.argv))
    .command('scan <path>', 'Scan a project directory', (yargs) => {
      yargs.positional('path', {
        describe: 'Path to the project directory',
        type: 'string'
      });
    })
    .option('output', {
      alias: 'o',
      describe: 'Output file for the report (JSON or Markdown)',
      type: 'string'
    })
    .option('exclude', {
      alias: 'e',
      describe: 'Exclude patterns (glob)',
      type: 'array',
      default: []
    })
    .option('skip-code', {
      describe: 'Skip code analysis',
      type: 'boolean',
      default: false
    })
    .option('skip-security', {
      describe: 'Skip security analysis',
      type: 'boolean',
      default: false
    })
    .option('skip-best-practices', {
      describe: 'Skip best practices analysis',
      type: 'boolean',
      default: false
    })
    .option('use-external-tools', {
      describe: 'Use external security tools (if available)',
      type: 'boolean',
      default: false
    })
    .option('verbose', {
      alias: 'v',
      describe: 'Verbose output',
      type: 'boolean',
      default: false
    })
    .help()
    .argv;

  if (argv._.includes('scan')) {
    const scanner = new DevOpsScanner();
    
    // Check if project path exists
    if (!fs.existsSync(argv.path)) {
      console.error(`❌ Project path does not exist: ${argv.path}`);
      process.exit(1);
    }

    const options = {
      projectPath: path.resolve(argv.path),
      exclude: argv.exclude,
      skipCode: argv.skipCode,
      skipSecurity: argv.skipSecurity,
      skipBestPractices: argv.skipBestPractices,
      useExternalTools: argv.useExternalTools,
      verbose: argv.verbose,
      output: argv.output
    };

    await scanner.scanProject(argv.path, options);
  } else if (argv._.includes('tools')) {
    // Show available security tools
    const externalTools = new ExternalSecurityTools();
    console.log('\n🛠️  Available Security Tools:');
    console.log('=' .repeat(50));
    
    const tools = externalTools.getToolStatus();
    for (const [name, tool] of Object.entries(tools)) {
      const status = tool.available ? '✅' : '❌';
      console.log(`${status} ${name} (${tool.languages.join(', ')})`);
    }

    if (Object.values(tools).some(tool => !tool.available)) {
      console.log('\n💡 To install missing tools:');
      await externalTools.installTools();
    }
  } else {
    console.log('DevOps Excellence Scanner');
    console.log('Usage: node cli.js scan <path> [options]');
    console.log('       node cli.js tools (show available security tools)');
    console.log('\nFor detailed help: node cli.js --help');
  }
}

// Run CLI
if (require.main === module) {
  main().catch(error => {
    console.error('❌ CLI Error:', error.message);
    process.exit(1);
  });
}

module.exports = DevOpsScanner;