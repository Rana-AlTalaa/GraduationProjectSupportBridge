import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

const Modal = ({ open, title, description, icon, children, footer, onClose, size = 'md', closeOnBackdrop = true, busy = false }) => {
  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !busy) onClose?.();
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, busy, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[3000] flex items-center justify-center overflow-y-auto bg-slate-950/55 p-3 backdrop-blur-sm sm:p-5" dir="rtl" role="dialog" aria-modal="true" aria-labelledby="shared-modal-title" onMouseDown={(event) => { if (closeOnBackdrop && !busy && event.target === event.currentTarget) onClose?.(); }}>
      <section className={`ui-card my-auto flex max-h-[calc(100dvh-1.5rem)] w-full flex-col overflow-hidden ${sizes[size] || sizes.md}`}>
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[#d8e3ee] bg-[#f7faff] px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            {icon && <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf4fd] text-[#0b4f86]">{icon}</span>}
            <div className="min-w-0">
              <h2 id="shared-modal-title" className="text-base font-extrabold text-[#143a5c] sm:text-lg">{title}</h2>
              {description && <p className="mt-1 text-xs leading-5 text-[#60758a] sm:text-sm">{description}</p>}
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={busy} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#60758a] hover:bg-white hover:text-[#143a5c] disabled:opacity-50" aria-label="إغلاق النافذة">
            <X size={19} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5">{children}</div>
        {footer && <footer className="shrink-0 border-t border-[#d8e3ee] bg-[#f7faff] px-4 py-4 sm:px-5">{footer}</footer>}
      </section>
    </div>,
    document.body,
  );
};

export default Modal;