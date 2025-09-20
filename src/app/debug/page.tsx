'use client';

import { useAppStore } from '@/store/useAppStore';

export default function DebugPage() {
  const { isAuthenticated, user, loading } = useAppStore();
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug Page</h1>
      <div className="space-y-4">
        <div>
          <strong>Loading:</strong> {loading ? 'true' : 'false'}
        </div>
        <div>
          <strong>Authenticated:</strong> {isAuthenticated ? 'true' : 'false'}
        </div>
        <div>
          <strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'null'}
        </div>
        <div>
          <strong>Token:</strong> {token ? 'exists' : 'null'}
        </div>
        <div>
          <strong>Token Value:</strong> {token ? token.substring(0, 20) + '...' : 'null'}
        </div>
      </div>
    </div>
  );
}
