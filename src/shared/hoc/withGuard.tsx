import type { ComponentType, ReactNode } from 'react';

interface WithGuardOptions {
  useAllowed: () => boolean;
  fallback: ReactNode;
}

/**
 * Generic Higher-Order Component (HOC) Pattern.
 * Wraps any component and renders `fallback` when `useAllowed()` returns false.
 */
export function withGuard<P extends object>(
  WrappedComponent: ComponentType<P>,
  options: WithGuardOptions
): ComponentType<P> {
  function GuardedComponent(props: P) {
    const allowed = options.useAllowed();
    if (!allowed) {
      return <>{options.fallback}</>;
    }
    return <WrappedComponent {...props} />;
  }

  GuardedComponent.displayName = `withGuard(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  return GuardedComponent;
}
