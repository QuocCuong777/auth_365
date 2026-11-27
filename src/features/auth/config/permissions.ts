import { PERMISSIONS, ROLES, type Permission, type Role } from '../types/auth.types';

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [ROLES.ADMIN]: [
    PERMISSIONS.PRODUCT_VIEW,
    PERMISSIONS.PRODUCT_CREATE,
    PERMISSIONS.PRODUCT_UPDATE,
    PERMISSIONS.PRODUCT_DELETE,
    PERMISSIONS.CART_USE,
    PERMISSIONS.ADMIN_ACCESS,
  ],
  [ROLES.STAFF]: [
    PERMISSIONS.PRODUCT_VIEW,
    PERMISSIONS.PRODUCT_CREATE,
    PERMISSIONS.PRODUCT_UPDATE,
    PERMISSIONS.CART_USE,
  ],
  [ROLES.USER]: [PERMISSIONS.PRODUCT_VIEW, PERMISSIONS.CART_USE],
};

export const ROLE_LABELS: Record<Role, string> = {
  [ROLES.ADMIN]: 'Quản trị viên (Admin)',
  [ROLES.STAFF]: 'Nhân viên kho (Staff)',
  [ROLES.USER]: 'Khách hàng (User)',
};

export function hasPermission(role: Role | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}
