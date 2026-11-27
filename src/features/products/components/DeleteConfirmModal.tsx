import { AlertTriangle } from 'lucide-react';
import { Modal } from '@/shared/components/ui/Modal';
import type { Product } from '../types/product.types';

interface DeleteConfirmModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isDeleting: boolean;
}

export function DeleteConfirmModal({
  product,
  onClose,
  onConfirm,
  isDeleting,
}: DeleteConfirmModalProps) {
  return (
    <Modal isOpen={Boolean(product)} onClose={onClose} size="sm">
      <Modal.Header>
        <span className="flex items-center gap-2 text-rose-600">
          <AlertTriangle className="h-5 w-5" />
          Xác nhận xóa sản phẩm
        </span>
      </Modal.Header>
      <Modal.Body>
        <p className="text-sm text-slate-600">
          Bạn có chắc chắn muốn xóa sản phẩm{' '}
          <span className="font-semibold text-slate-900">{product?.name}</span>? Hành động này sẽ
          xóa dữ liệu trên server và tự động invalidate cache TanStack Query.
        </p>
      </Modal.Body>
      <Modal.Footer>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Hủy
        </button>
        <button
          type="button"
          disabled={isDeleting}
          onClick={async () => {
            await onConfirm();
            onClose();
          }}
          className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
        >
          {isDeleting ? 'Đang xóa...' : 'Xóa sản phẩm'}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
