const fs = require('fs-extra');
const path = require('path');
const SecurityAnalyzer = require('./securityAnalyzer');
const BestPracticesAnalyzer = require('./bestPracticesAnalyzer');

class CodeAnalyzer {
  constructor() {
    // Initialize sub-analyzers
    this.securityAnalyzer = new SecurityAnalyzer();
    this.bestPracticesAnalyzer = new BestPracticesAnalyzer();
    
    // Language detection patterns
    this.languagePatterns = {
      javascript: ['.js', '.jsx', '.ts', '.tsx', '.vue'],
      python: ['.py', '.pyw', '.pyi'],
      java: ['.java', '.jar'],
      csharp: ['.cs', '.csx'],
      php: ['.php', '.phtml'],
      ruby: ['.rb', '.rbw'],
      go: ['.go'],
      rust: ['.rs'],
      kotlin: ['.kt', '.kts'],
      swift: ['.swift'],
      cpp: ['.cpp', '.cc', '.cxx', '.c++', '.hpp', '.h++'],
      c: ['.c', '.h'],
      scala: ['.scala', '.sc'],
      dart: ['.dart'],
      r: ['.r', '.R'],
      sql: ['.sql'],
      shell: ['.sh', '.bash', '.zsh'],
      yaml: ['.yml', '.yaml'],
      json: ['.json'],
      xml: ['.xml'],
      html: ['.html', '.htm'],
      css: ['.css', '.scss', '.sass', '.less']
    };

    // Modern framework and technology patterns
    this.modernPatterns = {
      frameworks: {
        react: ['react', 'jsx', 'useState', 'useEffect', 'createRoot'],
        vue: ['vue', 'v-if', 'v-for', 'composition-api'],
        angular: ['@angular', '@Component', '@Injectable', 'NgModule'],
        spring: ['@SpringBootApplication', '@RestController', '@Service'],
        django: ['django', 'models.Model', 'views.py'],
        flask: ['from flask', 'Flask(__name__)'],
        express: ['express()', 'app.get', 'app.post'],
        fastapi: ['FastAPI', '@app.get', '@app.post'],
        nextjs: ['next/router', 'getServerSideProps', 'getStaticProps'],
        svelte: ['svelte', '{#if}', '{#each}']
      },
      cloud: {
        aws: ['boto3', 'aws-sdk', 'lambda_handler', 'cloudformation'],
        azure: ['azure-', 'Microsoft.Azure', 'az login'],
        gcp: ['google-cloud', 'gcloud', 'from google.cloud'],
        kubernetes: ['apiVersion:', 'kind:', 'metadata:', 'spec:'],
        docker: ['FROM ', 'RUN ', 'COPY ', 'EXPOSE ']
      },
      databases: {
        mongodb: ['mongoose', 'MongoClient', 'db.collection'],
        postgresql: ['psycopg2', 'postgresql://', 'SELECT * FROM'],
        redis: ['redis.Redis', 'REDIS_URL', 'redis-cli'],
        elasticsearch: ['elasticsearch', 'es.search', 'elastic']
      },
      testing: {
        jest: ['describe(', 'it(', 'expect(', 'jest.fn()'],
        pytest: ['pytest', 'def test_', 'assert '],
        junit: ['@Test', 'Assert.assertEquals', 'junit']
      }
    };
  }

  async analyzeFiles(files) {
    const results = {
      summary: {
        totalFiles: files.length,
        languages: {},
        frameworks: [],
        technologies: [],
        patterns: {},
        securitySummary: {
          totalVulnerabilities: 0,
          criticalIssues: 0,
          averageSecurityScore: 0
        },
        bestPracticesSummary: {
          overallScore: 0,
          totalViolations: 0,
          recommendations: []
        }
      },
      files: [],
      metrics: {
        codeQuality: 0,
        testCoverage: 0,
        documentation: 0,
        modernization: 0,
        security: 0,
        bestPractices: 0
      },
      securityReport: null,
      bestPracticesReport: null
    };

    for (const file of files) {
      try {
        const analysis = await this.analyzeFile(file);
        results.files.push(analysis);
        
        // Update summary
        this.updateSummary(results.summary, analysis);
      } catch (error) {
        console.error(`Error analyzing file ${file.originalname}:`, error);
        results.files.push({
          filename: file.originalname,
          error: error.message,
          language: 'unknown'
        });
      }
    }

    // Run comprehensive security analysis
    const securityResults = [];
    for (const file of files) {
      try {
        const content = await fs.readFile(file.path, 'utf-8');
        const language = this.detectLanguage(path.extname(file.originalname).toLowerCase(), content);
        const securityAnalysis = await this.securityAnalyzer.analyzeFile(file.path, content, language);
        securityResults.push(securityAnalysis);
      } catch (error) {
        console.error(`Security analysis error for ${file.originalname}:`, error);
      }
    }

    // Run best practices analysis
    const bestPracticesResults = await this.bestPracticesAnalyzer.analyzeFiles(files);

    // Generate comprehensive reports
    results.securityReport = await this.securityAnalyzer.generateSecurityReport(securityResults);
    results.bestPracticesReport = bestPracticesResults;

    // Update summary with security and best practices data
    this.updateSecuritySummary(results.summary, results.securityReport);
    this.updateBestPracticesSummary(results.summary, results.bestPracticesReport);

    // Calculate overall metrics
    this.calculateOverallMetrics(results);

    return results;
  }

