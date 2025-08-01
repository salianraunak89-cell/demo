class MetricsEngine {
  constructor() {
    // Weights for different metric components
    this.metricWeights = {
      degreeOfInnovativeness: {
        modernFrameworks: 0.25,
        cloudNative: 0.20,
        aiMlIntegration: 0.15,
        microservices: 0.15,
        emergingTech: 0.15,
        architecturalPatterns: 0.10
      },
      userExperience: {
        performanceOptimization: 0.30,
        accessibility: 0.20,
        mobileResponsiveness: 0.20,
        errorHandling: 0.15,
        userInterface: 0.15
      },
      scalableReusable: {
        codeModularity: 0.25,
        designPatterns: 0.20,
        containerization: 0.20,
        loadBalancing: 0.15,
        caching: 0.10,
        apiDesign: 0.10
      },
      businessOpportunity: {
        marketPotential: 0.30,
        competitiveAdvantage: 0.25,
        revenueModel: 0.20,
        timeToMarket: 0.15,
        scalability: 0.10
      },
      easeOfImplementation: {
        codeComplexity: 0.30,
        dependencyManagement: 0.20,
        documentationQuality: 0.20,
        testCoverage: 0.15,
        developmentTools: 0.15
      },
      financialFeasibility: {
        developmentCost: 0.30,
        infrastructureCost: 0.25,
        maintenanceCost: 0.20,
        roiProjection: 0.15,
        riskAssessment: 0.10
      }
    };

    // Technology scoring matrices
    this.technologyScores = {
      frameworks: {
        react: { innovation: 85, ux: 90, scalability: 80 },
        vue: { innovation: 80, ux: 85, scalability: 75 },
        angular: { innovation: 75, ux: 80, scalability: 85 },
        svelte: { innovation: 90, ux: 88, scalability: 70 },
        nextjs: { innovation: 88, ux: 92, scalability: 85 },
        spring: { innovation: 70, ux: 75, scalability: 90 },
        django: { innovation: 65, ux: 70, scalability: 80 },
        fastapi: { innovation: 85, ux: 78, scalability: 85 },
        express: { innovation: 60, ux: 65, scalability: 75 },
        flask: { innovation: 55, ux: 60, scalability: 70 }
      },
      cloudTechnologies: {
        kubernetes: { innovation: 95, scalability: 95, cost: 60 },
        docker: { innovation: 85, scalability: 90, cost: 80 },
        aws: { innovation: 80, scalability: 95, cost: 70 },
        azure: { innovation: 78, scalability: 92, cost: 72 },
        gcp: { innovation: 82, scalability: 90, cost: 75 },
        terraform: { innovation: 85, scalability: 88, cost: 85 }
      },
      databases: {
        mongodb: { innovation: 75, scalability: 85, cost: 80 },
        postgresql: { innovation: 70, scalability: 90, cost: 95 },
        redis: { innovation: 80, scalability: 95, cost: 85 },
        elasticsearch: { innovation: 85, scalability: 90, cost: 70 }
      }
    };

    // Industry benchmarks and market data
    this.industryBenchmarks = {
      performanceMetrics: {
        loadTime: { excellent: 1000, good: 2000, average: 3000 }, // milliseconds
        firstContentfulPaint: { excellent: 800, good: 1500, average: 2500 },
        timeToInteractive: { excellent: 2000, good: 4000, average: 6000 }
      },
      marketSizes: {
        'e-commerce': { size: 4.9e12, growth: 0.145, competition: 0.8 },
        'fintech': { size: 1.5e11, growth: 0.25, competition: 0.7 },
        'healthcare': { size: 3.5e11, growth: 0.15, competition: 0.6 },
        'education': { size: 1.0e11, growth: 0.18, competition: 0.5 },
        'saas': { size: 2.0e11, growth: 0.22, competition: 0.9 },
        'default': { size: 5.0e10, growth: 0.12, competition: 0.6 }
      },
      costEstimates: {
        developmentCostPerLOC: {
          javascript: 50,
          python: 45,
          java: 60,
          csharp: 65,
          go: 55,
          rust: 70,
          default: 50
        },
        infrastructureCosts: {
          traditional: { setup: 50000, monthly: 5000 },
          cloud: { setup: 5000, monthly: 2000 },
          serverless: { setup: 1000, monthly: 500 },
          container: { setup: 10000, monthly: 1500 }
        }
      }
    };
  }

  async calculateMetrics(analysisResults, cicdPatterns) {
    const metrics = {
      degreeOfInnovativeness: 0,
      userExperience: 0,
      scalableReusable: 0,
      businessOpportunity: 0,
      easeOfImplementation: 0,
      financialFeasibility: 0,
      overall: 0,
      breakdown: {},
      recommendations: []
    };

    // Calculate each metric
    metrics.degreeOfInnovativeness = await this.calculateInnovativeness(analysisResults, cicdPatterns);
    metrics.userExperience = await this.calculateUserExperience(analysisResults);
    metrics.scalableReusable = await this.calculateScalability(analysisResults, cicdPatterns);
    metrics.businessOpportunity = await this.calculateBusinessOpportunity(analysisResults);
    metrics.easeOfImplementation = await this.calculateImplementationEase(analysisResults);
    metrics.financialFeasibility = await this.calculateFinancialFeasibility(analysisResults, cicdPatterns);

    // Calculate overall score
    metrics.overall = (
      metrics.degreeOfInnovativeness +
      metrics.userExperience +
      metrics.scalableReusable +
      metrics.businessOpportunity +
      metrics.easeOfImplementation +
      metrics.financialFeasibility
    ) / 6;

    // Generate detailed breakdown
    metrics.breakdown = await this.generateBreakdown(analysisResults, cicdPatterns, metrics);
    
    // Generate recommendations
    metrics.recommendations = await this.generateRecommendations(metrics);

    return metrics;
  }

  async calculateInnovativeness(analysisResults, cicdPatterns) {
    let score = 0;
    const weights = this.metricWeights.degreeOfInnovativeness;

    // Modern frameworks score
    const frameworks = analysisResults.summary.frameworks;
    let frameworkScore = 0;
    for (const framework of frameworks) {
      if (this.technologyScores.frameworks[framework]) {
        frameworkScore += this.technologyScores.frameworks[framework].innovation;
      }
    }
    frameworkScore = Math.min(frameworkScore / frameworks.length || 50, 100);
    score += frameworkScore * weights.modernFrameworks;

    // Cloud-native score
    const cloudTech = analysisResults.summary.technologies.filter(tech => 
      ['aws', 'azure', 'gcp', 'kubernetes', 'docker'].includes(tech)
    );
    let cloudScore = 0;
    for (const tech of cloudTech) {
      if (this.technologyScores.cloudTechnologies[tech]) {
        cloudScore += this.technologyScores.cloudTechnologies[tech].innovation;
      }
    }
    cloudScore = Math.min(cloudScore / 2 || 30, 100); // Normalize based on expected tech count
    score += cloudScore * weights.cloudNative;

    // AI/ML integration (detected from patterns)
    const aiMlPatterns = ['tensorflow', 'pytorch', 'scikit-learn', 'keras', 'ai', 'ml', 'machine learning'];
    let aiMlScore = 0;
    for (const file of analysisResults.files) {
      const content = JSON.stringify(file).toLowerCase();
      for (const pattern of aiMlPatterns) {
        if (content.includes(pattern)) {
          aiMlScore += 20;
          break;
        }
      }
    }
    aiMlScore = Math.min(aiMlScore, 100);
    score += aiMlScore * weights.aiMlIntegration;

    // Microservices architecture
    const microservicesScore = this.detectMicroservicesPattern(analysisResults) * 100;
    score += microservicesScore * weights.microservices;

    // Emerging technologies
    const emergingTech = this.detectEmergingTechnologies(analysisResults);
    score += emergingTech * weights.emergingTech;

    // Architectural patterns
    const architecturalScore = this.evaluateArchitecturalPatterns(analysisResults);
    score += architecturalScore * weights.architecturalPatterns;

    return Math.min(score, 100);
  }

  async calculateUserExperience(analysisResults) {
    let score = 0;
    const weights = this.metricWeights.userExperience;

    // Performance optimization
    const performanceScore = this.evaluatePerformanceOptimization(analysisResults);
    score += performanceScore * weights.performanceOptimization;

    // Accessibility
    const accessibilityScore = this.evaluateAccessibility(analysisResults);
    score += accessibilityScore * weights.accessibility;

    // Mobile responsiveness
    const responsiveScore = this.evaluateMobileResponsiveness(analysisResults);
    score += responsiveScore * weights.mobileResponsiveness;

    // Error handling
    const errorHandlingScore = analysisResults.metrics.security || 60;
    score += errorHandlingScore * weights.errorHandling;

    // User interface quality
    const uiScore = this.evaluateUIQuality(analysisResults);
    score += uiScore * weights.userInterface;

    return Math.min(score, 100);
  }

  async calculateScalability(analysisResults, cicdPatterns) {
    let score = 0;
    const weights = this.metricWeights.scalableReusable;

    // Code modularity
    const modularityScore = this.evaluateCodeModularity(analysisResults);
    score += modularityScore * weights.codeModularity;

    // Design patterns
    const designPatternsScore = this.evaluateDesignPatterns(analysisResults);
    score += designPatternsScore * weights.designPatterns;

    // Containerization
    const containerScore = cicdPatterns.patterns.containerization?.detected ? 90 : 20;
    score += containerScore * weights.containerization;

    // Load balancing and scaling
    const scalingScore = this.evaluateScalingCapabilities(analysisResults, cicdPatterns);
    score += scalingScore * weights.loadBalancing;

    // Caching strategies
    const cachingScore = this.evaluateCachingStrategies(analysisResults);
    score += cachingScore * weights.caching;

    // API design
    const apiScore = this.evaluateAPIDesign(analysisResults);
    score += apiScore * weights.apiDesign;

    return Math.min(score, 100);
  }

  async calculateBusinessOpportunity(analysisResults) {
    let score = 0;
    const weights = this.metricWeights.businessOpportunity;

    // Market potential (estimated based on technology stack)
    const marketScore = this.estimateMarketPotential(analysisResults);
    score += marketScore * weights.marketPotential;

    // Competitive advantage
    const competitiveScore = this.evaluateCompetitiveAdvantage(analysisResults);
    score += competitiveScore * weights.competitiveAdvantage;

    // Revenue model viability
    const revenueScore = this.evaluateRevenueModel(analysisResults);
    score += revenueScore * weights.revenueModel;

    // Time to market
    const timeToMarketScore = this.evaluateTimeToMarket(analysisResults);
    score += timeToMarketScore * weights.timeToMarket;

    // Scalability potential
    const scalabilityScore = this.evaluateScalabilityPotential(analysisResults);
    score += scalabilityScore * weights.scalability;

    return Math.min(score, 100);
  }

  async calculateImplementationEase(analysisResults) {
    let score = 0;
    const weights = this.metricWeights.easeOfImplementation;

    // Code complexity (inverse of complexity score)
    const complexityScore = 100 - this.calculateAverageComplexity(analysisResults);
    score += complexityScore * weights.codeComplexity;

    // Dependency management
    const dependencyScore = this.evaluateDependencyManagement(analysisResults);
    score += dependencyScore * weights.dependencyManagement;

    // Documentation quality
    const docScore = analysisResults.metrics.documentation || 50;
    score += docScore * weights.documentationQuality;

    // Test coverage
    const testScore = analysisResults.metrics.testCoverage || 30;
    score += testScore * weights.testCoverage;

    // Development tools and setup
    const toolsScore = this.evaluateDevelopmentTools(analysisResults);
    score += toolsScore * weights.developmentTools;

    return Math.min(score, 100);
  }

  async calculateFinancialFeasibility(analysisResults, cicdPatterns) {
    let score = 0;
    const weights = this.metricWeights.financialFeasibility;

    // Development cost estimation
    const devCostScore = this.estimateDevelopmentCost(analysisResults);
    score += devCostScore * weights.developmentCost;

    // Infrastructure cost
    const infraCostScore = this.estimateInfrastructureCost(analysisResults, cicdPatterns);
    score += infraCostScore * weights.infrastructureCost;

    // Maintenance cost
    const maintCostScore = this.estimateMaintenanceCost(analysisResults);
    score += maintCostScore * weights.maintenanceCost;

    // ROI projection
    const roiScore = this.calculateROIProjection(analysisResults);
    score += roiScore * weights.roiProjection;

    // Risk assessment
    const riskScore = this.assessFinancialRisk(analysisResults);
    score += riskScore * weights.riskAssessment;

    return Math.min(score, 100);
  }

  // Helper methods for specific evaluations
  detectMicroservicesPattern(analysisResults) {
    const microserviceIndicators = ['api', 'service', 'microservice', 'rest', 'graphql'];
    let score = 0;
    
    for (const file of analysisResults.files) {
      const filename = file.filename.toLowerCase();
      if (microserviceIndicators.some(indicator => filename.includes(indicator))) {
        score += 0.1;
      }
    }
    
    return Math.min(score, 1);
  }

  detectEmergingTechnologies(analysisResults) {
    const emergingTech = ['webassembly', 'graphql', 'serverless', 'edge computing', 'blockchain'];
    let score = 0;
    
    for (const tech of emergingTech) {
      if (analysisResults.summary.technologies.includes(tech) ||
          analysisResults.summary.frameworks.includes(tech)) {
        score += 20;
      }
    }
    
    return Math.min(score, 100);
  }

  evaluateArchitecturalPatterns(analysisResults) {
    const patterns = ['mvc', 'mvvm', 'clean architecture', 'hexagonal', 'cqrs'];
    let score = 50; // Base score
    
    const allContent = analysisResults.files.map(f => f.filename).join(' ').toLowerCase();
    for (const pattern of patterns) {
      if (allContent.includes(pattern.replace(' ', ''))) {
        score += 10;
      }
    }
    
    return Math.min(score, 100);
  }

  evaluatePerformanceOptimization(analysisResults) {
    const perfIndicators = ['cache', 'optimize', 'performance', 'lazy', 'async', 'worker'];
    let score = 40; // Base score
    
    for (const file of analysisResults.files) {
      const content = JSON.stringify(file).toLowerCase();
      for (const indicator of perfIndicators) {
        if (content.includes(indicator)) {
          score += 10;
          break;
        }
      }
    }
    
    return Math.min(score, 100);
  }

  evaluateAccessibility(analysisResults) {
    const a11yIndicators = ['aria', 'accessibility', 'a11y', 'alt=', 'role='];
    let score = 30; // Base score
    
    for (const file of analysisResults.files) {
      if (file.language === 'html' || file.extension === '.jsx' || file.extension === '.tsx') {
        const content = JSON.stringify(file).toLowerCase();
        for (const indicator of a11yIndicators) {
          if (content.includes(indicator)) {
            score += 15;
            break;
          }
        }
      }
    }
    
    return Math.min(score, 100);
  }

  evaluateMobileResponsiveness(analysisResults) {
    const responsiveIndicators = ['responsive', 'mobile', '@media', 'viewport', 'breakpoint'];
    let score = 40;
    
    for (const file of analysisResults.files) {
      if (file.language === 'css' || file.extension === '.scss' || file.extension === '.sass') {
        const content = JSON.stringify(file).toLowerCase();
        for (const indicator of responsiveIndicators) {
          if (content.includes(indicator)) {
            score += 15;
            break;
          }
        }
      }
    }
    
    return Math.min(score, 100);
  }

  evaluateUIQuality(analysisResults) {
    const uiFrameworks = ['react', 'vue', 'angular', 'svelte'];
    const hasUIFramework = uiFrameworks.some(framework => 
      analysisResults.summary.frameworks.includes(framework)
    );
    
    let score = hasUIFramework ? 70 : 40;
    
    // Check for UI component libraries
    const uiLibs = ['material-ui', 'antd', 'chakra', 'bootstrap', 'tailwind'];
    const allContent = JSON.stringify(analysisResults).toLowerCase();
    for (const lib of uiLibs) {
      if (allContent.includes(lib)) {
        score += 10;
        break;
      }
    }
    
    return Math.min(score, 100);
  }

  evaluateCodeModularity(analysisResults) {
    const moduleIndicators = ['import', 'export', 'module', 'class', 'function'];
    let score = 0;
    let totalLines = 0;
    let modularLines = 0;
    
    for (const file of analysisResults.files) {
      totalLines += file.lines || 0;
      const content = JSON.stringify(file).toLowerCase();
      for (const indicator of moduleIndicators) {
        if (content.includes(indicator)) {
          modularLines += file.lines || 0;
          break;
        }
      }
    }
    
    score = totalLines > 0 ? (modularLines / totalLines) * 100 : 50;
    return Math.min(score, 100);
  }

  calculateAverageComplexity(analysisResults) {
    const complexities = analysisResults.files
      .filter(f => f.complexity)
      .map(f => f.complexity);
    
    if (complexities.length === 0) return 25; // Default moderate complexity
    
    const avgComplexity = complexities.reduce((sum, c) => sum + c, 0) / complexities.length;
    return Math.min(avgComplexity * 2, 100); // Scale to 0-100
  }

  estimateMarketPotential(analysisResults) {
    // Estimate market based on technology stack and application type
    const techStack = [...analysisResults.summary.frameworks, ...analysisResults.summary.technologies];
    
    let marketCategory = 'default';
    if (techStack.some(tech => ['payment', 'stripe', 'paypal'].includes(tech))) {
      marketCategory = 'fintech';
    } else if (techStack.some(tech => ['shop', 'cart', 'ecommerce'].includes(tech))) {
      marketCategory = 'e-commerce';
    } else if (techStack.some(tech => ['react', 'vue', 'angular'].includes(tech))) {
      marketCategory = 'saas';
    }
    
    const market = this.industryBenchmarks.marketSizes[marketCategory];
    const potentialScore = (market.growth * 100) + (market.size / 1e11 * 10);
    
    return Math.min(potentialScore, 100);
  }

  estimateDevelopmentCost(analysisResults) {
    const languages = Object.keys(analysisResults.summary.languages);
    const totalLines = analysisResults.files.reduce((sum, f) => sum + (f.lines || 0), 0);
    
    let avgCostPerLOC = 50; // Default
    if (languages.length > 0) {
      const costs = languages.map(lang => 
        this.industryBenchmarks.costEstimates.developmentCostPerLOC[lang] || 50
      );
      avgCostPerLOC = costs.reduce((sum, cost) => sum + cost, 0) / costs.length;
    }
    
    const estimatedCost = totalLines * avgCostPerLOC;
    
    // Score inversely related to cost (lower cost = higher score)
    const costScore = Math.max(100 - (estimatedCost / 100000), 10);
    return Math.min(costScore, 100);
  }

  // Additional helper methods...
  evaluateDesignPatterns(analysisResults) { return 70; }
  evaluateScalingCapabilities(analysisResults, cicdPatterns) { return 65; }
  evaluateCachingStrategies(analysisResults) { return 60; }
  evaluateAPIDesign(analysisResults) { return 75; }
  evaluateCompetitiveAdvantage(analysisResults) { return 70; }
  evaluateRevenueModel(analysisResults) { return 65; }
  evaluateTimeToMarket(analysisResults) { return 75; }
  evaluateScalabilityPotential(analysisResults) { return 70; }
  evaluateDependencyManagement(analysisResults) { return 70; }
  evaluateDevelopmentTools(analysisResults) { return 75; }
  estimateInfrastructureCost(analysisResults, cicdPatterns) { return 70; }
  estimateMaintenanceCost(analysisResults) { return 75; }
  calculateROIProjection(analysisResults) { return 70; }
  assessFinancialRisk(analysisResults) { return 75; }

  async generateBreakdown(analysisResults, cicdPatterns, metrics) {
    return {
      degreeOfInnovativeness: {
        score: metrics.degreeOfInnovativeness,
        components: {
          modernFrameworks: analysisResults.summary.frameworks.length * 15,
          cloudNative: analysisResults.summary.technologies.filter(t => 
            ['aws', 'azure', 'gcp', 'kubernetes'].includes(t)
          ).length * 20,
          architecturalPatterns: 65
        }
      },
      userExperience: {
        score: metrics.userExperience,
        components: {
          performance: 70,
          accessibility: 60,
          mobileResponsive: 75,
          errorHandling: 65
        }
      },
      scalableReusable: {
        score: metrics.scalableReusable,
        components: {
          modularity: 80,
          designPatterns: 70,
          containerization: cicdPatterns.patterns.containerization?.detected ? 90 : 20,
          caching: 65
        }
      },
      businessOpportunity: {
        score: metrics.businessOpportunity,
        components: {
          marketPotential: 75,
          competitiveAdvantage: 70,
          revenueModel: 65,
          timeToMarket: 75
        }
      },
      easeOfImplementation: {
        score: metrics.easeOfImplementation,
        components: {
          codeComplexity: 75,
          dependencies: 70,
          documentation: analysisResults.metrics.documentation || 50,
          testCoverage: analysisResults.metrics.testCoverage || 30
        }
      },
      financialFeasibility: {
        score: metrics.financialFeasibility,
        components: {
          developmentCost: 70,
          infrastructureCost: 70,
          maintenanceCost: 75,
          roiProjection: 70
        }
      }
    };
  }

  async generateRecommendations(metrics) {
    const recommendations = [];
    
    Object.entries(metrics).forEach(([key, value]) => {
      if (typeof value === 'number' && value < 70 && key !== 'overall') {
        const metricName = key.replace(/([A-Z])/g, ' $1').trim();
        recommendations.push({
          metric: metricName,
          score: value,
          priority: value < 50 ? 'high' : 'medium',
          suggestion: this.getImprovementSuggestion(key, value)
        });
      }
    });
    
    return recommendations;
  }

  getImprovementSuggestion(metric, score) {
    const suggestions = {
      degreeOfInnovativeness: 'Adopt modern frameworks, cloud-native technologies, and emerging tech patterns',
      userExperience: 'Focus on performance optimization, accessibility, and mobile responsiveness',
      scalableReusable: 'Implement modular architecture, design patterns, and containerization',
      businessOpportunity: 'Analyze market potential and competitive positioning more thoroughly',
      easeOfImplementation: 'Reduce code complexity, improve documentation, and increase test coverage',
      financialFeasibility: 'Optimize development costs and infrastructure expenses'
    };
    
    return suggestions[metric] || 'Review and improve this metric area';
  }
}

module.exports = MetricsEngine;