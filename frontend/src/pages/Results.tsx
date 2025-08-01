import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  DocumentChartBarIcon,
  ChartBarIcon,
  ArrowDownTrayIcon,
  ShareIcon,
  PrinterIcon,
} from '@heroicons/react/24/outline';

const Results: React.FC = () => {
  const [analysisResults, setAnalysisResults] = useState<any>(null);

  useEffect(() => {
    // Try to get results from localStorage (from upload process)
    const stored = localStorage.getItem('analysisResults');
    if (stored) {
      setAnalysisResults(JSON.parse(stored));
    }
  }, []);

  if (!analysisResults) {
    return (
      <div className="text-center py-12">
        <DocumentChartBarIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Analysis Results</h2>
        <p className="text-gray-600 mb-6">
          Upload and analyze your code to see detailed results here.
        </p>
        <Link to="/upload" className="btn-primary">
          Start New Analysis
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analysis Results</h1>
          <p className="text-gray-600 mt-2">
            Comprehensive DevOps Excellence analysis for {analysisResults.meta?.projectName}
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-outline">
            <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
            Export PDF
          </button>
          <button className="btn-outline">
            <ShareIcon className="w-5 h-5 mr-2" />
            Share
          </button>
          <button className="btn-outline">
            <PrinterIcon className="w-5 h-5 mr-2" />
            Print
          </button>
        </div>
      </div>

      {/* Results content would be displayed here */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Analysis Report</h3>
        <p className="text-gray-600 mb-4">
          Your comprehensive analysis report will be displayed here with all metrics, recommendations, and insights.
        </p>
        <div className="bg-gray-50 rounded-lg p-6">
          <pre className="text-sm text-gray-700 overflow-x-auto">
            {JSON.stringify(analysisResults, null, 2)}
          </pre>
        </div>
      </motion.div>
    </div>
  );
};

export default Results;