const CICDPatternDetector = require('../analyzers/cicdPatternDetector');

class ReportGenerator {
  constructor() {
    this.cicdDetector = new CICDPatternDetector();
  }

  async generateReport(data) {
    const {
      projectName,
      analysisResults,
      cicdPatterns,
      metrics,
      timestamp
    } = data;

    const report = {
      meta: {
        projectName,
        timestamp,
        analysisVersion: '1.0.0',
        totalFiles: analysisResults.summary.totalFiles,
        analysisTime: new Date().toISOString()
      },
      summary: {
        overallScore: metrics.overall,
        grades: this.calculateGrades(metrics),
        keyFindings: this.generateKeyFindings(analysisResults, cicdPatterns, metrics),
        riskLevel: this.calculateRiskLevel(metrics)
      },
      metrics: {
        degreeOfInnovativeness: {
          score: metrics.degreeOfInnovativeness,
          grade: this.getGrade(metrics.degreeOfInnovativeness),
          description: 'Measures use of modern technologies, architectural patterns, and innovative solutions',
          breakdown: metrics.breakdown.degreeOfInnovativeness
        },
        userExperience: {
          score: metrics.userExperience,
          grade: this.getGrade(metrics.userExperience),
          description: 'Evaluates frontend quality, performance optimization, and user-centric design',
          breakdown: metrics.breakdown.userExperience
        },
        scalableReusable: {
          score: metrics.scalableReusable,
          grade: this.getGrade(metrics.scalableReusable),
          description: 'Assesses code modularity, design patterns, and horizontal scaling capabilities',
          breakdown: metrics.breakdown.scalableReusable
        },
        businessOpportunity: {
          score: metrics.businessOpportunity,
          grade: this.getGrade(metrics.businessOpportunity),
          description: 'Analyzes market potential, competitive advantage, and revenue generation capabilities',
          breakdown: metrics.breakdown.businessOpportunity
        },
        easeOfImplementation: {
          score: metrics.easeOfImplementation,
          grade: this.getGrade(metrics.easeOfImplementation),
          description: 'Evaluates development complexity, resource requirements, and technical feasibility',
          breakdown: metrics.breakdown.easeOfImplementation
        },
        financialFeasibility: {
          score: metrics.financialFeasibility,
          grade: this.getGrade(metrics.financialFeasibility),
          description: 'Assesses cost-effectiveness, ROI potential, and budget requirements',
          breakdown: metrics.breakdown.financialFeasibility
        }
      },
      technicalAnalysis: {
        codebase: {
          languages: analysisResults.summary.languages,
          frameworks: analysisResults.summary.frameworks,
          technologies: analysisResults.summary.technologies,
          totalLines: analysisResults.files.reduce((sum, f) => sum + (f.lines || 0), 0),
          averageComplexity: this.calculateAverageComplexity(analysisResults),
          codeQuality: analysisResults.metrics.codeQuality,
          testCoverage: analysisResults.metrics.testCoverage,
          documentation: analysisResults.metrics.documentation
        },
        cicd: {
          platforms: cicdPatterns.platforms,
          patterns: cicdPatterns.patterns,
          bestPractices: cicdPatterns.bestPractices,
          unifiedScore: cicdPatterns.unifiedScore,
          scalabilityScore: cicdPatterns.scalabilityScore,
          modernizationScore: cicdPatterns.modernizationScore
        },
        security: {
          score: analysisResults.metrics.security,
          grade: this.getGrade(analysisResults.metrics.security),
          vulnerabilities: this.identifySecurityVulnerabilities(analysisResults),
          recommendations: this.getSecurityRecommendations(analysisResults)
        }
      },
      recommendations: {
        priority: this.prioritizeRecommendations([
          ...metrics.recommendations,
          ...cicdPatterns.recommendations
        ]),
        implementation: this.generateImplementationPlan(metrics),
        estimatedEffort: this.estimateImplementationEffort(metrics),
        expectedRoi: this.calculateExpectedROI(metrics)
      },
      benchmarking: {
        industryComparison: this.generateIndustryComparison(metrics),
        competitiveAnalysis: this.generateCompetitiveAnalysis(analysisResults),
        maturityLevel: this.assessMaturityLevel(metrics, cicdPatterns)
      }
    };

    return report;
  }

