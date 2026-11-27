import type { ReactNode } from 'react';
import { usePermission } from '../hooks/usePermission';
import type { Permission } from '../types/auth.types';

interface CanProps {
  perform: Permission;
  fallback?: ReactNode;
  children: ReactNode;
}

export function Can({ perform, fallback = null, children }: CanProps) {
  const allowed = usePermission(perform);
  return <>{allowed ? children : fallback}</>;
}
