export function BaseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream-50">
      <header className="border-b border-cream-200 bg-white/80 backdrop-blur-sm">
        <nav className="mx-auto max-w-7xl px-4 py-4">
          <span className="text-lg font-semibold text-blush-500">Photobooth</span>
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