  async generateSampleReport() {
    // Generate realistic sample data for demonstration
    const sampleAnalysisResults = {
      summary: {
        totalFiles: 47,
        languages: {
          javascript: 18,
          typescript: 12,
          python: 8,
          css: 6,
          html: 3
        },
        frameworks: ['react', 'nextjs', 'express', 'fastapi'],
        technologies: ['docker', 'kubernetes', 'aws', 'postgresql', 'redis'],
        patterns: {}
      },
      files: [
        {
          filename: 'App.tsx',
          language: 'typescript',
          lines: 245,
          complexity: 8,
          quality: 85,
          security: 78,
          patterns: { frameworks: ['react'], testing: ['jest'] }
        },
        {
          filename: 'server.py',
          language: 'python',
          lines: 156,
          complexity: 6,
          quality: 90,
          security: 85,
          patterns: { frameworks: ['fastapi'], databases: ['postgresql'] }
        },
        {
          filename: 'Dockerfile',
          language: 'docker',
          lines: 25,
          complexity: 2,
          quality: 95,
          security: 88,
          patterns: { cloud: ['docker'], deployment: ['container'] }
        }
      ],
      metrics: {
        codeQuality: 85,
        testCoverage: 72,
        documentation: 68,
        modernization: 82,
        security: 80
      }
    };

    const sampleCicdPatterns = this.cicdDetector.generateSamplePatterns();

    const sampleMetrics = {
      degreeOfInnovativeness: 84,
      userExperience: 76,
      scalableReusable: 88,
      businessOpportunity: 74,
      easeOfImplementation: 69,
      financialFeasibility: 71,
      overall: 77,
      breakdown: {
        degreeOfInnovativeness: {
          score: 84,
          components: {
            modernFrameworks: 90,
            cloudNative: 85,
            architecturalPatterns: 75
          }
        },
        userExperience: {
          score: 76,
          components: {
            performance: 80,
            accessibility: 65,
            mobileResponsive: 85,
            errorHandling: 75
          }
        },
        scalableReusable: {
          score: 88,
          components: {
            modularity: 90,
            designPatterns: 85,
            containerization: 95,
            caching: 80
          }
        },
        businessOpportunity: {
          score: 74,
          components: {
            marketPotential: 78,
            competitiveAdvantage: 72,
            revenueModel: 70,
            timeToMarket: 76
          }
        },
        easeOfImplementation: {
          score: 69,
          components: {
            codeComplexity: 75,
            dependencies: 70,
            documentation: 68,
            testCoverage: 65
          }
        },
        financialFeasibility: {
          score: 71,
          components: {
            developmentCost: 75,
            infrastructureCost: 70,
            maintenanceCost: 68,
            roiProjection: 72
          }
        }
      },
      recommendations: [
        {
          metric: 'ease Of Implementation',
          score: 69,
          priority: 'medium',
          suggestion: 'Reduce code complexity, improve documentation, and increase test coverage'
        },
        {
          metric: 'financial Feasibility',
          score: 71,
          priority: 'medium',
          suggestion: 'Optimize development costs and infrastructure expenses'
        }
      ]
    };

    return await this.generateReport({
      projectName: 'Sample E-Commerce Platform',
      analysisResults: sampleAnalysisResults,
      cicdPatterns: sampleCicdPatterns,
      metrics: sampleMetrics,
      timestamp: new Date().toISOString()
    });
  }

  calculateGrades(metrics) {
    return {
      degreeOfInnovativeness: this.getGrade(metrics.degreeOfInnovativeness),
      userExperience: this.getGrade(metrics.userExperience),
      scalableReusable: this.getGrade(metrics.scalableReusable),
      businessOpportunity: this.getGrade(metrics.businessOpportunity),
      easeOfImplementation: this.getGrade(metrics.easeOfImplementation),
      financialFeasibility: this.getGrade(metrics.financialFeasibility),
      overall: this.getGrade(metrics.overall)
    };
  }

  getGrade(score) {
    if (score >= 90) return 'A+';
    if (score >= 85) return 'A';
    if (score >= 80) return 'A-';
    if (score >= 75) return 'B+';
    if (score >= 70) return 'B';
    if (score >= 65) return 'B-';
    if (score >= 60) return 'C+';
    if (score >= 55) return 'C';
    if (score >= 50) return 'C-';
    if (score >= 45) return 'D+';
    if (score >= 40) return 'D';
    return 'F';
  }

