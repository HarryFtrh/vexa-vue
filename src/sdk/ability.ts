import { AbilityBuilder, createMongoAbility, type MongoAbility, type RawRuleOf } from '@casl/ability';

export type AppAbility = MongoAbility<[string, string]>;
export type AppRawRule = RawRuleOf<AppAbility>;

export interface AbilityInstance {
  readonly casl: AppAbility;
  readonly permissions: readonly string[];
  /**
   * Check whether the current user has permission.
   * Supports both CASL style `can('delete', 'users')` and Spatie/RBAC style `can('users:delete')`.
   */
  can(actionOrPerm: string, subject?: string): boolean;
  cannot(actionOrPerm: string, subject?: string): boolean;
  /** Replace active rules in-place on the underlying CASL MongoAbility instance. */
  update(permissions: string[]): void;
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

/** Convert flat RBAC permission strings (`subject:action`, `*`, `!subject:action`) into CASL rules. */
export function buildCaslRules(permissions: string[] = ['*']): AppRawRule[] {
  const { can, cannot, rules } = new AbilityBuilder<AppAbility>(createMongoAbility);
  const normalized = permissions.map((p) => p.trim().toLowerCase()).filter(Boolean);

  for (const raw of normalized) {
    const inverted = raw.startsWith('!');
    const entry = inverted ? raw.slice(1) : raw;
    const define = inverted ? cannot : can;

    if (entry === '*' || entry === '*:*' || entry === 'manage:all' || entry === 'all:manage') {
      define('manage', 'all');
      continue;
    }

    const parts = entry.split(':');
    if (parts.length !== 2) {
      define('access', entry);
      continue;
    }

    const [subj, act] = parts;
    const caslSubject = subj === '*' || subj === 'all' ? 'all' : subj;
    const caslAction = act === '*' || act === 'manage' ? 'manage' : act;
    define(caslAction, caslSubject);
  }

  return rules;
}

export function createCaslAbility(permissions: string[] = ['*']): AppAbility {
  return createMongoAbility<[string, string]>(buildCaslRules(permissions));
}

export function createAbility(permissions: string[] = ['*'], existingCasl?: AppAbility): AbilityInstance {
  let normalized = permissions.map((p) => p.trim().toLowerCase()).filter(Boolean);
  const casl = existingCasl ?? createCaslAbility(normalized);
  if (existingCasl) {
    casl.update(buildCaslRules(normalized));
  }

  const parseQuery = (actionOrPerm: string, subject?: string): [string, string] | null => {
    if (!actionOrPerm) return null;
    if (subject !== undefined) {
      return [actionOrPerm.trim().toLowerCase(), subject.trim().toLowerCase()];
    }
    const trimmed = actionOrPerm.trim().toLowerCase();
    const parts = trimmed.split(':');
    if (parts.length !== 2) return ['access', trimmed];
    return [parts[1], parts[0]];
  };

  const can = (actionOrPerm: string, subject?: string): boolean => {
    const parsed = parseQuery(actionOrPerm, subject);
    if (!parsed) return true;
    return casl.can(parsed[0], parsed[1]);
  };

  return {
    casl,
    get permissions() {
      return normalized;
    },
    can,
    cannot: (actionOrPerm: string, subject?: string) => !can(actionOrPerm, subject),
    update: (nextPermissions: string[]) => {
      normalized = nextPermissions.map((p) => p.trim().toLowerCase()).filter(Boolean);
      casl.update(buildCaslRules(normalized));
    }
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
