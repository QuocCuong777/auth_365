import type { ComponentType } from 'react';
import { withGuard } from '@/shared/hoc/withGuard';
import { usePermission } from '../hooks/usePermission';
import { ForbiddenPage } from '../pages/ForbiddenPage';
import type { Permission } from '../types/auth.types';

/**
 * HOC Pattern applied to RBAC: wraps any page/component and renders
 * ForbiddenPage if the authenticated user lacks `requiredPermission`.
 */
export function withPermission<P extends object>(
  WrappedComponent: ComponentType<P>,
  requiredPermission: Permission
): ComponentType<P> {
  return withGuard(WrappedComponent, {
    useAllowed: () => usePermission(requiredPermission),
    fallback: <ForbiddenPage requiredPermission={requiredPermission} />,
  });
}