  generateKeyFindings(analysisResults, cicdPatterns, metrics) {
    const findings = [];

    // Top performing areas
    const topMetric = this.getTopMetric(metrics);
    findings.push({
      type: 'strength',
      title: `Strong ${topMetric.name}`,
      description: `Excellent performance in ${topMetric.name.toLowerCase()} with a score of ${topMetric.score.toFixed(1)}`,
      impact: 'positive'
    });

    // Areas for improvement
    const weakMetric = this.getWeakestMetric(metrics);
    findings.push({
      type: 'improvement',
      title: `Improve ${weakMetric.name}`,
      description: `Opportunity to enhance ${weakMetric.name.toLowerCase()} (current score: ${weakMetric.score.toFixed(1)})`,
      impact: 'neutral'
    });

    // Technology stack insights
    if (analysisResults.summary.frameworks.length > 2) {
      findings.push({
        type: 'insight',
        title: 'Modern Technology Stack',
        description: `Utilizes ${analysisResults.summary.frameworks.length} modern frameworks including ${analysisResults.summary.frameworks.slice(0, 2).join(', ')}`,
        impact: 'positive'
      });
    }

    // CI/CD maturity
    if (cicdPatterns.unifiedScore > 80) {
      findings.push({
        type: 'strength',
        title: 'Mature CI/CD Implementation',
        description: `Strong DevOps practices with unified CI/CD score of ${cicdPatterns.unifiedScore.toFixed(1)}`,
        impact: 'positive'
      });
    } else if (cicdPatterns.unifiedScore < 60) {
      findings.push({
        type: 'risk',
        title: 'CI/CD Gaps Identified',
        description: `CI/CD implementation needs improvement (score: ${cicdPatterns.unifiedScore.toFixed(1)})`,
        impact: 'negative'
      });
    }

    return findings;
  }

  calculateRiskLevel(metrics) {
    const avgScore = metrics.overall;
    
    if (avgScore >= 80) return { level: 'low', color: 'green', description: 'Low risk - strong performance across metrics' };
    if (avgScore >= 65) return { level: 'medium', color: 'yellow', description: 'Medium risk - some areas need attention' };
    if (avgScore >= 50) return { level: 'high', color: 'orange', description: 'High risk - significant improvements needed' };
    return { level: 'critical', color: 'red', description: 'Critical risk - immediate action required' };
  }

  getTopMetric(metrics) {
    const metricScores = [
      { name: 'Degree of Innovativeness', score: metrics.degreeOfInnovativeness },
      { name: 'User Experience', score: metrics.userExperience },
      { name: 'Scalable/Reusable', score: metrics.scalableReusable },
      { name: 'Business Opportunity', score: metrics.businessOpportunity },
      { name: 'Ease of Implementation', score: metrics.easeOfImplementation },
      { name: 'Financial Feasibility', score: metrics.financialFeasibility }
    ];
    
    return metricScores.reduce((max, metric) => metric.score > max.score ? metric : max);
  }

  getWeakestMetric(metrics) {
    const metricScores = [
      { name: 'Degree of Innovativeness', score: metrics.degreeOfInnovativeness },
      { name: 'User Experience', score: metrics.userExperience },
      { name: 'Scalable/Reusable', score: metrics.scalableReusable },
      { name: 'Business Opportunity', score: metrics.businessOpportunity },
      { name: 'Ease of Implementation', score: metrics.easeOfImplementation },
      { name: 'Financial Feasibility', score: metrics.financialFeasibility }
    ];
    
    return metricScores.reduce((min, metric) => metric.score < min.score ? metric : min);
  }

  calculateAverageComplexity(analysisResults) {
    const complexities = analysisResults.files
      .filter(f => f.complexity)
      .map(f => f.complexity);
    
    if (complexities.length === 0) return 5;
    return complexities.reduce((sum, c) => sum + c, 0) / complexities.length;
  }

  identifySecurityVulnerabilities(analysisResults) {
    const vulnerabilities = [];
    
    // Check for common security issues
    if (analysisResults.metrics.security < 70) {
      vulnerabilities.push({
        severity: 'medium',
        type: 'Security Practices',
        description: 'Security score below recommended threshold',
        recommendation: 'Implement comprehensive security measures'
      });
    }
    
    return vulnerabilities;
  }

