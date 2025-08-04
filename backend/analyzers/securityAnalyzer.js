const fs = require('fs-extra');
const path = require('path');
const crypto = require('crypto');
const validator = require('validator');
const safeRegex = require('safe-regex');

class SecurityAnalyzer {
  constructor() {
    this.vulnerabilityPatterns = {
      // SQL Injection patterns
      sqlInjection: [
        /\$[A-Za-z_][A-Za-z0-9_]*\s*\.\s*query\s*\(\s*['"]/gi,
        /execute\s*\(\s*['"]/gi,
        /query\s*\(\s*['"]/gi,
        /prepare\s*\(\s*['"]/gi,
        /SELECT\s+.*\s+FROM\s+.*\s+WHERE\s+.*=\s*\$\d+/gi,
        /\$\{\s*[\w.]+\s*\}/gi, // Template literals with variables
      ],

      // Cross-Site Scripting (XSS)
      xss: [
        /innerHTML\s*=\s*[^;]+\+/gi,
        /outerHTML\s*=\s*[^;]+\+/gi,
        /document\.write\s*\(/gi,
        /\.html\s*\(\s*[^)]*\+/gi,
        /dangerouslySetInnerHTML/gi,
        /v-html\s*=/gi, // Vue.js
      ],

      // Cross-Site Request Forgery (CSRF)
      csrf: [
        /POST.*without.*csrf/gi,
        /form.*method.*post.*(?!.*csrf)/gi,
      ],

      // Insecure cryptography
      weakCrypto: [
        /md5\s*\(/gi,
        /sha1\s*\(/gi,
        /des\s*\(/gi,
        /rc4\s*\(/gi,
        /\.digest\s*\(\s*['"]md5['"]/gi,
        /\.digest\s*\(\s*['"]sha1['"]/gi,
        /Math\.random\s*\(\s*\)/gi, // for security-sensitive operations
      ],

      // Command injection
      commandInjection: [
        /exec\s*\(\s*[^)]*\+/gi,
        /system\s*\(\s*[^)]*\+/gi,
        /shell_exec\s*\(\s*[^)]*\+/gi,
        /eval\s*\(\s*[^)]*\+/gi,
        /subprocess\.call\s*\(\s*[^)]*\+/gi,
        /os\.system\s*\(\s*[^)]*\+/gi,
      ],

      // Path traversal
      pathTraversal: [
        /\.\.\//gi,
        /\.\.\\\/gi,
        /file_get_contents\s*\(\s*\$_GET/gi,
        /readFile\s*\(\s*req\./gi,
        /open\s*\(\s*request\./gi,
      ],

      // Hardcoded secrets
      hardcodedSecrets: [
        /password\s*=\s*['"][^'"]{4,}['"]/gi,
        /api[_-]?key\s*=\s*['"][^'"]{10,}['"]/gi,
        /secret\s*=\s*['"][^'"]{8,}['"]/gi,
        /token\s*=\s*['"][^'"]{10,}['"]/gi,
        /private[_-]?key\s*=\s*['"][^'"]{20,}['"]/gi,
      ],

      // Insecure HTTP
      insecureHttp: [
        /http:\/\//gi,
        /allowInsecure\s*:\s*true/gi,
        /verify\s*:\s*false/gi,
        /rejectUnauthorized\s*:\s*false/gi,
      ],

      // Insecure deserialization
      insecureDeserialization: [
        /pickle\.loads/gi,
        /yaml\.load\s*\([^)]*\)/gi, // without safe_load
        /unserialize\s*\(/gi,
        /JSON\.parse\s*\(\s*[^)]*req\./gi,
      ],

      // LDAP injection
      ldapInjection: [
        /\(\s*\w+\s*=\s*\$\w+\s*\)/gi,
        /ldap_search\s*\([^)]*\$\w+/gi,
      ],

      // XML External Entity (XXE)
      xxe: [
        /<!ENTITY/gi,
        /SYSTEM\s+['"][^'"]*['"]/gi,
        /parseXml.*\(\s*[^)]*req\./gi,
      ],

      // Server-Side Request Forgery (SSRF)
      ssrf: [
        /requests\.get\s*\(\s*[^)]*req\./gi,
        /fetch\s*\(\s*[^)]*req\./gi,
        /urllib\.request\s*\(\s*[^)]*req\./gi,
        /http\.get\s*\(\s*[^)]*req\./gi,
      ],

      // Race conditions
      raceConditions: [
        /if\s*\(\s*!file_exists\s*\([^)]+\)\s*\)\s*{[^}]*fopen/gi,
        /if\s*\(\s*!fs\.existsSync\s*\([^)]+\)\s*\)[^{]*{[^}]*fs\.writeFile/gi,
      ],

      // Improper authentication
      authIssues: [
        /auth\s*=\s*false/gi,
        /authenticate\s*:\s*false/gi,
        /bypassAuth/gi,
        /noAuth/gi,
        /skipAuth/gi,
      ],

      // Information disclosure
      infoDisclosure: [
        /console\.log\s*\(\s*[^)]*password/gi,
        /print\s*\(\s*[^)]*password/gi,
        /echo\s+[^;]*\$password/gi,
        /debug\s*=\s*true/gi,
        /\.printStackTrace\s*\(\s*\)/gi,
      ],

      // Insecure random
      insecureRandom: [
        /Math\.random\s*\(\s*\)/gi, // when used for security
        /rand\s*\(\s*\)/gi,
        /srand\s*\(/gi,
        /mt_rand\s*\(/gi,
      ],

      // Buffer overflow (C/C++)
      bufferOverflow: [
        /strcpy\s*\(/gi,
        /strcat\s*\(/gi,
        /sprintf\s*\(/gi,
        /gets\s*\(/gi,
        /scanf\s*\(/gi,
      ],

      // JavaScript-specific vulnerabilities
      jsVulnerabilities: [
        /document\.location\s*=\s*[^;]*req\./gi,
        /window\.location\s*=\s*[^;]*req\./gi,
        /postMessage\s*\(\s*[^,]*,\s*['"][*]['"][^)]*\)/gi,
        /addEventListener\s*\(\s*['"]message['"][^}]*(?!origin)/gi,
      ],

      // Python-specific vulnerabilities
      pythonVulnerabilities: [
        /exec\s*\(\s*[^)]*input\s*\(\s*\)/gi,
        /eval\s*\(\s*[^)]*input\s*\(\s*\)/gi,
        /os\.system\s*\(\s*[^)]*input\s*\(\s*\)/gi,
        /subprocess\.call\s*\(\s*[^)]*input\s*\(\s*\)/gi,
      ],

      // Java-specific vulnerabilities
      javaVulnerabilities: [
        /Runtime\.getRuntime\s*\(\s*\)\.exec\s*\(/gi,
        /ProcessBuilder\s*\([^)]*request\./gi,
        /Class\.forName\s*\([^)]*request\./gi,
        /Cipher\.getInstance\s*\(\s*['"]DES['"][^)]*\)/gi,
      ],

      // PHP-specific vulnerabilities
      phpVulnerabilities: [
        /\$_GET\[[^]]+\]/gi,
        /\$_POST\[[^]]+\]/gi,
        /\$_REQUEST\[[^]]+\]/gi,
        /extract\s*\(\s*\$_/gi,
        /include\s*\(\s*\$_/gi,
        /require\s*\(\s*\$_/gi,
      ],
    };

    this.bestPractices = {
      // Security headers
      securityHeaders: [
        'Content-Security-Policy',
        'X-Frame-Options',
        'X-Content-Type-Options',
        'Strict-Transport-Security',
        'X-XSS-Protection',
      ],

      // Secure coding practices
      secureCoding: [
        'parameterized queries',
        'input validation',
        'output encoding',
        'error handling',
        'logging',
        'authentication',
        'authorization',
        'session management',
      ],

      // OWASP Top 10 categories
      owaspTop10: [
        'Injection',
        'Broken Authentication',
        'Sensitive Data Exposure',
        'XML External Entities',
        'Broken Access Control',
        'Security Misconfiguration',
        'Cross-Site Scripting',
        'Insecure Deserialization',
        'Using Components with Known Vulnerabilities',
        'Insufficient Logging & Monitoring',
      ],
    };
  }

  async analyzeFile(filePath, content, language) {
    const findings = {
      vulnerabilities: [],
      warnings: [],
      bestPractices: [],
      severity: 'low',
      score: 100,
    };

    try {
      // Check for various vulnerability patterns
      await this.checkVulnerabilities(content, language, findings);
      
      // Check for best practices
      await this.checkBestPractices(content, language, findings);
      
      // Check for language-specific issues
      await this.checkLanguageSpecific(content, language, findings);
      
      // Calculate overall security score
      this.calculateSecurityScore(findings);
      
      // Determine severity
      this.determineSeverity(findings);

    } catch (error) {
      console.error(`Error in security analysis for ${filePath}:`, error);
      findings.warnings.push({
        type: 'analysis_error',
        message: `Security analysis failed: ${error.message}`,
        line: 0,
      });
    }

    return findings;
  }

  async checkVulnerabilities(content, language, findings) {
    const lines = content.split('\n');

    // Check each vulnerability pattern
    for (const [category, patterns] of Object.entries(this.vulnerabilityPatterns)) {
      for (const pattern of patterns) {
        let match;
        const regex = new RegExp(pattern.source, pattern.flags);
        
        while ((match = regex.exec(content)) !== null) {
          const lineNumber = content.substring(0, match.index).split('\n').length;
          const line = lines[lineNumber - 1] || '';
          
          findings.vulnerabilities.push({
            type: category,
            message: this.getVulnerabilityMessage(category),
            line: lineNumber,
            code: line.trim(),
            severity: this.getVulnerabilitySeverity(category),
            cwe: this.getCWE(category),
            recommendation: this.getRecommendation(category),
          });
        }
      }
    }
  }

  async checkBestPractices(content, language, findings) {
    const contentLower = content.toLowerCase();

    // Check for security headers (if web application)
    if (this.isWebApplication(content, language)) {
      for (const header of this.bestPractices.securityHeaders) {
        if (!contentLower.includes(header.toLowerCase())) {
          findings.bestPractices.push({
            type: 'missing_security_header',
            message: `Missing security header: ${header}`,
            recommendation: `Add ${header} header for enhanced security`,
            category: 'Security Headers',
          });
        }
      }
    }

    // Check for proper error handling
    if (!this.hasProperErrorHandling(content, language)) {
      findings.bestPractices.push({
        type: 'error_handling',
        message: 'Insufficient error handling detected',
        recommendation: 'Implement comprehensive try-catch blocks and error logging',
        category: 'Error Handling',
      });
    }

    // Check for input validation
    if (!this.hasInputValidation(content, language)) {
      findings.bestPractices.push({
        type: 'input_validation',
        message: 'Missing input validation',
        recommendation: 'Implement input validation for all user inputs',
        category: 'Input Validation',
      });
    }

    // Check for logging
    if (!this.hasLogging(content, language)) {
      findings.bestPractices.push({
        type: 'logging',
        message: 'Insufficient logging detected',
        recommendation: 'Implement comprehensive security event logging',
        category: 'Logging',
      });
    }
  }

  async checkLanguageSpecific(content, language, findings) {
    switch (language) {
      case 'javascript':
      case 'typescript':
        this.checkJavaScriptSecurity(content, findings);
        break;
      case 'python':
        this.checkPythonSecurity(content, findings);
        break;
      case 'java':
        this.checkJavaSecurity(content, findings);
        break;
      case 'php':
        this.checkPHPSecurity(content, findings);
        break;
      case 'csharp':
        this.checkCSharpSecurity(content, findings);
        break;
      case 'go':
        this.checkGoSecurity(content, findings);
        break;
      case 'rust':
        this.checkRustSecurity(content, findings);
        break;
    }
  }

  checkJavaScriptSecurity(content, findings) {
    // Check for unsafe DOM manipulation
    if (/innerHTML\s*=/gi.test(content) && !/DOMPurify/gi.test(content)) {
      findings.warnings.push({
        type: 'unsafe_dom',
        message: 'Unsafe DOM manipulation detected',
        recommendation: 'Use DOMPurify or similar sanitization library',
        severity: 'medium',
      });
    }

    // Check for prototype pollution
    if (/\[\s*['"]__proto__['"]\s*\]/gi.test(content)) {
      findings.vulnerabilities.push({
        type: 'prototype_pollution',
        message: 'Potential prototype pollution vulnerability',
        severity: 'high',
        cwe: 'CWE-1321',
      });
    }

    // Check for insecure random usage
    if (/Math\.random\(\).*password|Math\.random\(\).*token|Math\.random\(\).*secret/gi.test(content)) {
      findings.vulnerabilities.push({
        type: 'weak_random',
        message: 'Math.random() used for security-sensitive operations',
        severity: 'medium',
        recommendation: 'Use crypto.randomBytes() or crypto.getRandomValues()',
      });
    }
  }

  checkPythonSecurity(content, findings) {
    // Check for pickle usage
    if (/pickle\.loads?/gi.test(content)) {
      findings.vulnerabilities.push({
        type: 'insecure_deserialization',
        message: 'Unsafe pickle deserialization',
        severity: 'high',
        cwe: 'CWE-502',
        recommendation: 'Use safer serialization formats like JSON',
      });
    }

    // Check for shell=True in subprocess
    if (/subprocess\.[^(]*\([^)]*shell\s*=\s*True/gi.test(content)) {
      findings.vulnerabilities.push({
        type: 'command_injection',
        message: 'subprocess with shell=True can lead to command injection',
        severity: 'high',
        recommendation: 'Avoid shell=True or use shlex.quote() for arguments',
      });
    }
  }

  checkJavaSecurity(content, findings) {
    // Check for SQL injection in JDBC
    if (/Statement\s+\w+\s*=.*\.createStatement\(\)/gi.test(content)) {
      findings.warnings.push({
        type: 'sql_injection_risk',
        message: 'Using Statement instead of PreparedStatement',
        recommendation: 'Use PreparedStatement for parameterized queries',
        severity: 'medium',
      });
    }

    // Check for XML parsing vulnerabilities
    if (/DocumentBuilderFactory/gi.test(content) && !/setFeature.*XMLConstants\.FEATURE_SECURE_PROCESSING/gi.test(content)) {
      findings.vulnerabilities.push({
        type: 'xxe',
        message: 'XML parser not configured securely',
        severity: 'high',
        recommendation: 'Configure XML parser with secure features disabled',
      });
    }
  }

  checkPHPSecurity(content, findings) {
    // Check for register_globals simulation
    if (/extract\s*\(\s*\$_/gi.test(content)) {
      findings.vulnerabilities.push({
        type: 'variable_contamination',
        message: 'Using extract() with user input',
        severity: 'high',
        recommendation: 'Avoid extract() with user-controlled data',
      });
    }

    // Check for file inclusion vulnerabilities
    if (/include\s*\(\s*\$_|require\s*\(\s*\$_/gi.test(content)) {
      findings.vulnerabilities.push({
        type: 'file_inclusion',
        message: 'File inclusion with user input',
        severity: 'critical',
        cwe: 'CWE-98',
        recommendation: 'Validate and whitelist included files',
      });
    }
  }

  checkCSharpSecurity(content, findings) {
    // Check for SQL injection in Entity Framework raw queries
    if (/FromSqlRaw\s*\([^)]*\+/gi.test(content)) {
      findings.vulnerabilities.push({
        type: 'sql_injection',
        message: 'SQL injection in Entity Framework raw query',
        severity: 'high',
        recommendation: 'Use parameterized queries with FromSqlRaw',
      });
    }
  }

  checkGoSecurity(content, findings) {
    // Check for command injection in exec
    if (/exec\.Command\s*\([^)]*\+/gi.test(content)) {
      findings.vulnerabilities.push({
        type: 'command_injection',
        message: 'Command injection in exec.Command',
        severity: 'high',
        recommendation: 'Validate and sanitize command arguments',
      });
    }
  }

  checkRustSecurity(content, findings) {
    // Check for unsafe blocks
    if (/unsafe\s*{/gi.test(content)) {
      findings.warnings.push({
        type: 'unsafe_code',
        message: 'Unsafe code block detected',
        recommendation: 'Review unsafe code for memory safety',
        severity: 'medium',
      });
    }
  }

  // Helper methods
  isWebApplication(content, language) {
    const webPatterns = [
      'express', 'flask', 'django', 'spring', 'asp.net',
      'http.server', 'gin', 'echo', 'fiber', 'actix-web'
    ];
    const contentLower = content.toLowerCase();
    return webPatterns.some(pattern => contentLower.includes(pattern));
  }

  hasProperErrorHandling(content, language) {
    const errorPatterns = ['try', 'catch', 'except', 'rescue', 'Result<', 'Option<'];
    const contentLower = content.toLowerCase();
    return errorPatterns.some(pattern => contentLower.includes(pattern));
  }

  hasInputValidation(content, language) {
    const validationPatterns = [
      'validator', 'validate', 'sanitize', 'escape',
      'isValid', 'checkInput', 'validateInput'
    ];
    const contentLower = content.toLowerCase();
    return validationPatterns.some(pattern => contentLower.includes(pattern));
  }

  hasLogging(content, language) {
    const loggingPatterns = [
      'console.log', 'logger', 'log.', 'print', 'println',
      'winston', 'bunyan', 'pino', 'logrus'
    ];
    const contentLower = content.toLowerCase();
    return loggingPatterns.some(pattern => contentLower.includes(pattern));
  }

  getVulnerabilityMessage(category) {
    const messages = {
      sqlInjection: 'SQL injection vulnerability detected',
      xss: 'Cross-site scripting (XSS) vulnerability detected',
      csrf: 'Cross-site request forgery (CSRF) vulnerability detected',
      weakCrypto: 'Weak cryptographic algorithm detected',
      commandInjection: 'Command injection vulnerability detected',
      pathTraversal: 'Path traversal vulnerability detected',
      hardcodedSecrets: 'Hardcoded secrets detected',
      insecureHttp: 'Insecure HTTP usage detected',
      insecureDeserialization: 'Insecure deserialization detected',
      ldapInjection: 'LDAP injection vulnerability detected',
      xxe: 'XML External Entity (XXE) vulnerability detected',
      ssrf: 'Server-Side Request Forgery (SSRF) vulnerability detected',
      raceConditions: 'Race condition vulnerability detected',
      authIssues: 'Authentication bypass detected',
      infoDisclosure: 'Information disclosure detected',
      insecureRandom: 'Insecure random number generation',
      bufferOverflow: 'Buffer overflow vulnerability detected',
    };
    return messages[category] || 'Security issue detected';
  }

  getVulnerabilitySeverity(category) {
    const severityMap = {
      sqlInjection: 'critical',
      xss: 'high',
      commandInjection: 'critical',
      pathTraversal: 'high',
      hardcodedSecrets: 'high',
      insecureDeserialization: 'critical',
      xxe: 'high',
      ssrf: 'high',
      authIssues: 'critical',
      bufferOverflow: 'critical',
      weakCrypto: 'medium',
      csrf: 'medium',
      insecureHttp: 'medium',
      ldapInjection: 'medium',
      raceConditions: 'medium',
      infoDisclosure: 'low',
      insecureRandom: 'low',
    };
    return severityMap[category] || 'medium';
  }

  getCWE(category) {
    const cweMap = {
      sqlInjection: 'CWE-89',
      xss: 'CWE-79',
      commandInjection: 'CWE-78',
      pathTraversal: 'CWE-22',
      weakCrypto: 'CWE-327',
      csrf: 'CWE-352',
      hardcodedSecrets: 'CWE-798',
      insecureDeserialization: 'CWE-502',
      xxe: 'CWE-611',
      ssrf: 'CWE-918',
      authIssues: 'CWE-287',
      bufferOverflow: 'CWE-120',
      infoDisclosure: 'CWE-200',
    };
    return cweMap[category] || 'CWE-693';
  }

  getRecommendation(category) {
    const recommendations = {
      sqlInjection: 'Use parameterized queries or prepared statements',
      xss: 'Sanitize and encode all user inputs before output',
      commandInjection: 'Validate and sanitize all command inputs',
      pathTraversal: 'Validate file paths and use allowlists',
      weakCrypto: 'Use strong cryptographic algorithms (AES, SHA-256+)',
      csrf: 'Implement CSRF tokens and SameSite cookies',
      hardcodedSecrets: 'Use environment variables or secure key management',
      insecureDeserialization: 'Use safe serialization formats and validate inputs',
      xxe: 'Disable external entity processing in XML parsers',
      ssrf: 'Validate and whitelist URLs, use network segmentation',
      authIssues: 'Implement proper authentication and session management',
      bufferOverflow: 'Use safe string functions and bounds checking',
      infoDisclosure: 'Remove sensitive information from error messages and logs',
    };
    return recommendations[category] || 'Review and fix the security issue';
  }

  calculateSecurityScore(findings) {
    let score = 100;
    
    // Deduct points for vulnerabilities
    for (const vuln of findings.vulnerabilities) {
      switch (vuln.severity) {
        case 'critical':
          score -= 25;
          break;
        case 'high':
          score -= 15;
          break;
        case 'medium':
          score -= 8;
          break;
        case 'low':
          score -= 3;
          break;
      }
    }

    // Deduct points for warnings
    score -= findings.warnings.length * 2;
    
    // Deduct points for missing best practices
    score -= findings.bestPractices.length * 1;

    findings.score = Math.max(0, score);
  }

  determineSeverity(findings) {
    const criticalCount = findings.vulnerabilities.filter(v => v.severity === 'critical').length;
    const highCount = findings.vulnerabilities.filter(v => v.severity === 'high').length;
    const mediumCount = findings.vulnerabilities.filter(v => v.severity === 'medium').length;

    if (criticalCount > 0) {
      findings.severity = 'critical';
    } else if (highCount > 2) {
      findings.severity = 'high';
    } else if (highCount > 0 || mediumCount > 3) {
      findings.severity = 'medium';
    } else {
      findings.severity = 'low';
    }
  }

  async generateSecurityReport(analysisResults) {
    const report = {
      summary: {
        totalFiles: analysisResults.length,
        vulnerableFiles: analysisResults.filter(r => r.vulnerabilities.length > 0).length,
        totalVulnerabilities: analysisResults.reduce((sum, r) => sum + r.vulnerabilities.length, 0),
        totalWarnings: analysisResults.reduce((sum, r) => sum + r.warnings.length, 0),
        averageScore: analysisResults.reduce((sum, r) => sum + r.score, 0) / analysisResults.length,
      },
      severityBreakdown: {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
      },
      topVulnerabilities: [],
      recommendations: [],
      complianceStatus: {},
    };

    // Calculate severity breakdown
    for (const result of analysisResults) {
      for (const vuln of result.vulnerabilities) {
        report.severityBreakdown[vuln.severity]++;
      }
    }

    // Get top vulnerabilities
    const allVulns = analysisResults.flatMap(r => r.vulnerabilities);
    const vulnCounts = {};
    
    for (const vuln of allVulns) {
      vulnCounts[vuln.type] = (vulnCounts[vuln.type] || 0) + 1;
    }

    report.topVulnerabilities = Object.entries(vulnCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([type, count]) => ({ type, count }));

    // Generate recommendations
    this.generateRecommendations(report, analysisResults);

    // Check compliance status
    this.checkCompliance(report, analysisResults);

    return report;
  }

  generateRecommendations(report, analysisResults) {
    const recommendations = new Set();

    for (const result of analysisResults) {
      for (const vuln of result.vulnerabilities) {
        if (vuln.recommendation) {
          recommendations.add(vuln.recommendation);
        }
      }
      
      for (const practice of result.bestPractices) {
        if (practice.recommendation) {
          recommendations.add(practice.recommendation);
        }
      }
    }

    report.recommendations = Array.from(recommendations).slice(0, 20);
  }

  checkCompliance(report, analysisResults) {
    // OWASP Top 10 compliance check
    const owaspIssues = new Set();
    for (const result of analysisResults) {
      for (const vuln of result.vulnerabilities) {
        if (vuln.type === 'sqlInjection') owaspIssues.add('A03:2021 – Injection');
        if (vuln.type === 'xss') owaspIssues.add('A03:2021 – Injection');
        if (vuln.type === 'authIssues') owaspIssues.add('A07:2021 – Identification and Authentication Failures');
        if (vuln.type === 'insecureDeserialization') owaspIssues.add('A08:2021 – Software and Data Integrity Failures');
        if (vuln.type === 'infoDisclosure') owaspIssues.add('A09:2021 – Security Logging and Monitoring Failures');
      }
    }

    report.complianceStatus.owaspTop10 = {
      compliant: owaspIssues.size === 0,
      issues: Array.from(owaspIssues),
    };

    // PCI DSS basic checks
    const pciIssues = [];
    if (report.severityBreakdown.critical > 0) pciIssues.push('Critical vulnerabilities found');
    if (report.severityBreakdown.high > 5) pciIssues.push('Too many high-severity vulnerabilities');

    report.complianceStatus.pciDss = {
      compliant: pciIssues.length === 0,
      issues: pciIssues,
    };
  }
}

module.exports = SecurityAnalyzer;