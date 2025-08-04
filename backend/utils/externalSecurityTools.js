const { execSync, spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');

class ExternalSecurityTools {
  constructor() {
    this.tools = {
      semgrep: {
        command: 'semgrep',
        available: false,
        languages: ['javascript', 'python', 'java', 'go', 'ruby', 'php', 'csharp']
      },
      bandit: {
        command: 'bandit',
        available: false,
        languages: ['python']
      },
      eslint: {
        command: 'eslint',
        available: false,
        languages: ['javascript', 'typescript']
      },
      gosec: {
        command: 'gosec',
        available: false,
        languages: ['go']
      },
      brakeman: {
        command: 'brakeman',
        available: false,
        languages: ['ruby']
      },
      phpcs: {
        command: 'phpcs',
        available: false,
        languages: ['php']
      }
    };
    
    this.initializeTools();
  }

  initializeTools() {
    // Check which tools are available
    for (const [toolName, tool] of Object.entries(this.tools)) {
      try {
        execSync(`which ${tool.command}`, { stdio: 'ignore' });
        tool.available = true;
        console.log(`✓ ${toolName} is available`);
      } catch (error) {
        console.log(`✗ ${toolName} is not available`);
      }
    }
  }

  async runSecurityScan(projectPath, language) {
    const results = {
      toolsUsed: [],
      findings: [],
      summary: {
        totalIssues: 0,
        highSeverity: 0,
        mediumSeverity: 0,
        lowSeverity: 0
      }
    };

    // Run appropriate tools based on language
    const applicableTools = Object.entries(this.tools)
      .filter(([_, tool]) => tool.available && tool.languages.includes(language));

    for (const [toolName, tool] of applicableTools) {
      try {
        console.log(`Running ${toolName} scan for ${language}...`);
        const toolResults = await this.runTool(toolName, projectPath, language);
        
        if (toolResults) {
          results.toolsUsed.push(toolName);
          results.findings.push(...toolResults.findings);
          this.updateSummary(results.summary, toolResults.findings);
        }
      } catch (error) {
        console.error(`Error running ${toolName}:`, error.message);
      }
    }

    return results;
  }

  async runTool(toolName, projectPath, language) {
    switch (toolName) {
      case 'semgrep':
        return await this.runSemgrep(projectPath, language);
      case 'bandit':
        return await this.runBandit(projectPath);
      case 'eslint':
        return await this.runESLint(projectPath);
      case 'gosec':
        return await this.runGosec(projectPath);
      case 'brakeman':
        return await this.runBrakeman(projectPath);
      case 'phpcs':
        return await this.runPHPCS(projectPath);
      default:
        return null;
    }
  }

  async runSemgrep(projectPath, language) {
    try {
      // Use Semgrep with predefined rulesets
      const rulesets = {
        javascript: 'p/javascript',
        python: 'p/python',
        java: 'p/java',
        go: 'p/golang',
        ruby: 'p/ruby',
        php: 'p/php',
        csharp: 'p/csharp'
      };

      const ruleset = rulesets[language] || 'p/security-audit';
      const command = `semgrep --config=${ruleset} --json --quiet ${projectPath}`;
      
      const output = execSync(command, { encoding: 'utf-8', maxBuffer: 1024 * 1024 * 10 });
      const data = JSON.parse(output);

      return {
        findings: data.results.map(result => ({
          tool: 'semgrep',
          ruleId: result.check_id,
          message: result.extra.message,
          severity: this.mapSemgrepSeverity(result.extra.severity),
          file: result.path,
          line: result.start.line,
          code: result.extra.lines,
          category: this.categorizeSemgrepRule(result.check_id),
          cwe: result.extra.metadata?.cwe?.[0] || null,
          owasp: result.extra.metadata?.owasp || null
        }))
      };
    } catch (error) {
      if (error.status === 1) {
        // Semgrep found issues (expected)
        try {
          const data = JSON.parse(error.stdout);
          return {
            findings: data.results.map(result => ({
              tool: 'semgrep',
              ruleId: result.check_id,
              message: result.extra.message,
              severity: this.mapSemgrepSeverity(result.extra.severity),
              file: result.path,
              line: result.start.line,
              code: result.extra.lines,
              category: this.categorizeSemgrepRule(result.check_id)
            }))
          };
        } catch (parseError) {
          console.error('Failed to parse Semgrep output:', parseError);
          return null;
        }
      }
      throw error;
    }
  }

  async runBandit(projectPath) {
    try {
      const command = `bandit -r ${projectPath} -f json`;
      const output = execSync(command, { encoding: 'utf-8' });
      const data = JSON.parse(output);

      return {
        findings: data.results.map(result => ({
          tool: 'bandit',
          ruleId: result.test_id,
          message: result.issue_text,
          severity: result.issue_severity.toLowerCase(),
          file: result.filename,
          line: result.line_number,
          code: result.code,
          category: 'security',
          confidence: result.issue_confidence.toLowerCase()
        }))
      };
    } catch (error) {
      if (error.status === 1) {
        // Bandit found issues
        try {
          const data = JSON.parse(error.stdout);
          return {
            findings: data.results.map(result => ({
              tool: 'bandit',
              ruleId: result.test_id,
              message: result.issue_text,
              severity: result.issue_severity.toLowerCase(),
              file: result.filename,
              line: result.line_number,
              code: result.code,
              category: 'security'
            }))
          };
        } catch (parseError) {
          return null;
        }
      }
      throw error;
    }
  }

  async runESLint(projectPath) {
    try {
      // Create temporary ESLint config with security plugins
      const eslintConfig = {
        extends: [
          'plugin:security/recommended',
          'plugin:node/recommended'
        ],
        plugins: ['security', 'node'],
        rules: {
          'security/detect-object-injection': 'error',
          'security/detect-non-literal-regexp': 'error',
          'security/detect-unsafe-regex': 'error',
          'security/detect-buffer-noassert': 'error',
          'security/detect-child-process': 'error',
          'security/detect-disable-mustache-escape': 'error',
          'security/detect-eval-with-expression': 'error',
          'security/detect-no-csrf-before-method-override': 'error',
          'security/detect-non-literal-fs-filename': 'error',
          'security/detect-non-literal-require': 'error',
          'security/detect-possible-timing-attacks': 'error',
          'security/detect-pseudoRandomBytes': 'error'
        }
      };

      const configPath = path.join(projectPath, '.eslintrc.temp.json');
      await fs.writeJSON(configPath, eslintConfig);

      const command = `eslint ${projectPath} --config ${configPath} --format json --ext .js,.jsx,.ts,.tsx`;
      
      try {
        const output = execSync(command, { encoding: 'utf-8' });
        const data = JSON.parse(output);
        
        return {
          findings: data.flatMap(file => 
            file.messages.map(message => ({
              tool: 'eslint',
              ruleId: message.ruleId,
              message: message.message,
              severity: message.severity === 2 ? 'high' : 'medium',
              file: file.filePath,
              line: message.line,
              column: message.column,
              category: this.categorizeESLintRule(message.ruleId)
            }))
          )
        };
      } finally {
        // Clean up temporary config
        await fs.remove(configPath);
      }
    } catch (error) {
      if (error.status === 1) {
        // ESLint found issues
        try {
          const data = JSON.parse(error.stdout);
          return {
            findings: data.flatMap(file => 
              file.messages.map(message => ({
                tool: 'eslint',
                ruleId: message.ruleId,
                message: message.message,
                severity: message.severity === 2 ? 'high' : 'medium',
                file: file.filePath,
                line: message.line,
                category: this.categorizeESLintRule(message.ruleId)
              }))
            )
          };
        } catch (parseError) {
          return null;
        }
      }
      throw error;
    }
  }

  async runGosec(projectPath) {
    try {
      const command = `gosec -fmt json ${projectPath}/...`;
      const output = execSync(command, { encoding: 'utf-8' });
      const data = JSON.parse(output);

      return {
        findings: data.Issues?.map(issue => ({
          tool: 'gosec',
          ruleId: issue.rule_id,
          message: issue.details,
          severity: issue.severity.toLowerCase(),
          file: issue.file,
          line: parseInt(issue.line),
          code: issue.code,
          category: 'security',
          confidence: issue.confidence.toLowerCase()
        })) || []
      };
    } catch (error) {
      return null;
    }
  }

  async runBrakeman(projectPath) {
    try {
      const command = `brakeman ${projectPath} -o /dev/stdout -f json`;
      const output = execSync(command, { encoding: 'utf-8' });
      const data = JSON.parse(output);

      return {
        findings: data.warnings?.map(warning => ({
          tool: 'brakeman',
          ruleId: warning.warning_type,
          message: warning.message,
          severity: warning.confidence.toLowerCase(),
          file: warning.file,
          line: warning.line,
          category: 'security',
          details: warning.details
        })) || []
      };
    } catch (error) {
      return null;
    }
  }

  async runPHPCS(projectPath) {
    try {
      const command = `phpcs ${projectPath} --standard=Security --report=json`;
      const output = execSync(command, { encoding: 'utf-8' });
      const data = JSON.parse(output);

      const findings = [];
      for (const file in data.files) {
        for (const message of data.files[file].messages) {
          findings.push({
            tool: 'phpcs',
            ruleId: message.source,
            message: message.message,
            severity: message.type === 'ERROR' ? 'high' : 'medium',
            file: file,
            line: message.line,
            category: 'security'
          });
        }
      }

      return { findings };
    } catch (error) {
      return null;
    }
  }

  // Helper methods
  mapSemgrepSeverity(severity) {
    const mapping = {
      'ERROR': 'high',
      'WARNING': 'medium',
      'INFO': 'low'
    };
    return mapping[severity] || 'medium';
  }

  categorizeSemgrepRule(ruleId) {
    if (ruleId.includes('sql-injection')) return 'SQL Injection';
    if (ruleId.includes('xss')) return 'Cross-Site Scripting';
    if (ruleId.includes('command-injection')) return 'Command Injection';
    if (ruleId.includes('crypto')) return 'Cryptographic Issues';
    if (ruleId.includes('auth')) return 'Authentication';
    if (ruleId.includes('path-traversal')) return 'Path Traversal';
    return 'Security';
  }

  categorizeESLintRule(ruleId) {
    if (!ruleId) return 'General';
    if (ruleId.includes('security/detect-object-injection')) return 'Code Injection';
    if (ruleId.includes('security/detect-unsafe-regex')) return 'Regular Expression Denial of Service';
    if (ruleId.includes('security/detect-child-process')) return 'Command Injection';
    if (ruleId.includes('security/detect-eval-with-expression')) return 'Code Injection';
    if (ruleId.includes('security/detect-non-literal-require')) return 'Code Injection';
    return 'Security';
  }

  updateSummary(summary, findings) {
    for (const finding of findings) {
      summary.totalIssues++;
      
      switch (finding.severity) {
        case 'critical':
        case 'high':
          summary.highSeverity++;
          break;
        case 'medium':
          summary.mediumSeverity++;
          break;
        case 'low':
          summary.lowSeverity++;
          break;
      }
    }
  }

  // Install missing tools
  async installTools() {
    const instructions = {
      semgrep: 'pip install semgrep',
      bandit: 'pip install bandit',
      eslint: 'npm install -g eslint eslint-plugin-security eslint-plugin-node',
      gosec: 'go install github.com/securecodewarrior/gosec/v2/cmd/gosec@latest',
      brakeman: 'gem install brakeman',
      phpcs: 'composer global require squizlabs/php_codesniffer'
    };

    console.log('\n🔧 Security Tools Installation Instructions:');
    console.log('='.repeat(50));
    
    for (const [toolName, tool] of Object.entries(this.tools)) {
      if (!tool.available) {
        console.log(`\n${toolName.toUpperCase()}:`);
        console.log(`  Languages: ${tool.languages.join(', ')}`);
        console.log(`  Install: ${instructions[toolName]}`);
      }
    }
    
    console.log('\n' + '='.repeat(50));
  }

  getAvailableTools() {
    return Object.entries(this.tools)
      .filter(([_, tool]) => tool.available)
      .map(([name, tool]) => ({ name, languages: tool.languages }));
  }

  getToolStatus() {
    return this.tools;
  }
}

module.exports = ExternalSecurityTools;