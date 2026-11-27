import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { hasPermission } from '../config/permissions';
import { useAuthStore } from '../store/authStore';
import type { Permission } from '../types/auth.types';

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        <p className="text-sm font-medium text-slate-600">Đang kiểm tra phiên đăng nhập...</p>
      </div>
    </div>
  );
}

export function ProtectedRoute() {
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrating = useAuthStore((s) => s.isHydrating);

  if (isHydrating) {
    return <FullScreenLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrating = useAuthStore((s) => s.isHydrating);

  if (isHydrating) {
    return <FullScreenLoader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/products" replace />;
  }

  return <Outlet />;
}

export function PermissionRoute({ permission }: { permission: Permission }) {
  const user = useAuthStore((s) => s.user);
  const allowed = hasPermission(user?.role, permission);

  if (!allowed) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
