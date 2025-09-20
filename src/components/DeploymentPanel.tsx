'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Rocket, 
  ExternalLink, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Clock,
  Settings,
  Globe,
  Download,
  Copy,
  Eye
} from 'lucide-react';
import toast from 'react-hot-toast';

interface DeploymentPanelProps {
  projectId: string;
  onDeploy: (projectId: string) => Promise<any>;
}

interface Deployment {
  id: string;
  status: 'pending' | 'building' | 'deployed' | 'failed' | 'cancelled';
  url?: string;
  buildId?: string;
  logs: string[];
  lastDeployed?: string;
  platform: string;
}

export default function DeploymentPanel({ projectId, onDeploy }: DeploymentPanelProps) {
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [isDeploying, setIsDeploying] = useState(false);
  const [selectedDeployment, setSelectedDeployment] = useState<Deployment | null>(null);
  const [showLogs, setShowLogs] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'deployed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'building':
        return <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'deployed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'building':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const handleDeploy = async () => {
    setIsDeploying(true);
    try {
      const result = await onDeploy(projectId);
      if (result) {
        toast.success('Deployment started successfully!');
        
        const newDeployment: Deployment = {
          id: result.deploymentId,
          status: 'pending',
          platform: 'vercel',
          logs: ['Deployment initiated...'],
        };
        setDeployments(prev => [newDeployment, ...prev]);
        setSelectedDeployment(newDeployment);
      }
    } catch (error) {
      toast.error('Failed to start deployment');
    } finally {
      setIsDeploying(false);
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('URL copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy URL');
    }
  };

  const openUrl = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold flex items-center space-x-2">
          <Rocket className="w-5 h-5" />
          <span>Deployment</span>
        </h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleDeploy}
          disabled={isDeploying}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 flex items-center space-x-2"
        >
          <Rocket className="w-4 h-4" />
          <span>{isDeploying ? 'Deploying...' : 'Deploy Now'}</span>
        </motion.button>
      </div>

      {deployments.length === 0 ? (
        <div className="text-center py-12">
          <Rocket className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h4 className="text-lg font-semibold mb-2">No Deployments Yet</h4>
          <p className="text-muted-foreground mb-6">
            Deploy your project to make it live on the web
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDeploy}
            disabled={isDeploying}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50"
          >
            Deploy Your First Project
          </motion.button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Deployment List */}
          <div className="space-y-3">
            {deployments.map((deployment) => (
              <motion.div
                key={deployment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 border rounded-lg cursor-pointer transition-all ${
                  selectedDeployment?.id === deployment.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
                onClick={() => setSelectedDeployment(deployment)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(deployment.status)}
                    <div>
                      <h4 className="font-medium">
                        Deployment #{deployment.id.slice(-6)}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {deployment.platform} • {deployment.lastDeployed 
                          ? new Date(deployment.lastDeployed).toLocaleString()
                          : 'Just now'
                        }
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(deployment.status)}`}>
                      {deployment.status}
                    </span>
                    {deployment.url && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openUrl(deployment.url!);
                        }}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Selected Deployment Details */}
          {selectedDeployment && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="border border-slate-200 dark:border-slate-700 rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold">Deployment Details</h4>
                <div className="flex space-x-2">
                  {selectedDeployment.url && (
                    <>
                      <button
                        onClick={() => copyUrl(selectedDeployment.url!)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openUrl(selectedDeployment.url!)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setShowLogs(!showLogs)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {selectedDeployment.url && (
                <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Globe className="w-4 h-4 text-blue-500" />
                    <span className="font-medium">Live URL:</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <code className="flex-1 text-sm bg-white dark:bg-slate-800 px-2 py-1 rounded border">
                      {selectedDeployment.url}
                    </code>
                    <button
                      onClick={() => copyUrl(selectedDeployment.url!)}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-600 rounded"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              )}

              {showLogs && selectedDeployment.logs.length > 0 && (
                <div className="mt-4">
                  <h5 className="font-medium mb-2">Build Logs:</h5>
                  <div className="bg-slate-900 text-slate-100 p-4 rounded-lg max-h-40 overflow-y-auto">
                    <pre className="text-xs">
                      {selectedDeployment.logs.join('\n')}
                    </pre>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
