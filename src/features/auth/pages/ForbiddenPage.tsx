import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROLE_LABELS } from '../config/permissions';
import { useAuthStore } from '../store/authStore';
import type { Permission } from '../types/auth.types';

interface ForbiddenPageProps {
  requiredPermission?: Permission;
}

export function ForbiddenPage({ requiredPermission }: ForbiddenPageProps) {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <ShieldAlert className="h-9 w-9" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">403 — Không có quyền truy cập</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Tài khoản của bạn hiện đang có vai trò{' '}
        <span className="font-semibold text-slate-900">
          {user ? ROLE_LABELS[user.role] : 'Khách'}
        </span>{' '}
        và không đủ quyền thực hiện thao tác này
        {requiredPermission ? ` (yêu cầu quyền: ${requiredPermission})` : ''}.
      </p>
      <Link
        to="/products"
        className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
      >
        Quay về danh sách sản phẩm
      </Link>
    </div>
  );
}
