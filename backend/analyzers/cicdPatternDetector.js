const fs = require('fs-extra');
const path = require('path');

class CICDPatternDetector {
  constructor() {
    // CI/CD Platform patterns
    this.platforms = {
      github: {
        files: ['.github/workflows/', '.github/actions/'],
        patterns: ['on:', 'jobs:', 'steps:', 'uses:', 'runs-on:'],
        score: 90 // Modern platform
      },
      gitlab: {
        files: ['.gitlab-ci.yml', '.gitlab/'],
        patterns: ['stages:', 'script:', 'before_script:', 'after_script:'],
        score: 85
      },
      jenkins: {
        files: ['Jenkinsfile', 'jenkins/', '.jenkins/'],
        patterns: ['pipeline {', 'stage(', 'steps {', 'agent'],
        score: 70 // Legacy but robust
      },
      azure: {
        files: ['azure-pipelines.yml', '.azure/'],
        patterns: ['trigger:', 'pool:', 'strategy:', 'dependsOn:'],
        score: 80
      },
      circleci: {
        files: ['.circleci/config.yml', '.circleci/'],
        patterns: ['version:', 'workflows:', 'executors:', 'orbs:'],
        score: 85
      },
      travis: {
        files: ['.travis.yml'],
        patterns: ['language:', 'script:', 'deploy:', 'env:'],
        score: 60 // Legacy platform
      },
      bitbucket: {
        files: ['bitbucket-pipelines.yml'],
        patterns: ['pipelines:', 'definitions:', 'caches:'],
        score: 75
      }
    };

    // DevOps patterns and practices
    this.devOpsPatterns = {
      containerization: {
        patterns: ['Dockerfile', 'docker-compose', 'FROM ', 'RUN ', 'COPY '],
        score: 20,
        category: 'Infrastructure'
      },
      kubernetes: {
        patterns: ['apiVersion:', 'kind:', 'metadata:', 'spec:', 'deployment.yaml'],
        score: 25,
        category: 'Orchestration'
      },
      terraform: {
        patterns: ['resource "', 'provider "', 'variable "', 'output "', '.tf'],
        score: 20,
        category: 'Infrastructure as Code'
      },
      ansible: {
        patterns: ['---', 'hosts:', 'tasks:', 'playbook', '.yml'],
        score: 15,
        category: 'Configuration Management'
      },
      monitoring: {
        patterns: ['prometheus', 'grafana', 'datadog', 'newrelic', 'splunk'],
        score: 15,
        category: 'Monitoring'
      },
      testing: {
        patterns: ['test/', 'spec/', 'describe(', 'it(', 'expect(', 'assert'],
        score: 20,
        category: 'Quality Assurance'
      },
      security: {
        patterns: ['sonarqube', 'snyk', 'checkmarx', 'security:', 'vault'],
        score: 15,
        category: 'Security'
      },
      deployment: {
        patterns: ['deploy:', 'deployment:', 'blue-green', 'canary', 'rolling'],
        score: 20,
        category: 'Deployment Strategy'
      }
    };

    // Modern CI/CD best practices
    this.bestPractices = {
      parallel_jobs: {
        patterns: ['parallel:', 'matrix:', 'strategy:', 'concurrent'],
        weight: 10
      },
      caching: {
        patterns: ['cache:', 'cached:', 'restore-cache', 'save-cache'],
        weight: 8
      },
      artifacts: {
        patterns: ['artifacts:', 'upload-artifact', 'download-artifact'],
        weight: 7
      },
      environments: {
        patterns: ['environment:', 'env:', 'staging', 'production'],
        weight: 12
      },
      approval_gates: {
        patterns: ['manual:', 'approval', 'when: manual', 'review'],
        weight: 15
      },
      secrets_management: {
        patterns: ['secrets:', '${{ secrets', 'vault:', 'encrypted:'],
        weight: 20
      }
    };
  }

  async detectPatterns(files) {
    const results = {
      platforms: [],
      patterns: {},
      bestPractices: {},
      unifiedScore: 0,
      scalabilityScore: 0,
      modernizationScore: 0,
      recommendations: []
    };

    // Analyze each file
    for (const file of files) {
      try {
        await this.analyzeFile(file, results);
      } catch (error) {
        console.error(`Error analyzing CI/CD patterns in ${file.originalname}:`, error);
      }
    }

    // Calculate scores
    this.calculateScores(results);
    this.generateRecommendations(results);

    return results;
  }

