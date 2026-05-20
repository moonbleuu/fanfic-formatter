import type { ReactNode } from 'react'

interface LayoutProps {
  title: string
  onBack?: () => void
  children: ReactNode
}

export function Layout({ title, onBack, children }: LayoutProps) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-surface-bg)' }}>
      <header className="sticky top-0 z-10" style={{ backgroundColor: 'var(--color-surface-bg)', backdropFilter: 'blur(8px)' }}>
        <div className="flex items-center gap-3 px-5 py-3">
          {onBack && (
            <button onClick={onBack} className="btn btn-ghost p-1 min-w-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
          )}
          <h1 className="text-base font-medium" style={{ color: 'var(--color-text-darkest)' }}>{title}</h1>
        </div>
      </header>
      <main className="px-5 pb-8">
        {children}
      </main>
    </div>
  )
}