  getSecurityRecommendations(analysisResults) {
    return [
      'Implement proper input validation and sanitization',
      'Use HTTPS for all communications',
      'Implement proper authentication and authorization',
      'Regular security audits and vulnerability scanning',
      'Keep dependencies updated and monitor for vulnerabilities'
    ];
  }

  prioritizeRecommendations(recommendations) {
    const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    
    return recommendations
      .sort((a, b) => {
        const priorityA = priorityOrder[a.priority] || 0;
        const priorityB = priorityOrder[b.priority] || 0;
        return priorityB - priorityA;
      })
      .slice(0, 10); // Top 10 recommendations
  }

  generateImplementationPlan(metrics) {
    const plan = [];
    
    // Phase 1: Critical issues
    if (metrics.financialFeasibility < 60) {
      plan.push({
        phase: 1,
        title: 'Address Financial Feasibility',
        duration: '2-4 weeks',
        effort: 'high',
        description: 'Optimize costs and improve ROI projections'
      });
    }
    
    // Phase 2: Foundation improvements
    if (metrics.easeOfImplementation < 70) {
      plan.push({
        phase: 2,
        title: 'Improve Implementation Ease',
        duration: '4-6 weeks',
        effort: 'medium',
        description: 'Reduce complexity and improve documentation'
      });
    }
    
    // Phase 3: Enhancement
    if (metrics.userExperience < 80) {
      plan.push({
        phase: 3,
        title: 'Enhance User Experience',
        duration: '6-8 weeks',
        effort: 'medium',
        description: 'Optimize performance and accessibility'
      });
    }
    
    return plan;
  }

  estimateImplementationEffort(metrics) {
    const avgScore = metrics.overall;
    
    if (avgScore >= 80) return { level: 'low', hours: '40-80', description: 'Minor optimizations needed' };
    if (avgScore >= 65) return { level: 'medium', hours: '80-160', description: 'Moderate improvements required' };
    if (avgScore >= 50) return { level: 'high', hours: '160-320', description: 'Significant refactoring needed' };
    return { level: 'very high', hours: '320+', description: 'Major redesign required' };
  }

  calculateExpectedROI(metrics) {
    const baseROI = 15; // Base ROI percentage
    const scoreBonus = (metrics.overall - 50) * 0.5; // Bonus based on score
    const expectedROI = Math.max(baseROI + scoreBonus, 5);
    
    return {
      percentage: expectedROI.toFixed(1),
      timeframe: '12 months',
      confidence: metrics.overall > 70 ? 'high' : metrics.overall > 50 ? 'medium' : 'low'
    };
  }

  generateIndustryComparison(metrics) {
    return {
      innovation: {
        industryAverage: 68,
        yourScore: metrics.degreeOfInnovativeness,
        percentile: this.calculatePercentile(metrics.degreeOfInnovativeness, 68)
      },
      userExperience: {
        industryAverage: 72,
        yourScore: metrics.userExperience,
        percentile: this.calculatePercentile(metrics.userExperience, 72)
      },
      scalability: {
        industryAverage: 65,
        yourScore: metrics.scalableReusable,
        percentile: this.calculatePercentile(metrics.scalableReusable, 65)
      }
    };
  }

  calculatePercentile(score, average) {
    const percentile = ((score - average) / average * 50) + 50;
    return Math.max(Math.min(percentile, 95), 5);
  }

  generateCompetitiveAnalysis(analysisResults) {
    const techStack = [...analysisResults.summary.frameworks, ...analysisResults.summary.technologies];
    
    return {
      strengths: [
        'Modern technology stack',
        'Good development practices',
        'Scalable architecture'
      ],
      opportunities: [
        'Enhanced user experience',
        'Improved CI/CD practices',
        'Better documentation'
      ],
      threats: [
        'Rapidly evolving technology landscape',
        'Increasing security requirements',
        'Performance expectations'
      ]
    };
  }

  assessMaturityLevel(metrics, cicdPatterns) {
    const avgScore = (metrics.overall + cicdPatterns.unifiedScore) / 2;
    
    if (avgScore >= 85) return { level: 'advanced', description: 'Industry-leading practices' };
    if (avgScore >= 70) return { level: 'mature', description: 'Well-established practices' };
    if (avgScore >= 55) return { level: 'developing', description: 'Growing capabilities' };
    return { level: 'initial', description: 'Basic practices in place' };
  }
}

module.exports = ReportGenerator;