  async analyzeFile(file, results) {
    const content = await fs.readFile(file.path, 'utf-8');
    const filename = file.originalname.toLowerCase();
    const filepath = file.path;

    // Detect CI/CD platforms
    this.detectPlatforms(filename, filepath, content, results);
    
    // Detect DevOps patterns
    this.detectDevOpsPatterns(content, results);
    
    // Detect best practices
    this.detectBestPractices(content, results);
  }

  detectPlatforms(filename, filepath, content, results) {
    for (const [platform, config] of Object.entries(this.platforms)) {
      let detected = false;

      // Check filename patterns
      for (const filePattern of config.files) {
        if (filename.includes(filePattern.toLowerCase()) || 
            filepath.includes(filePattern)) {
          detected = true;
          break;
        }
      }

      // Check content patterns
      if (!detected) {
        const contentLower = content.toLowerCase();
        const patternMatches = config.patterns.filter(pattern => 
          contentLower.includes(pattern.toLowerCase())
        ).length;
        
        if (patternMatches >= 2) { // Require at least 2 pattern matches
          detected = true;
        }
      }

      if (detected && !results.platforms.find(p => p.name === platform)) {
        results.platforms.push({
          name: platform,
          score: config.score,
          detected: true
        });
      }
    }
  }

  detectDevOpsPatterns(content, results) {
    const contentLower = content.toLowerCase();

    for (const [pattern, config] of Object.entries(this.devOpsPatterns)) {
      if (!results.patterns[pattern]) {
        results.patterns[pattern] = {
          detected: false,
          score: config.score,
          category: config.category,
          matches: 0
        };
      }

      const matches = config.patterns.filter(p => 
        contentLower.includes(p.toLowerCase())
      ).length;

      if (matches > 0) {
        results.patterns[pattern].detected = true;
        results.patterns[pattern].matches += matches;
      }
    }
  }

  detectBestPractices(content, results) {
    const contentLower = content.toLowerCase();

    for (const [practice, config] of Object.entries(this.bestPractices)) {
      if (!results.bestPractices[practice]) {
        results.bestPractices[practice] = {
          detected: false,
          weight: config.weight,
          matches: 0
        };
      }

      const matches = config.patterns.filter(p => 
        contentLower.includes(p.toLowerCase())
      ).length;

      if (matches > 0) {
        results.bestPractices[practice].detected = true;
        results.bestPractices[practice].matches += matches;
      }
    }
  }

  calculateScores(results) {
    // Unified Score: Based on platform diversity and pattern coverage
    const platformScore = results.platforms.reduce((sum, p) => sum + p.score, 0) / 100;
    const patternScore = Object.values(results.patterns)
      .filter(p => p.detected)
      .reduce((sum, p) => sum + p.score, 0);
    
    results.unifiedScore = Math.min((platformScore + patternScore) / 2, 100);

    // Scalability Score: Based on modern practices and infrastructure patterns
    const scalablePatterns = ['containerization', 'kubernetes', 'terraform', 'monitoring'];
    const scalabilityPatterns = scalablePatterns.filter(pattern => 
      results.patterns[pattern] && results.patterns[pattern].detected
    );
    
    const bestPracticesScore = Object.values(results.bestPractices)
      .filter(bp => bp.detected)
      .reduce((sum, bp) => sum + bp.weight, 0);

    results.scalabilityScore = Math.min(
      (scalabilityPatterns.length / scalablePatterns.length * 60) + 
      (bestPracticesScore / 100 * 40), 100
    );

    // Modernization Score: Based on modern platforms and practices
    const modernPlatforms = ['github', 'gitlab', 'azure', 'circleci'];
    const modernPlatformCount = results.platforms.filter(p => 
      modernPlatforms.includes(p.name)
    ).length;

    const modernPatterns = ['containerization', 'kubernetes', 'terraform'];
    const modernPatternCount = modernPatterns.filter(pattern => 
      results.patterns[pattern] && results.patterns[pattern].detected
    ).length;

    results.modernizationScore = Math.min(
      (modernPlatformCount / modernPlatforms.length * 50) + 
      (modernPatternCount / modernPatterns.length * 50), 100
    );
  }

