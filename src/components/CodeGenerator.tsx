'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Code, 
  Copy, 
  Download, 
  RefreshCw, 
  Check, 
  Zap,
  FileText,
  Palette,
  Database,
  Globe
} from 'lucide-react';
import toast from 'react-hot-toast';

interface CodeGeneratorProps {
  components: any[];
  onGenerateCode: (type: string, description: string) => Promise<any>;
}

export default function CodeGenerator({ components, onGenerateCode }: CodeGeneratorProps) {
  const [generatedCode, setGeneratedCode] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js' | 'react'>('html');
  const [copied, setCopied] = useState<string | null>(null);

  const generateCode = async (type: 'frontend' | 'backend' | 'fullstack') => {
    setIsGenerating(true);
    try {
      const description = `Generate ${type} code for a project with ${components.length} components: ${components.map(c => c.type).join(', ')}`;
      
      const result = await onGenerateCode(type, description);
      setGeneratedCode(result);
      toast.success('Code generated successfully!');
    } catch (error) {
      toast.error('Failed to generate code');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const downloadCode = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const codeTabs = [
    { id: 'html', label: 'HTML', icon: FileText },
    { id: 'css', label: 'CSS', icon: Palette },
    { id: 'js', label: 'JavaScript', icon: Code },
    { id: 'react', label: 'React', icon: Globe },
  ];

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold flex items-center space-x-2">
          <Code className="w-5 h-5" />
          <span>Code Generator</span>
        </h3>
        <div className="flex space-x-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => generateCode('frontend')}
            disabled={isGenerating}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center space-x-2"
          >
            <Palette className="w-4 h-4" />
            <span>Frontend</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => generateCode('backend')}
            disabled={isGenerating}
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 flex items-center space-x-2"
          >
            <Database className="w-4 h-4" />
            <span>Backend</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => generateCode('fullstack')}
            disabled={isGenerating}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 flex items-center space-x-2"
          >
            <Zap className="w-4 h-4" />
            <span>Full Stack</span>
          </motion.button>
        </div>
      </div>

      {isGenerating && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="spinner w-8 h-8 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Generating code with AI...</p>
          </div>
        </div>
      )}

      {generatedCode && !isGenerating && (
        <div className="space-y-4">
          {/* Code Tabs */}
          <div className="flex border-b border-slate-200 dark:border-slate-700">
            {codeTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-muted-foreground hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Code Content */}
          <div className="relative">
            <div className="absolute top-4 right-4 flex space-x-2 z-10">
              <button
                onClick={() => copyToClipboard(
                  generatedCode.code[activeTab] || generatedCode.code.html || '',
                  activeTab
                )}
                className="p-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors"
              >
                {copied === activeTab ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => downloadCode(
                  generatedCode.code[activeTab] || generatedCode.code.html || '',
                  `component.${activeTab === 'js' ? 'js' : activeTab === 'css' ? 'css' : 'html'}`
                )}
                className="p-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
            
            <pre className="bg-slate-900 text-slate-100 p-6 rounded-lg overflow-x-auto text-sm">
              <code>{generatedCode.code[activeTab] || generatedCode.code.html || 'No code available'}</code>
            </pre>
          </div>

          {/* Explanation */}
          {generatedCode.explanation && (
            <div className="bg-slate-50 dark:bg-slate-700 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">AI Explanation:</h4>
              <p className="text-sm text-muted-foreground">{generatedCode.explanation}</p>
            </div>
          )}

          {/* Dependencies */}
          {generatedCode.dependencies && generatedCode.dependencies.length > 0 && (
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <h4 className="font-semibold mb-2 text-blue-900 dark:text-blue-100">Dependencies:</h4>
              <div className="flex flex-wrap gap-2">
                {generatedCode.dependencies.map((dep: string, index: number) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 text-xs rounded-full"
                  >
                    {dep}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!generatedCode && !isGenerating && (
        <div className="text-center py-12">
          <Code className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h4 className="text-lg font-semibold mb-2">Generate Code</h4>
          <p className="text-muted-foreground mb-6">
            Use AI to generate production-ready code for your components
          </p>
          <div className="flex justify-center space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => generateCode('frontend')}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center space-x-2"
            >
              <Palette className="w-4 h-4" />
              <span>Generate Frontend</span>
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
}
