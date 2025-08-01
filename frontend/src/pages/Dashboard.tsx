import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ChartBarIcon,
  TrendingUpIcon,
  CpuChipIcon,
  ShieldCheckIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  CloudArrowUpIcon,
  DocumentChartBarIcon,
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import axios from 'axios';

interface SampleData {
  meta: {
    projectName: string;
    timestamp: string;
    totalFiles: number;
  };
  summary: {
    overallScore: number;
    grades: Record<string, string>;
    riskLevel: {
      level: string;
      color: string;
      description: string;
    };
  };
  metrics: Record<string, {
    score: number;
    grade: string;
    description: string;
  }>;
  technicalAnalysis: {
    codebase: {
      languages: Record<string, number>;
      frameworks: string[];
      technologies: string[];
      totalLines: number;
      codeQuality: number;
      testCoverage: number;
    };
    cicd: {
      unifiedScore: number;
      scalabilityScore: number;
      modernizationScore: number;
    };
  };
  recommendations: {
    priority: Array<{
      type: string;
      category: string;
      title: string;
      priority: string;
    }>;
  };
}

const Dashboard: React.FC = () => {
  const [sampleData, setSampleData] = useState<SampleData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSampleData = async () => {
      try {
        const response = await axios.get('/api/sample-data');
        setSampleData(response.data);
      } catch (error) {
        console.error('Error fetching sample data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSampleData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
        <span className="ml-3 text-gray-600">Loading dashboard data...</span>
      </div>
    );
  }

  if (!sampleData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Unable to load dashboard data.</p>
        <Link to="/upload" className="btn-primary mt-4">
          Upload Your First Project
        </Link>
      </div>
    );
  }

  const metricsData = [
    {
      name: 'Innovativeness',
      score: sampleData.metrics.degreeOfInnovativeness?.score || 0,
      color: '#3b82f6',
      icon: CpuChipIcon,
    },
    {
      name: 'User Experience',
      score: sampleData.metrics.userExperience?.score || 0,
      color: '#10b981',
      icon: UserGroupIcon,
    },
    {
      name: 'Scalability',
      score: sampleData.metrics.scalableReusable?.score || 0,
      color: '#f59e0b',
      icon: TrendingUpIcon,
    },
    {
      name: 'Business Opportunity',
      score: sampleData.metrics.businessOpportunity?.score || 0,
      color: '#8b5cf6',
      icon: CurrencyDollarIcon,
    },
    {
      name: 'Implementation',
      score: sampleData.metrics.easeOfImplementation?.score || 0,
      color: '#ef4444',
      icon: ChartBarIcon,
    },
    {
      name: 'Financial',
      score: sampleData.metrics.financialFeasibility?.score || 0,
      color: '#06b6d4',
      icon: ShieldCheckIcon,
    },
  ];

  const radarData = metricsData.map(metric => ({
    metric: metric.name,
    score: metric.score,
  }));

  const languageData = Object.entries(sampleData.technicalAnalysis.codebase.languages).map(
    ([language, count]) => ({
      name: language.charAt(0).toUpperCase() + language.slice(1),
      value: count,
    })
  );

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#84cc16'];

  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'grade-a';
    if (grade.startsWith('B')) return 'grade-b';
    if (grade.startsWith('C')) return 'grade-c';
    if (grade.startsWith('D')) return 'grade-d';
    return 'grade-f';
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-success-600 bg-success-50 border-success-200';
      case 'medium': return 'text-warning-600 bg-warning-50 border-warning-200';
      case 'high': return 'text-error-600 bg-error-50 border-error-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">DevOps Excellence Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Value-adding framework for Scaling DevOps Excellence across {sampleData.meta.totalFiles} files
          </p>
        </div>
        <div className="flex space-x-3">
          <Link to="/upload" className="btn-primary">
            <CloudArrowUpIcon className="w-5 h-5 mr-2" />
            New Analysis
          </Link>
          <Link to="/results" className="btn-outline">
            <DocumentChartBarIcon className="w-5 h-5 mr-2" />
            View Details
          </Link>
        </div>
      </div>

      {/* Overall Score Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card bg-gradient-to-br from-primary-500 to-primary-700 text-white relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 transform translate-x-16 -translate-y-8">
          <div className="w-32 h-32 bg-white/10 rounded-full"></div>
        </div>
        <div className="relative">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold mb-2">Project: {sampleData.meta.projectName}</h2>
              <div className="flex items-center space-x-4">
                <div>
                  <div className="text-4xl font-bold">{sampleData.summary.overallScore.toFixed(1)}</div>
                  <div className="text-primary-200">Overall Score</div>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getGradeColor(sampleData.summary.grades.overall)}`}>
                  Grade: {sampleData.summary.grades.overall}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getRiskColor(sampleData.summary.riskLevel.level)}`}>
                {sampleData.summary.riskLevel.level.toUpperCase()} RISK
              </div>
              <p className="text-primary-200 text-sm mt-2 max-w-xs">
                {sampleData.summary.riskLevel.description}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metricsData.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="metric-card group hover:scale-105 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${metric.color}20`, color: metric.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{metric.name}</h3>
                    <p className="text-sm text-gray-500">Score</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">{metric.score.toFixed(1)}</div>
                  <div className={`text-xs px-2 py-1 rounded-full ${getGradeColor(sampleData.summary.grades[Object.keys(sampleData.metrics)[index]] || 'F')}`}>
                    {sampleData.summary.grades[Object.keys(sampleData.metrics)[index]] || 'F'}
                  </div>
                </div>
              </div>
              <div className="progress-bar">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${metric.score}%` }}
                  transition={{ delay: index * 0.1 + 0.5, duration: 1 }}
                  className="progress-fill"
                  style={{ backgroundColor: metric.color }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Radar Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="card"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Radar</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" className="text-xs" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} className="text-xs" />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#3b82f6"
                  fill="#3b82f6"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Language Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
          className="card"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Language Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={languageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {languageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {languageData.map((language, index) => (
              <div key={language.name} className="flex items-center space-x-2 text-sm">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-gray-600">{language.name}</span>
                <span className="text-gray-400">({language.value})</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="card-compact text-center"
        >
          <div className="text-2xl font-bold text-primary-600">{sampleData.technicalAnalysis.codebase.totalLines.toLocaleString()}</div>
          <div className="text-sm text-gray-500">Lines of Code</div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="card-compact text-center"
        >
          <div className="text-2xl font-bold text-success-600">{sampleData.technicalAnalysis.codebase.testCoverage}%</div>
          <div className="text-sm text-gray-500">Test Coverage</div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="card-compact text-center"
        >
          <div className="text-2xl font-bold text-warning-600">{sampleData.technicalAnalysis.cicd.unifiedScore.toFixed(1)}</div>
          <div className="text-sm text-gray-500">CI/CD Score</div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="card-compact text-center"
        >
          <div className="text-2xl font-bold text-purple-600">{sampleData.technicalAnalysis.codebase.frameworks.length}</div>
          <div className="text-sm text-gray-500">Frameworks</div>
        </motion.div>
      </div>

      {/* Recent Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Priority Recommendations</h3>
          <Link to="/results" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
            View All
            <ArrowRightIcon className="w-4 h-4 ml-1" />
          </Link>
        </div>
        <div className="space-y-4">
          {sampleData.recommendations.priority.slice(0, 3).map((recommendation, index) => (
            <div key={index} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                recommendation.priority === 'high' ? 'bg-error-500' :
                recommendation.priority === 'medium' ? 'bg-warning-500' : 'bg-success-500'
              }`} />
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="text-sm font-medium text-gray-900">{recommendation.title}</h4>
                  <span className={`badge ${
                    recommendation.priority === 'high' ? 'badge-error' :
                    recommendation.priority === 'medium' ? 'badge-warning' : 'badge-success'
                  }`}>
                    {recommendation.priority}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{recommendation.category}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;