  generateRecommendations(results) {
    const recommendations = [];

    // Platform recommendations
    if (results.platforms.length === 0) {
      recommendations.push({
        type: 'critical',
        category: 'CI/CD Platform',
        title: 'No CI/CD Platform Detected',
        description: 'Implement a modern CI/CD platform like GitHub Actions or GitLab CI',
        priority: 'high'
      });
    } else if (results.platforms.length === 1) {
      recommendations.push({
        type: 'improvement',
        category: 'Platform Diversity',
        title: 'Consider Multi-Platform Strategy',
        description: 'Implement unified CI/CD patterns across multiple platforms for better resilience',
        priority: 'medium'
      });
    }

    // Pattern recommendations
    const missingCriticalPatterns = ['containerization', 'testing', 'deployment'];
    for (const pattern of missingCriticalPatterns) {
      if (!results.patterns[pattern] || !results.patterns[pattern].detected) {
        recommendations.push({
          type: 'improvement',
          category: 'DevOps Patterns',
          title: `Implement ${pattern.charAt(0).toUpperCase() + pattern.slice(1)}`,
          description: `Add ${pattern} patterns to improve DevOps maturity`,
          priority: 'high'
        });
      }
    }

    // Best practices recommendations
    const criticalPractices = ['secrets_management', 'environments', 'approval_gates'];
    for (const practice of criticalPractices) {
      if (!results.bestPractices[practice] || !results.bestPractices[practice].detected) {
        const practiceTitle = practice.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        recommendations.push({
          type: 'security',
          category: 'Best Practices',
          title: `Implement ${practiceTitle}`,
          description: `Add ${practiceTitle.toLowerCase()} for better security and control`,
          priority: practice === 'secrets_management' ? 'critical' : 'high'
        });
      }
    }

    // Scalability recommendations
    if (results.scalabilityScore < 70) {
      recommendations.push({
        type: 'scalability',
        category: 'Infrastructure',
        title: 'Improve Scalability Patterns',
        description: 'Implement containerization, orchestration, and infrastructure as code',
        priority: 'medium'
      });
    }

    // Modernization recommendations
    if (results.modernizationScore < 60) {
      recommendations.push({
        type: 'modernization',
        category: 'Technology Stack',
        title: 'Modernize CI/CD Stack',
        description: 'Adopt modern platforms and cloud-native technologies',
        priority: 'low'
      });
    }

    results.recommendations = recommendations;
  }

  // Generate sample CI/CD patterns for demonstration
  generateSamplePatterns() {
    return {
      platforms: [
        { name: 'github', score: 90, detected: true },
        { name: 'gitlab', score: 85, detected: true }
      ],
      patterns: {
        containerization: { detected: true, score: 20, category: 'Infrastructure', matches: 15 },
        kubernetes: { detected: true, score: 25, category: 'Orchestration', matches: 8 },
        terraform: { detected: true, score: 20, category: 'Infrastructure as Code', matches: 12 },
        monitoring: { detected: true, score: 15, category: 'Monitoring', matches: 6 },
        testing: { detected: true, score: 20, category: 'Quality Assurance', matches: 25 },
        security: { detected: false, score: 15, category: 'Security', matches: 0 },
        deployment: { detected: true, score: 20, category: 'Deployment Strategy', matches: 10 }
      },
      bestPractices: {
        parallel_jobs: { detected: true, weight: 10, matches: 5 },
        caching: { detected: true, weight: 8, matches: 3 },
        artifacts: { detected: true, weight: 7, matches: 4 },
        environments: { detected: true, weight: 12, matches: 6 },
        approval_gates: { detected: false, weight: 15, matches: 0 },
        secrets_management: { detected: true, weight: 20, matches: 8 }
      },
      unifiedScore: 87,
      scalabilityScore: 82,
      modernizationScore: 78,
      recommendations: [
        {
          type: 'security',
          category: 'Best Practices',
          title: 'Implement Approval Gates',
          description: 'Add approval gates for better deployment control',
          priority: 'high'
        },
        {
          type: 'improvement',
          category: 'DevOps Patterns',
          title: 'Implement Security Scanning',
          description: 'Add security patterns to improve DevOps maturity',
          priority: 'high'
        }
      ]
    };
  }
}

module.exports = CICDPatternDetector;