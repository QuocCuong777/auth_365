import { LogOut, Package, Shield, ShoppingCart } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Can, PERMISSIONS, ROLE_LABELS, useAuthStore } from '@/features/auth';
import { selectCartCount, useCartStore } from '@/features/cart';

export function MainLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const cartCount = useCartStore(selectCartCount);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <NavLink to="/products" className="text-base font-bold tracking-tight text-slate-900">
              Auth<span className="text-indigo-600">Studio</span>
            </NavLink>

            <nav className="flex items-center gap-1">
              <NavLink to="/products" className={navLinkClass}>
                <Package className="h-4 w-4" />
                Sản phẩm
              </NavLink>

              <NavLink to="/cart" className={navLinkClass}>
                <ShoppingCart className="h-4 w-4" />
                Giỏ hàng
                {cartCount > 0 && (
                  <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </NavLink>

              <Can perform={PERMISSIONS.ADMIN_ACCESS}>
                <NavLink to="/admin/rbac" className={navLinkClass}>
                  <Shield className="h-4 w-4" />
                  Phân quyền RBAC
                </NavLink>
              </Can>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-slate-500">{ROLE_LABELS[user.role]}</p>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
