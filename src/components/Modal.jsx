import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
  variant = 'center', // 'center' | 'drawer'
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  if (variant === 'drawer') {
    return (
      <div className="fixed inset-0 z-50 flex justify-end">
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm animate-fadeIn"
        />
        <div
          role="dialog"
          aria-modal="true"
          className={`relative z-10 flex h-full w-full ${maxWidth} flex-col border-l border-[#E7E5E4] bg-white shadow-2xl animate-slideInRight`}
        >
          <div className="flex items-start justify-between border-b border-[#E7E5E4] px-6 py-5">
            <div>
              {title && (
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-stone-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm animate-fadeIn"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative z-10 w-full ${maxWidth} overflow-hidden rounded-3xl border border-[#E7E5E4] bg-white shadow-2xl animate-popIn`}
      >
        {(title || onClose) && (
          <div className="flex items-start justify-between border-b border-[#E7E5E4] px-6 py-4">
            <div>
              {title && (
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-stone-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="max-h-[82vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
