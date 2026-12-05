import React from 'react';
import { X } from 'lucide-react';

/**
 * Clean Theme-Aware Card & Modal Primitives (Midnight Dark & Clean Light)
 */
export function SpatialPanel({
  children,
  className = '',
  interactive = false,
  onClick,
  as = 'div',
  ...rest
}) {
  const Component = as;
  return (
    <Component
      onClick={onClick}
      className={`premium-card rounded-2xl ${
        interactive ? 'premium-card-interactive cursor-pointer' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}

export function SpatialStage({ children }) {
  return <div className="w-full">{children}</div>;
}

export function SpatialModal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-2xl', children }) {
  React.useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1220]/75 backdrop-blur-xs no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`premium-card ${maxWidth} w-full p-6 rounded-2xl max-h-[90vh] overflow-y-auto`}>
        <div
          className="flex items-start justify-between gap-4 pb-3 mb-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div>
            {title && <h3 className="text-base sm:text-lg font-bold premium-text-primary">{title}</h3>}
            {subtitle && <p className="text-xs premium-text-muted mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg btn-secondary cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
