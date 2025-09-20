'use client';

export default function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-4">
        <div className="spinner w-8 h-8"></div>
        <p className="text-muted-foreground">Loading AI Website Builder...</p>
      </div>
    </div>
  );
}
