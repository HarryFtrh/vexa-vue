import { describe, expect, it } from 'vitest';
import { createAbility, permissionsFromRole } from './ability';

describe('Vexa SDK ability (CASL-style ACL)', () => {
  it('supports wildcard super-admin permissions', () => {
    const admin = createAbility(['*']);
    expect(admin.can('delete', 'users')).toBe(true);
    expect(admin.can('audit-logs:view')).toBe(true);
    expect(admin.cannot('queues:delete')).toBe(false);
  });

  it('checks both CASL (action, subject) and Spatie/RBAC (subject:action) syntax', () => {
    const editor = createAbility(['users:view', 'invoices:*']);
    expect(editor.can('view', 'users')).toBe(true);
    expect(editor.can('users:view')).toBe(true);
    expect(editor.can('delete', 'users')).toBe(false);
    expect(editor.cannot('delete', 'users')).toBe(true);
    expect(editor.can('create', 'invoices')).toBe(true);
    expect(editor.can('delete', 'invoices')).toBe(true);
    expect(editor.can('view', 'audit-logs')).toBe(false);
  });

  it('derives flat permission strings from a RoleDefinition matrix', () => {
    const perms = permissionsFromRole({
      permissions: [
        { module: 'Users & Teams', view: true, create: true, edit: false, delete: false },
        { module: 'Audit Logs', view: false, create: false, edit: false, delete: false }
      ]
    });
    expect(perms).toEqual(['users:view', 'users:create']);
    const ability = createAbility(perms);
    expect(ability.can('create', 'users')).toBe(true);
    expect(ability.can('delete', 'users')).toBe(false);
    expect(ability.can('view', 'audit-logs')).toBe(false);
  });

  it('exposes the underlying @casl/ability MongoAbility instance with inverted rules and live update()', () => {
    const ability = createAbility(['*', '!users:delete']);
    expect(ability.casl.can('manage', 'invoices')).toBe(true);
    expect(ability.can('delete', 'users')).toBe(false);
    expect(ability.cannot('users:delete')).toBe(true);

    ability.update(['users:view', 'users:delete']);
    expect(ability.can('delete', 'users')).toBe(true);
    expect(ability.can('view', 'invoices')).toBe(false);
  });
});
