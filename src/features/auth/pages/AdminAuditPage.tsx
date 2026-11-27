import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { withPermission } from '../components/withPermission';
import { ROLE_LABELS, ROLE_PERMISSIONS } from '../config/permissions';
import { PERMISSIONS, ROLES } from '../types/auth.types';

function AdminAuditContent() {
  const roles = [ROLES.ADMIN, ROLES.STAFF, ROLES.USER];
  const allPermissions = Object.values(PERMISSIONS);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
        <ShieldCheck className="h-8 w-8 text-indigo-600" />
        <div>
          <h1 className="text-xl font-bold text-slate-900">Bảng phân quyền RBAC (Admin Only)</h1>
          <p className="text-sm text-slate-600">
            Trang này được bảo vệ kép bởi cả{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">PermissionRoute</code> lẫn HOC{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">
              withPermission(..., &apos;admin:access&apos;)
            </code>
            .
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Quyền (Permission)</th>
              {roles.map((role) => (
                <th key={role} className="px-5 py-3.5 text-center">
                  {ROLE_LABELS[role]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {allPermissions.map((perm) => (
              <tr key={perm} className="hover:bg-slate-50/60">
                <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-800">{perm}</td>
                {roles.map((role) => {
                  const granted = ROLE_PERMISSIONS[role].includes(perm);
                  return (
                    <td key={role} className="px-5 py-3.5 text-center">
                      {granted ? (
                        <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-600" />
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const AdminAuditPage = withPermission(AdminAuditContent, PERMISSIONS.ADMIN_ACCESS);
