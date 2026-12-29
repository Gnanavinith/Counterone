import React from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card space-y-3">
          <div className="skeleton skeleton-text w-1/2" />
          <div className="skeleton skeleton-title w-3/4" />
          <div className="skeleton skeleton-text w-1/3" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 6, cols = 5 }) {
  return (
    <div className="card space-y-3">
      <div className="skeleton skeleton-title" />
      <div className="space-y-2 pt-2">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cols }).map((__, cIdx) => (
              <div key={cIdx} className="skeleton skeleton-row" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonShell() {
  return (
    <div className="min-h-screen p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="skeleton skeleton-title w-48" />
        <div className="skeleton skeleton-button" />
      </div>
      <SkeletonCards count={4} />
      <SkeletonTable rows={5} cols={4} />
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = 'No records yet', description = '', action }) {
  return (
    <div className="card flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)]">
        <Icon size={18} strokeWidth={1.75} />
      </div>
      <h3 className="h3">{title}</h3>
      {description && <p className="caption mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = 'Unable to load data', message, onRetry }) {
  return (
    <div className="card flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--danger)]/30 text-[var(--danger)]">
        <AlertCircle size={18} strokeWidth={1.75} />
      </div>
      <h3 className="h3">{title}</h3>
      {message && <p className="caption mt-1 max-w-md">{message}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn mt-4">
          <RefreshCw size={18} strokeWidth={1.75} />
          Retry
        </button>
      )}
    </div>
  );
}
