import { Navigate, Route, Routes } from 'react-router-dom';
import {
  AdminAuditPage,
  ForbiddenPage,
  GuestRoute,
  LoginPage,
  PERMISSIONS,
  PermissionRoute,
  ProtectedRoute,
} from '@/features/auth';
import { CartPage } from '@/features/cart';
import { ProductDetailPage, ProductsPage } from '@/features/products';
import { MainLayout } from './layout/MainLayout';

export function AppRouter() {
  return (
    <Routes>
      {/* Public / Guest-only routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* Authenticated routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/403" element={<ForbiddenPage />} />

          {/* Role / Permission protected route */}
          <Route element={<PermissionRoute permission={PERMISSIONS.ADMIN_ACCESS} />}>
            <Route path="/admin/rbac" element={<AdminAuditPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/products" replace />} />
    </Routes>
  );
}
