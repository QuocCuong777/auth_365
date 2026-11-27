import { hasPermission } from '../config/permissions';
import { useAuthStore } from '../store/authStore';
import type { Permission } from '../types/auth.types';

export function usePermission(permission: Permission): boolean {
  const role = useAuthStore((state) => state.user?.role);
  return hasPermission(role, permission);
}
