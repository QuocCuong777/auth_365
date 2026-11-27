import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalContextValue {
  onClose: () => void;
}

const ModalContext = createContext<ModalContextValue | null>(null);

function useModalContext() {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error('Modal compound subcomponents must be used within <Modal>.');
  }
  return ctx;
}

interface ModalRootProps {
  isOpen: boolean;
  onClose: () => void;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const sizeClasses: Record<NonNullable<ModalRootProps['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export function ModalRoot({ isOpen, onClose, size = 'md', children }: ModalRootProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <ModalContext.Provider value={{ onClose }}>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        onClick={onClose}
      >
        <div
          className={`w-full ${sizeClasses[size]} overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl`}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </div>
    </ModalContext.Provider>
  );
}

interface ModalHeaderProps {
  children: ReactNode;
  showCloseButton?: boolean;
}

export function ModalHeader({ children, showCloseButton = true }: ModalHeaderProps) {
  const { onClose } = useModalContext();
  return (
    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
      <div className="text-lg font-semibold text-slate-900">{children}</div>
      {showCloseButton && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

export function ModalBody({ children }: { children: ReactNode }) {
  return <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>;
}

export function ModalFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
      {children}
    </div>
  );
}
