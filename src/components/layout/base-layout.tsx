'use client';

import { StarBackground } from '@/components/ui/star-background';

interface BaseLayoutProps {
  children: React.ReactNode;
}

export function BaseLayout({ children }: BaseLayoutProps) {
  return (
    <div
      className="min-h-screen relative"
      style={{ backgroundColor: 'oklch(0.08 0.02 280)' }}
    >
      {/* Star background */}
      <StarBackground />

      {/* Main content */}
      <main className="relative z-10 container mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}