  async analyzeFile(file) {
    const content = await fs.readFile(file.path, 'utf-8');
    const extension = path.extname(file.originalname).toLowerCase();
    const language = this.detectLanguage(extension, content);

    const analysis = {
      filename: file.originalname,
      path: file.path,
      size: file.size,
      language: language,
      extension: extension,
      lines: content.split('\n').length,
      characters: content.length,
      patterns: this.detectPatterns(content, language),
      quality: this.analyzeCodeQuality(content, language),
      security: this.analyzeSecurity(content, language),
      complexity: this.analyzeComplexity(content, language),
      securityFindings: null,
      bestPracticesFindings: null
    };

    return analysis;
  }

  detectLanguage(extension, content) {
    // First try extension-based detection
    for (const [lang, extensions] of Object.entries(this.languagePatterns)) {
      if (extensions.includes(extension)) {
        return lang;
      }
    }

    // Fallback to content-based detection
    if (content.includes('<?php')) return 'php';
    if (content.includes('#!/bin/bash') || content.includes('#!/bin/sh')) return 'shell';
    if (content.includes('package main') && content.includes('func main()')) return 'go';
    if (content.includes('fn main()')) return 'rust';
    if (content.includes('public static void main')) return 'java';
    if (content.includes('def __init__') || content.includes('import ')) return 'python';

    return 'unknown';
  }

  detectPatterns(content, language) {
    const patterns = {
      frameworks: [],
      cloud: [],
      databases: [],
      testing: [],
      ci_cd: [],
      security: [],
      performance: []
    };

    const contentLower = content.toLowerCase();

    // Detect frameworks
    for (const [framework, keywords] of Object.entries(this.modernPatterns.frameworks)) {
      if (keywords.some(keyword => contentLower.includes(keyword.toLowerCase()))) {
        patterns.frameworks.push(framework);
      }
    }

    // Detect cloud patterns
    for (const [cloud, keywords] of Object.entries(this.modernPatterns.cloud)) {
      if (keywords.some(keyword => contentLower.includes(keyword.toLowerCase()))) {
        patterns.cloud.push(cloud);
      }
    }

    // Detect database patterns
    for (const [db, keywords] of Object.entries(this.modernPatterns.databases)) {
      if (keywords.some(keyword => contentLower.includes(keyword.toLowerCase()))) {
        patterns.databases.push(db);
      }
    }

    // Detect testing patterns
    for (const [test, keywords] of Object.entries(this.modernPatterns.testing)) {
      if (keywords.some(keyword => contentLower.includes(keyword.toLowerCase()))) {
        patterns.testing.push(test);
      }
    }

    // Detect CI/CD patterns
    if (contentLower.includes('pipeline') || contentLower.includes('stages:') || 
        contentLower.includes('jobs:') || contentLower.includes('workflow')) {
      patterns.ci_cd.push('pipeline');
    }

    // Detect security patterns
    if (contentLower.includes('authentication') || contentLower.includes('authorization') ||
        contentLower.includes('jwt') || contentLower.includes('oauth')) {
      patterns.security.push('auth');
    }

    // Detect performance patterns
    if (contentLower.includes('cache') || contentLower.includes('redis') ||
        contentLower.includes('memcached') || contentLower.includes('optimization')) {
      patterns.performance.push('caching');
    }

    return patterns;
  }

  analyzeCodeQuality(content, language) {
    const lines = content.split('\n');
    let score = 70; // Base score

    // Comments ratio
    const commentLines = lines.filter(line => {
      const trimmed = line.trim();
      return trimmed.startsWith('//') || trimmed.startsWith('#') || 
             trimmed.startsWith('/*') || trimmed.startsWith('*') ||
             trimmed.startsWith('"""') || trimmed.startsWith("'''");
    }).length;
    
    const commentRatio = commentLines / lines.length;
    score += Math.min(commentRatio * 100, 20); // Max 20 points for comments

    // Function/method detection
    const functionPatterns = [
      'function ', 'def ', 'public ', 'private ', 'protected ',
      'async ', 'const ', 'let ', 'var '
    ];
    
    const functionLines = lines.filter(line => 
      functionPatterns.some(pattern => line.includes(pattern))
    ).length;
    
    if (functionLines > 0) score += 10;

    // Error handling
    if (content.includes('try') && content.includes('catch') ||
        content.includes('except') || content.includes('rescue')) {
      score += 10;
    }

    // Code organization (imports, modules)
    if (content.includes('import ') || content.includes('require(') ||
        content.includes('#include') || content.includes('using ')) {
      score += 5;
    }

    return Math.min(Math.max(score, 0), 100);
  }

