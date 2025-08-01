import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudArrowUpIcon,
  DocumentIcon,
  XMarkIcon,
  PlayIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

interface UploadedFile {
  file: File;
  id: string;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  progress: number;
}

const Upload: React.FC = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [projectName, setProjectName] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const navigate = useNavigate();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: UploadedFile[] = acceptedFiles.map((file) => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      status: 'pending',
      progress: 0,
    }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
  } = useDropzone({
    onDrop,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
    accept: {
      'text/plain': ['.txt'],
      'text/javascript': ['.js', '.jsx'],
      'text/typescript': ['.ts', '.tsx'],
      'text/python': ['.py'],
      'text/java': ['.java'],
      'text/csharp': ['.cs'],
      'text/php': ['.php'],
      'text/ruby': ['.rb'],
      'text/go': ['.go'],
      'text/rust': ['.rs'],
      'text/kotlin': ['.kt'],
      'text/swift': ['.swift'],
      'text/cpp': ['.cpp', '.cc', '.cxx', '.c++', '.hpp', '.h++'],
      'text/c': ['.c', '.h'],
      'text/css': ['.css', '.scss', '.sass', '.less'],
      'text/html': ['.html', '.htm'],
      'text/xml': ['.xml'],
      'application/json': ['.json'],
      'text/yaml': ['.yml', '.yaml'],
      'text/dockerfile': ['Dockerfile'],
      'text/shell': ['.sh', '.bash'],
    },
    multiple: true,
    maxSize: 10 * 1024 * 1024, // 10MB per file
  });

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const analyzeCode = async () => {
    if (uploadedFiles.length === 0) {
      toast.error('Please upload at least one file');
      return;
    }

    if (!projectName.trim()) {
      toast.error('Please enter a project name');
      return;
    }

    setIsAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append('projectName', projectName);

      uploadedFiles.forEach((uploadedFile) => {
        formData.append('files', uploadedFile.file);
      });

      // Update file statuses to uploading
      setUploadedFiles((prev) =>
        prev.map((file) => ({ ...file, status: 'uploading' as const }))
      );

      const response = await axios.post('/api/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = progressEvent.total 
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : 0;
          
          setUploadedFiles((prev) =>
            prev.map((file) => ({ ...file, progress }))
          );
        },
      });

      // Update file statuses to completed
      setUploadedFiles((prev) =>
        prev.map((file) => ({ ...file, status: 'completed' as const, progress: 100 }))
      );

      toast.success('Analysis completed successfully!');
      
      // Store results and navigate
      localStorage.setItem('analysisResults', JSON.stringify(response.data));
      navigate('/results');

    } catch (error) {
      console.error('Analysis failed:', error);
      
      // Update file statuses to error
      setUploadedFiles((prev) =>
        prev.map((file) => ({ ...file, status: 'error' as const, progress: 0 }))
      );

      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.error || 'Analysis failed');
      } else {
        toast.error('Analysis failed. Please try again.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getFileIcon = (filename: string) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'js':
      case 'jsx':
      case 'ts':
      case 'tsx':
        return '🟡';
      case 'py':
        return '🐍';
      case 'java':
        return '☕';
      case 'cs':
        return '🔷';
      case 'php':
        return '🐘';
      case 'rb':
        return '💎';
      case 'go':
        return '🐹';
      case 'rs':
        return '🦀';
      case 'kt':
        return '🎯';
      case 'swift':
        return '🦉';
      case 'cpp':
      case 'cc':
      case 'cxx':
      case 'c++':
      case 'c':
        return '⚙️';
      case 'html':
      case 'htm':
        return '🌐';
      case 'css':
      case 'scss':
      case 'sass':
      case 'less':
        return '🎨';
      case 'json':
        return '📋';
      case 'yml':
      case 'yaml':
        return '📄';
      case 'md':
        return '📝';
      default:
        return '📄';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Upload Your Code for DevOps Analysis
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Upload your codebase files to get comprehensive analysis across all 6 dimensions of DevOps excellence.
          Supports all major programming languages and CI/CD configurations.
        </p>
      </div>

      {/* Project Name Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label htmlFor="projectName" className="block text-sm font-medium text-gray-700 mb-2">
              Project Name
            </label>
            <input
              type="text"
              id="projectName"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Enter your project name..."
              className="input"
              disabled={isAnalyzing}
            />
          </div>
          <div className="text-center">
            <div className="text-sm text-gray-500 mb-1">Files Uploaded</div>
            <div className="text-2xl font-bold text-primary-600">{uploadedFiles.length}</div>
          </div>
        </div>
      </motion.div>

      {/* Upload Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div
          {...getRootProps()}
          className={`
            relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 cursor-pointer
            ${dragActive || isDragActive 
              ? 'border-primary-400 bg-primary-50' 
              : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
            }
            ${isAnalyzing ? 'pointer-events-none opacity-50' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          <div className="space-y-4">
            <motion.div
              animate={{ 
                scale: dragActive || isDragActive ? 1.1 : 1,
                rotate: dragActive || isDragActive ? 5 : 0 
              }}
              className="w-16 h-16 mx-auto bg-primary-100 rounded-full flex items-center justify-center"
            >
              <CloudArrowUpIcon className="w-8 h-8 text-primary-600" />
            </motion.div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {dragActive || isDragActive ? 'Drop your files here' : 'Upload your code files'}
              </h3>
              <p className="text-gray-600">
                Drag and drop files here, or{' '}
                <span className="text-primary-600 font-medium">browse</span> to select files
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Supports: JS, TS, Python, Java, C#, PHP, Ruby, Go, Rust, Kotlin, Swift, C/C++, HTML, CSS, JSON, YAML, Dockerfile, Shell scripts
              </p>
            </div>
          </div>

          {/* Upload Progress Overlay */}
          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-xl flex items-center justify-center"
              >
                <div className="text-center">
                  <div className="loading-spinner mx-auto mb-4"></div>
                  <div className="text-lg font-semibold text-gray-900">Analyzing Code...</div>
                  <div className="text-sm text-gray-600">This may take a few moments</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* File List */}
      <AnimatePresence>
        {uploadedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Uploaded Files ({uploadedFiles.length})
              </h3>
              {!isAnalyzing && (
                <button
                  onClick={() => setUploadedFiles([])}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {uploadedFiles.map((uploadedFile, index) => (
                <motion.div
                  key={uploadedFile.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex-shrink-0 text-2xl">
                    {getFileIcon(uploadedFile.file.name)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {uploadedFile.file.name}
                      </p>
                      {uploadedFile.status === 'completed' && (
                        <CheckCircleIcon className="w-4 h-4 text-success-500" />
                      )}
                      {uploadedFile.status === 'error' && (
                        <ExclamationTriangleIcon className="w-4 h-4 text-error-500" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(uploadedFile.file.size)}
                    </p>
                    
                    {/* Progress Bar */}
                    {uploadedFile.status === 'uploading' && (
                      <div className="mt-2">
                        <div className="progress-bar h-1">
                          <div
                            className="progress-fill h-1"
                            style={{ width: `${uploadedFile.progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex-shrink-0">
                    {uploadedFile.status === 'pending' && !isAnalyzing && (
                      <button
                        onClick={() => removeFile(uploadedFile.id)}
                        className="p-1 text-gray-400 hover:text-gray-600 rounded"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    )}
                    {uploadedFile.status === 'uploading' && (
                      <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {uploadedFile.status === 'completed' && (
                      <div className="text-success-600">
                        <CheckCircleIcon className="w-5 h-5" />
                      </div>
                    )}
                    {uploadedFile.status === 'error' && (
                      <div className="text-error-600">
                        <ExclamationTriangleIcon className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex justify-center space-x-4"
      >
        <button
          onClick={analyzeCode}
          disabled={uploadedFiles.length === 0 || !projectName.trim() || isAnalyzing}
          className="btn-primary px-8 py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAnalyzing ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              Analyzing...
            </>
          ) : (
            <>
              <PlayIcon className="w-5 h-5 mr-2" />
              Start Analysis
            </>
          )}
        </button>
        
        {uploadedFiles.length > 0 && !isAnalyzing && (
          <button
            onClick={() => {
              setUploadedFiles([]);
              setProjectName('');
            }}
            className="btn-outline px-8 py-3 text-base"
          >
            Reset
          </button>
        )}
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200"
      >
        <h4 className="text-lg font-semibold text-blue-900 mb-4">💡 Analysis Tips</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h5 className="font-medium mb-2">For Best Results:</h5>
            <ul className="space-y-1">
              <li>• Include CI/CD configuration files</li>
              <li>• Upload Docker and deployment configs</li>
              <li>• Include test files and documentation</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium mb-2">Supported Analysis:</h5>
            <ul className="space-y-1">
              <li>• Multi-language code quality assessment</li>
              <li>• CI/CD pattern detection across 50+ platforms</li>
              <li>• Security vulnerability scanning</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Upload;