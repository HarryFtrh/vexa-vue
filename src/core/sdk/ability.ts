export interface AbilityInstance {
  readonly permissions: readonly string[];
  /**
   * Check whether the current user has permission.
   * Supports both CASL style `can('delete', 'users')` and Spatie/Syathir style `can('users:delete')`.
   */
  can(actionOrPerm: string, subject?: string): boolean;
  cannot(actionOrPerm: string, subject?: string): boolean;
}

const MODULE_SUBJECT_MAP: Record<string, string> = {
  'Users & Teams': 'users',
  'Invoices & Billing': 'invoices',
  'Feature Flags': 'features',
  'Audit Logs': 'audit-logs',
  'API Keys & Webhooks': 'api-keys',
  'Queues & System': 'queues'
};

/** Route path -> required permission for frontend 403 guards (Vue Router & SvelteKit). */
export const ROUTE_PERMISSIONS: Record<string, string> = {
  '/apps/users': 'users:view',
  '/apps/invoice': 'invoices:view',
  '/system/api-keys': 'api-keys:view',
  '/system/audit-logs': 'audit-logs:view',
  '/system/features': 'features:view',
  '/system/queues': 'queues:view'
};

export function createAbility(permissions: string[] = ['*']): AbilityInstance {
  const normalized = permissions.map((p) => p.trim().toLowerCase()).filter(Boolean);
  const set = new Set(normalized);
  const isSuperAdmin = set.has('*') || set.has('*:*') || set.has('manage:all') || set.has('all:manage');

  const can = (actionOrPerm: string, subject?: string): boolean => {
    if (isSuperAdmin) return true;
    if (!actionOrPerm) return true;

    let subj: string;
    let act: string;
    if (subject !== undefined) {
      act = actionOrPerm.trim().toLowerCase();
      subj = subject.trim().toLowerCase();
    } else {
      const parts = actionOrPerm.trim().toLowerCase().split(':');
      if (parts.length !== 2) return set.has(actionOrPerm.trim().toLowerCase());
      [subj, act] = parts;
    }

    return (
      set.has(`${subj}:${act}`) || set.has(`${subj}:*`) || set.has(`${subj}:manage`) || set.has(`*:${act}`)
    );
  };

  return {
    permissions: normalized,
    can,
    cannot: (actionOrPerm: string, subject?: string) => !can(actionOrPerm, subject)
  };
}

/** Convert a RoleDefinition matrix (from `/api/roles`) into flat `subject:action` permission strings. */
export function permissionsFromRole(role: {
  permissions: Array<{ module: string; view: boolean; create: boolean; edit: boolean; delete: boolean }>;
}): string[] {
  const list: string[] = [];
  for (const row of role.permissions) {
    const subject =
      MODULE_SUBJECT_MAP[row.module] ??
      row.module
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    if (row.view) list.push(`${subject}:view`);
    if (row.create) list.push(`${subject}:create`);
    if (row.edit) list.push(`${subject}:edit`);
    if (row.delete) list.push(`${subject}:delete`);
  }
  return list;
}
