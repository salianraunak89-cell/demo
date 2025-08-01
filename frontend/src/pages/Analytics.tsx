import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ChartBarIcon,
  TrendingUpIcon,
  CalendarIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

const Analytics: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">DevOps Analytics</h1>
          <p className="text-gray-600 mt-2">
            Track trends and insights across your DevOps excellence journey
          </p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-outline">
            <CalendarIcon className="w-5 h-5 mr-2" />
            Time Range
          </button>
          <button className="btn-primary">
            <TrendingUpIcon className="w-5 h-5 mr-2" />
            Generate Report
          </button>
        </div>
      </div>

      {/* Coming Soon */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center mx-auto mb-6">
          <ChartBarIcon className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Advanced Analytics Coming Soon</h2>
        <p className="text-gray-600 max-w-md mx-auto mb-8">
          Historical trending, comparative analysis, and predictive insights for your DevOps metrics will be available here.
        </p>
        <div className="flex justify-center space-x-4">
          <Link to="/upload" className="btn-primary">
            Analyze New Project
          </Link>
          <Link to="/" className="btn-outline">
            View Dashboard
          </Link>
        </div>
      </motion.div>

      {/* Feature Preview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card text-center"
        >
          <TrendingUpIcon className="w-12 h-12 text-primary-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Trend Analysis</h3>
          <p className="text-gray-600 text-sm">
            Track how your DevOps metrics improve over time across multiple analyses.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card text-center"
        >
          <ChartBarIcon className="w-12 h-12 text-success-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Comparative Insights</h3>
          <p className="text-gray-600 text-sm">
            Compare performance across different projects and teams in your organization.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card text-center"
        >
          <ClockIcon className="w-12 h-12 text-warning-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Predictive Analytics</h3>
          <p className="text-gray-600 text-sm">
            Get predictions on future performance and recommendations for improvement.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;