const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
require('dotenv').config();

const CodeAnalyzer = require('./analyzers/codeAnalyzer');
const MetricsEngine = require('./engines/metricsEngine');
const CICDPatternDetector = require('./analyzers/cicdPatternDetector');
const ReportGenerator = require('./utils/reportGenerator');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// File upload configuration
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
    files: 100
  }
});

// Initialize analyzers
const codeAnalyzer = new CodeAnalyzer();
const metricsEngine = new MetricsEngine();
const cicdDetector = new CICDPatternDetector();
const reportGenerator = new ReportGenerator();

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Get sample data for demonstration
app.get('/api/sample-data', async (req, res) => {
  try {
    const sampleData = await reportGenerator.generateSampleReport();
    res.json(sampleData);
  } catch (error) {
    console.error('Error generating sample data:', error);
    res.status(500).json({ error: 'Failed to generate sample data' });
  }
});

// Upload and analyze codebase
app.post('/api/analyze', upload.array('files', 100), async (req, res) => {
  try {
    const { projectName = 'Unknown Project' } = req.body;
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    console.log(`Starting analysis for project: ${projectName}`);
    console.log(`Analyzing ${files.length} files`);

    // Analyze uploaded files
    const analysisResults = await codeAnalyzer.analyzeFiles(files);
    
    // Detect CI/CD patterns
    const cicdPatterns = await cicdDetector.detectPatterns(files);
    
    // Calculate metrics
    const metrics = await metricsEngine.calculateMetrics(analysisResults, cicdPatterns);
    
    // Generate comprehensive report
    const report = await reportGenerator.generateReport({
      projectName,
      analysisResults,
      cicdPatterns,
      metrics,
      timestamp: new Date().toISOString()
    });

    // Clean up uploaded files
    await Promise.all(files.map(file => fs.remove(file.path)));

    res.json(report);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Analysis failed', details: error.message });
  }
});

// Get detailed metrics explanation
app.get('/api/metrics/explanation', (req, res) => {
  res.json({
    metrics: [
      {
        name: 'Degree of Innovativeness',
        description: 'Measures use of modern technologies, architectural patterns, and innovative solutions',
        factors: ['Modern frameworks', 'Microservices adoption', 'Cloud-native patterns', 'AI/ML integration']
      },
      {
        name: 'User Experience',
        description: 'Evaluates frontend quality, performance optimization, and user-centric design',
        factors: ['Performance metrics', 'Accessibility', 'Mobile responsiveness', 'Error handling']
      },
      {
        name: 'Scalable / Reusable',
        description: 'Assesses code modularity, design patterns, and horizontal scaling capabilities',
        factors: ['Code modularity', 'Design patterns', 'Containerization', 'Load balancing']
      },
      {
        name: 'Business Opportunity',
        description: 'Analyzes market potential, competitive advantage, and revenue generation capabilities',
        factors: ['Market size', 'Competitive analysis', 'Revenue model', 'Time to market']
      },
      {
        name: 'Ease of Implementation',
        description: 'Evaluates development complexity, resource requirements, and technical feasibility',
        factors: ['Code complexity', 'Dependency management', 'Documentation quality', 'Test coverage']
      },
      {
        name: 'Financial Feasibility',
        description: 'Assesses cost-effectiveness, ROI potential, and budget requirements',
        factors: ['Development cost', 'Infrastructure cost', 'Maintenance cost', 'ROI projection']
      }
    ]
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 DevOps Excellence Scanner Backend running on port ${PORT}`);
  console.log(`📊 Ready to analyze codebases and CI/CD patterns`);
});

module.exports = app;