  analyzeSecurity(content, language) {
    let score = 50; // Base score
    const contentLower = content.toLowerCase();

    // Security good practices
    if (contentLower.includes('bcrypt') || contentLower.includes('scrypt') ||
        contentLower.includes('argon2')) {
      score += 15;
    }

    if (contentLower.includes('csrf') || contentLower.includes('xss') ||
        contentLower.includes('sanitize')) {
      score += 10;
    }

    if (contentLower.includes('https') || contentLower.includes('ssl') ||
        contentLower.includes('tls')) {
      score += 10;
    }

    // Security vulnerabilities (negative points)
    if (contentLower.includes('md5') || contentLower.includes('sha1')) {
      score -= 10;
    }

    if (contentLower.includes('eval(') || contentLower.includes('exec(')) {
      score -= 15;
    }

    if (contentLower.includes('password') && contentLower.includes('=') &&
        !contentLower.includes('hash')) {
      score -= 10;
    }

    return Math.min(Math.max(score, 0), 100);
  }

  analyzeComplexity(content, language) {
    const lines = content.split('\n');
    let complexity = 1; // Base complexity

    // Cyclomatic complexity indicators
    const complexityKeywords = [
      'if ', 'else ', 'elif ', 'while ', 'for ', 'switch ',
      'case ', 'catch ', 'except ', '&&', '||', '?'
    ];

    for (const line of lines) {
      for (const keyword of complexityKeywords) {
        if (line.includes(keyword)) {
          complexity++;
        }
      }
    }

    // Nested structure detection
    let maxIndentation = 0;
    for (const line of lines) {
      const indentation = line.length - line.trimStart().length;
      maxIndentation = Math.max(maxIndentation, indentation);
    }

    complexity += Math.floor(maxIndentation / 4); // Assuming 4-space indentation

    return Math.min(complexity, 50); // Cap at 50
  }

  updateSummary(summary, fileAnalysis) {
    // Update language count
    if (!summary.languages[fileAnalysis.language]) {
      summary.languages[fileAnalysis.language] = 0;
    }
    summary.languages[fileAnalysis.language]++;

    // Update frameworks and technologies
    for (const framework of fileAnalysis.patterns.frameworks) {
      if (!summary.frameworks.includes(framework)) {
        summary.frameworks.push(framework);
      }
    }

    for (const tech of [...fileAnalysis.patterns.cloud, ...fileAnalysis.patterns.databases]) {
      if (!summary.technologies.includes(tech)) {
        summary.technologies.push(tech);
      }
    }
  }

  calculateOverallMetrics(results) {
    const files = results.files.filter(f => !f.error);
    
    if (files.length === 0) {
      return;
    }

    // Calculate averages
    results.metrics.codeQuality = files.reduce((sum, f) => sum + (f.quality || 0), 0) / files.length;
    results.metrics.security = files.reduce((sum, f) => sum + (f.security || 0), 0) / files.length;
    
    // Test coverage estimation based on test files
    const testFiles = files.filter(f => 
      f.filename.includes('test') || f.filename.includes('spec') ||
      f.patterns.testing.length > 0
    );
    results.metrics.testCoverage = Math.min((testFiles.length / files.length) * 100, 100);

    // Documentation score based on README, comments, etc.
    const docFiles = files.filter(f => 
      f.filename.toLowerCase().includes('readme') ||
      f.filename.toLowerCase().includes('doc') ||
      f.extension === '.md'
    );
    results.metrics.documentation = Math.min(((docFiles.length / files.length) * 50) + 
      (results.metrics.codeQuality * 0.3), 100);

    // Modernization score based on frameworks and patterns
    const modernFrameworks = results.summary.frameworks.length;
    const cloudTech = results.summary.technologies.filter(t => 
      ['aws', 'azure', 'gcp', 'kubernetes', 'docker'].includes(t)
    ).length;
    
    results.metrics.modernization = Math.min((modernFrameworks * 15) + (cloudTech * 10) + 30, 100);

    // Calculate best practices score
    if (results.bestPracticesReport) {
      results.metrics.bestPractices = results.bestPracticesReport.summary.overallScore || 0;
    }

    // Update security metrics
    if (results.securityReport) {
      results.metrics.security = results.securityReport.summary.averageScore || 0;
    }
  }

  updateSecuritySummary(summary, securityReport) {
    if (!securityReport) return;
    
    summary.securitySummary.totalVulnerabilities = securityReport.summary.totalVulnerabilities;
    summary.securitySummary.criticalIssues = securityReport.severityBreakdown.critical;
    summary.securitySummary.averageSecurityScore = securityReport.summary.averageScore;
  }

  updateBestPracticesSummary(summary, bestPracticesReport) {
    if (!bestPracticesReport) return;
    
    summary.bestPracticesSummary.overallScore = bestPracticesReport.summary.overallScore;
    summary.bestPracticesSummary.totalViolations = bestPracticesReport.violations.length;
    summary.bestPracticesSummary.recommendations = bestPracticesReport.recommendations.slice(0, 5);
  }
}

module.exports = CodeAnalyzer;