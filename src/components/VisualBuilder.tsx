'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

interface EditableElement {
  id: string;
  content: string;
  type: string;
}

interface VisualBuilderProps {
  onBack: () => void;
}

export default function VisualBuilder({ onBack }: VisualBuilderProps) {
  const [generatedHTML, setGeneratedHTML] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [editableElements, setEditableElements] = useState<EditableElement[]>([]);
  const [selectedElement, setSelectedElement] = useState<EditableElement | null>(null);
  const [customPrompt, setCustomPrompt] = useState('');
  const [activeTab, setActiveTab] = useState<'generate' | 'edit' | 'preview'>('generate');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [savedProjects, setSavedProjects] = useState<any[]>([]);
  const [lastGeneratedPrompt, setLastGeneratedPrompt] = useState('');
  const [generationStatus, setGenerationStatus] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Load saved projects on component mount
  useEffect(() => {
    const saved = localStorage.getItem('savedProjects');
    if (saved) {
      setSavedProjects(JSON.parse(saved));
    }
  }, []);

  // Debug state changes
  useEffect(() => {
    console.log('VisualBuilder state changed:', {
      isGenerating,
      generationStatus,
      lastGeneratedPrompt,
      customPrompt
    });
  }, [isGenerating, generationStatus, lastGeneratedPrompt, customPrompt]);

  const generateWebsite = async (prompt: string) => {
    if (!prompt.trim()) {
      alert('Please enter a prompt for the website');
      return;
    }

    console.log('Starting generation with prompt:', prompt);
    setIsGenerating(true);
    setLastGeneratedPrompt(prompt);
    setGenerationStatus('🚀 Starting AI generation...');
    
    // Force re-render
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
      console.log('Sending request to API...');
      setGenerationStatus('📡 Connecting to AI...');
      
      const response = await fetch('/api/ai/generate-website', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      console.log('Response status:', response.status);
      setGenerationStatus('⚡ Processing AI response...');

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API Response received:', data);

      if (data.html) {
        setGeneratedHTML(data.html);
        setEditableElements(data.editableElements || []);
        setActiveTab('preview');
        setGenerationStatus('✅ Website generated successfully!');
        console.log('Website generated and set successfully');
      } else {
        throw new Error('No HTML generated');
      }
    } catch (error) {
      console.error('Error generating website:', error);
      setGenerationStatus('❌ Error generating website');
      alert('Failed to generate website. Please try again.');
    } finally {
      setIsGenerating(false);
      setTimeout(() => setGenerationStatus(''), 5000);
    }
  };

  const updateElement = (id: string, content: string) => {
    if (!iframeRef.current) return;

    try {
      const iframe = iframeRef.current;
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      
      if (iframeDoc) {
        const element = iframeDoc.querySelector(`[data-id="${id}"]`);
        if (element) {
          element.textContent = content;
          
          // Update the editable elements state
          setEditableElements(prev => 
            prev.map(el => el.id === id ? { ...el, content } : el)
          );
        }
      }
    } catch (error) {
      console.error('Error updating element:', error);
    }
  };

  const updateHTMLContent = (newHTML: string) => {
    setGeneratedHTML(newHTML);
    if (iframeRef.current) {
      iframeRef.current.srcdoc = newHTML;
    }
  };

  const downloadCode = () => {
    if (!generatedHTML) return;
    
    const blob = new Blob([generatedHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName || 'website'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const saveProject = () => {
    if (!generatedHTML) {
      alert('No website to save');
      return;
    }

    if (!projectName.trim()) {
      alert('Please enter a project name');
      return;
    }

    setIsSaving(true);
    
    const project = {
      id: Date.now().toString(),
      name: projectName,
      html: generatedHTML,
      editableElements,
      createdAt: new Date().toISOString()
    };

    const updatedProjects = [...savedProjects, project];
    setSavedProjects(updatedProjects);
    localStorage.setItem('savedProjects', JSON.stringify(updatedProjects));
    
    setIsSaving(false);
    alert('Project saved successfully!');
  };

  const loadProject = (project: any) => {
    setGeneratedHTML(project.html);
    setEditableElements(project.editableElements || []);
    setProjectName(project.name);
    setActiveTab('preview');
  };

  const deployWebsite = () => {
    if (!generatedHTML) {
      alert('No website to deploy');
      return;
    }

    setIsDeploying(true);
    
    // Simulate deployment by offering download
    setTimeout(() => {
      downloadCode();
      setIsDeploying(false);
      alert('Website ready for deployment! Download the HTML file and upload to any web hosting service.');
    }, 2000);
  };

  const regenerateWebsite = () => {
    if (customPrompt.trim()) {
      generateWebsite(customPrompt);
    } else {
      alert('Please enter a prompt to regenerate the website');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Full Screen Loading Overlay */}
      {isGenerating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-md mx-4 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Generating Website</h3>
            <p className="text-gray-600 mb-4">{generationStatus}</p>
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-sm text-blue-800 font-medium">Prompt:</p>
              <p className="text-blue-900 font-semibold break-words">{lastGeneratedPrompt}</p>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                ← Back to Dashboard
              </button>
              <h1 className="text-2xl font-bold text-gray-900">AI Website Builder</h1>
            </div>
            <div className="flex items-center space-x-4">
              <input
                type="text"
                placeholder="Project name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={saveProject}
                disabled={isSaving || !generatedHTML}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? 'Saving...' : 'Save Project'}
              </button>
              <button
                onClick={deployWebsite}
                disabled={isDeploying || !generatedHTML}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeploying ? 'Deploying...' : 'Deploy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6">
              {/* Tabs */}
              <div className="flex space-x-1 mb-6">
                <button
                  onClick={() => setActiveTab('generate')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'generate'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Generate
                </button>
                <button
                  onClick={() => setActiveTab('edit')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'edit'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Edit
                </button>
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'preview'
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Preview
                </button>
              </div>

              {/* Generate Tab */}
              {activeTab === 'generate' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-lg font-bold text-gray-900 mb-3">
                      🚀 Describe Your Website
                    </label>
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-4">
                      <p className="text-sm text-blue-800 font-medium mb-2">Current Prompt:</p>
                      <p className="text-lg text-blue-900 font-semibold break-words">
                        {customPrompt || "Enter your website description above..."}
                      </p>
                    </div>
                    
                    {generationStatus && (
                      <div className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-300 rounded-lg p-4 mb-4 animate-pulse">
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mr-3"></div>
                          <div>
                            <p className="text-sm text-green-800 font-medium">Status:</p>
                            <p className="text-lg text-green-900 font-bold">{generationStatus}</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {lastGeneratedPrompt && (
                      <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-3 mb-4">
                        <p className="text-sm text-purple-800 font-medium">Last Generated:</p>
                        <p className="text-purple-900 font-semibold break-words">{lastGeneratedPrompt}</p>
                      </div>
                    )}
                    <textarea
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      placeholder="e.g., Create a modern landing page for a tech startup with hero section, features, and contact form"
                      className="w-full h-40 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-lg"
                    />
                  </div>
                  
                  <button
                    onClick={() => {
                      console.log('Button clicked, isGenerating:', isGenerating, 'prompt:', customPrompt);
                      generateWebsite(customPrompt);
                    }}
                    disabled={isGenerating || !customPrompt.trim()}
                    className={`w-full py-4 px-6 rounded-lg text-lg font-bold shadow-lg transition-all duration-200 transform ${
                      isGenerating 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105'
                    } ${!customPrompt.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isGenerating ? (
                      <div className="flex items-center justify-center text-white">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                        <span className="text-xl">Generating Website...</span>
                      </div>
                    ) : (
                      <span className="text-white text-xl">🚀 Generate Website</span>
                    )}
                  </button>

                  {/* Quick Templates */}
                  <div className="mt-6">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Templates</h3>
                    <div className="space-y-2">
                      {[
                        'Create a modern landing page for a SaaS product',
                        'Build a portfolio website for a designer',
                        'Make a business website with contact form',
                        'Create an e-commerce product page',
                        'Build a blog homepage with articles'
                      ].map((template, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            setCustomPrompt(template);
                            generateWebsite(template);
                          }}
                          className="w-full text-left p-3 text-sm text-gray-600 hover:bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
                        >
                          {template}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Edit Tab */}
              {activeTab === 'edit' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Edit Content</h3>
                  {editableElements.length > 0 ? (
                    <div className="space-y-3">
                      {editableElements.map((element) => (
                        <div key={element.id} className="p-3 border border-gray-200 rounded-lg">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {element.id}
                          </label>
                          <input
                            type="text"
                            value={element.content}
                            onChange={(e) => {
                              const newContent = e.target.value;
                              updateElement(element.id, newContent);
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No editable elements found. Generate a website first.</p>
                  )}
                </div>
              )}

              {/* Preview Tab */}
              {activeTab === 'preview' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Preview Controls</h3>
                  
                  <div className="space-y-3">
                    <button
                      onClick={downloadCode}
                      disabled={!generatedHTML}
                      className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Download HTML
                    </button>
                    
                    <button
                      onClick={regenerateWebsite}
                      disabled={!customPrompt.trim()}
                      className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Regenerate
                    </button>
                  </div>

                  {/* Saved Projects */}
                  {savedProjects.length > 0 && (
                    <div className="mt-6">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Saved Projects</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {savedProjects.map((project) => (
                          <button
                            key={project.id}
                            onClick={() => loadProject(project)}
                            className="w-full text-left p-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
                          >
                            {project.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Preview */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Live Preview</h3>
              </div>
              
              <div className="h-96 lg:h-[600px]">
                {generatedHTML ? (
                  <iframe
                    ref={iframeRef}
                    srcDoc={generatedHTML}
                    className="w-full h-full border-0"
                    title="Website Preview"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full bg-gray-50">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
                        </svg>
                      </div>
                      <p className="text-gray-500">Generate a website to see the preview</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}