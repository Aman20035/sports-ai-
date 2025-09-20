'use client';

import { useState, useEffect } from 'react';
import { useAppStore, type User } from '@/store/useAppStore';

export default function TestPage() {
  const { isAuthenticated, user, loading, setLoading, setUser, setAuthenticated } = useAppStore();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    setToken(localStorage.getItem('token'));
  }, []);

  const handleLogin = () => {
    const testUser: User = {
      id: 'test-123',
      email: 'test@example.com',
      name: 'Test User',
      role: 'user'
    };
    
    localStorage.setItem('token', 'test-token-123');
    setUser(testUser);
    setAuthenticated(true);
    setToken('test-token-123');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setAuthenticated(false);
    setToken(null);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Authentication Test Page</h1>
      
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Current State</h2>
          <div className="space-y-2">
            <p><strong>Loading:</strong> {loading ? 'true' : 'false'}</p>
            <p><strong>Authenticated:</strong> {isAuthenticated ? 'true' : 'false'}</p>
            <p><strong>User:</strong> {user ? user.name : 'null'}</p>
            <p><strong>Token:</strong> {token ? 'exists' : 'null'}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Actions</h2>
          <div className="space-y-4">
            <button
              onClick={handleLogin}
              className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Simulate Login
            </button>
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Raw State</h2>
        <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
          {JSON.stringify({ isAuthenticated, user, loading, token }, null, 2)}
        </pre>
      </div>
    </div>
  );
}
