import {
  INITIAL_ROLES,
  INITIAL_AUDIT_LOGS,
  INITIAL_FEATURE_FLAGS,
  INITIAL_HEALTH_PROBES,
  INITIAL_FAILED_JOBS,
  INITIAL_API_TOKENS,
  INITIAL_WEBHOOKS,
  type RoleDefinition,
  type AuditLogEntry,
  type FeatureFlagItem,
  type HealthProbeItem,
  type QueueStatsSummary,
  type FailedQueueJob,
  type ApiTokenItem,
  type WebhookEndpointItem
} from '../data';
import { VexaValidationError, type ApiSingleResponse, type PaginatedResponse } from './types';

export interface EnterpriseResourceContext {
  mode: 'live' | 'mock';
  apiPrefix: string;
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
}

const mockRoles: RoleDefinition[] = INITIAL_ROLES.map((r) => ({
  ...r,
  permissions: r.permissions.map((p) => ({ ...p }))
}));
const mockAuditLogs: AuditLogEntry[] = INITIAL_AUDIT_LOGS.map((a) => ({ ...a }));
const mockFeatures: FeatureFlagItem[] = INITIAL_FEATURE_FLAGS.map((f) => ({ ...f }));
let mockFailedJobs: FailedQueueJob[] = INITIAL_FAILED_JOBS.map((j) => ({ ...j }));
let mockApiTokens: ApiTokenItem[] = INITIAL_API_TOKENS.map((t) => ({ ...t }));
let mockWebhooks: WebhookEndpointItem[] = INITIAL_WEBHOOKS.map((w) => ({ ...w }));

export function createEnterpriseResources({ mode, apiPrefix, request }: EnterpriseResourceContext) {
  return {
    roles: {
      async list(): Promise<ApiSingleResponse<RoleDefinition[]>> {
        if (mode === 'live') return request(`${apiPrefix}/roles`);
        return { data: mockRoles.map((r) => ({ ...r, permissions: r.permissions.map((p) => ({ ...p })) })) };
      },

      async togglePermission(
        roleId: string,
        moduleName: string,
        perm: 'view' | 'create' | 'edit' | 'delete'
      ): Promise<ApiSingleResponse<RoleDefinition>> {
        if (mode === 'live') {
          return request(`${apiPrefix}/roles/${encodeURIComponent(roleId)}/permissions`, {
            method: 'PATCH',
            body: JSON.stringify({ module: moduleName, permission: perm })
          });
        }
        const role = mockRoles.find((r) => r.id === roleId);
        if (!role) throw new VexaValidationError('Role not found', {}, 404);
        const target = role.permissions.find((p) => p.module === moduleName);
        if (target) target[perm] = !target[perm];
        return { data: { ...role, permissions: role.permissions.map((p) => ({ ...p })) } };
      }
    },

    auditLogs: {
      async list(
        params: { search?: string; action?: string } = {}
      ): Promise<PaginatedResponse<AuditLogEntry>> {
        if (mode === 'live') {
          const qs = new URLSearchParams();
          if (params.search) qs.set('search', params.search);
          if (params.action && params.action !== 'All') {
            qs.set('action', params.action);
            qs.set('filter[action]', params.action);
          }
          return request(`${apiPrefix}/audit-logs?${qs.toString()}`);
        }
        const q = (params.search ?? '').trim().toLowerCase();
        const filtered = mockAuditLogs.filter((log) => {
          const matchQ =
            !q ||
            log.actor.toLowerCase().includes(q) ||
            log.model.toLowerCase().includes(q) ||
            log.recordId.toLowerCase().includes(q);
          const matchA = !params.action || params.action === 'All' || log.action === params.action;
          return matchQ && matchA;
        });
        return {
          data: filtered,
          meta: { current_page: 1, per_page: 50, total: filtered.length, last_page: 1 }
        };
      }
    },

    features: {
      async list(): Promise<ApiSingleResponse<FeatureFlagItem[]>> {
        if (mode === 'live') return request(`${apiPrefix}/features`);
        return { data: mockFeatures.map((f) => ({ ...f })) };
      },

      async update(
        key: string,
        patch: { enabled?: boolean; rolloutPct?: number }
      ): Promise<ApiSingleResponse<FeatureFlagItem>> {
        if (mode === 'live') {
          return request(`${apiPrefix}/features/${encodeURIComponent(key)}`, {
            method: 'PATCH',
            body: JSON.stringify(patch)
          });
        }
        const found = mockFeatures.find((f) => f.key === key);
        if (!found) throw new VexaValidationError('Feature flag not found', {}, 404);
        if (typeof patch.enabled === 'boolean') found.enabled = patch.enabled;
        if (typeof patch.rolloutPct === 'number') {
          found.rolloutPct = Math.max(0, Math.min(100, Math.round(patch.rolloutPct)));
        }
        found.updatedAt = 'Just now';
        return { data: { ...found } };
      }
    },

    system: {
      async health(): Promise<
        ApiSingleResponse<{ status: 'pass' | 'warn' | 'fail'; probes: HealthProbeItem[] }>
      > {
        if (mode === 'live') return request(`${apiPrefix}/system/health`);
        const hasFail = mockFailedJobs.length > 5;
        return {
          data: {
            status: hasFail ? 'warn' : 'pass',
            probes: INITIAL_HEALTH_PROBES.map((p) => ({ ...p }))
          }
        };
      },

      async queueStats(): Promise<ApiSingleResponse<QueueStatsSummary>> {
        if (mode === 'live') return request(`${apiPrefix}/system/queues/stats`);
        return {
          data: {
            pending: 14,
            inFlight: 3,
            completedToday: 1284,
            failed: mockFailedJobs.length,
            workersActive: 4,
            drainTimeoutSecs: 30
          }
        };
      },

      async failedJobs(): Promise<ApiSingleResponse<FailedQueueJob[]>> {
        if (mode === 'live') return request(`${apiPrefix}/system/queues/failed`);
        return { data: mockFailedJobs.map((j) => ({ ...j })) };
      },

      async retryFailedJob(idOrAll: string): Promise<void> {
        if (mode === 'live') {
          await request(`${apiPrefix}/system/queues/retry/${encodeURIComponent(idOrAll)}`, {
            method: 'POST'
          });
          return;
        }
        if (idOrAll === 'all') {
          mockFailedJobs = [];
        } else {
          mockFailedJobs = mockFailedJobs.filter((j) => j.id !== idOrAll);
        }
      },

      async flushFailedJobs(): Promise<void> {
        if (mode === 'live') {
          await request(`${apiPrefix}/system/queues/failed`, { method: 'DELETE' });
          return;
        }
        mockFailedJobs = [];
      }
    },

    tokens: {
      async list(): Promise<ApiSingleResponse<ApiTokenItem[]>> {
        if (mode === 'live') return request(`${apiPrefix}/tokens`);
        return { data: mockApiTokens.map((t) => ({ ...t })) };
      },

      async create(
        name: string,
        scopes: string[]
      ): Promise<ApiSingleResponse<{ item: ApiTokenItem; plainTextToken: string }>> {
        if (mode === 'live') {
          return request(`${apiPrefix}/tokens`, {
            method: 'POST',
            body: JSON.stringify({ name, scopes })
          });
        }
        if (!name.trim()) {
          throw new VexaValidationError(
            'Nama token wajib diisi.',
            { name: ['Nama token wajib diisi.'] },
            422
          );
        }
        const suffix = Math.random().toString(36).slice(2, 10);
        const plainTextToken = `vxa_live_${suffix}${Math.random().toString(36).slice(2, 12)}`;
        const item: ApiTokenItem = {
          id: `tok-${Date.now()}`,
          name: name.trim(),
          prefix: `${plainTextToken.slice(0, 12)}...${plainTextToken.slice(-4)}`,
          scopes,
          lastUsedAt: 'Never',
          createdAt: new Date().toISOString().slice(0, 10)
        };
        mockApiTokens = [item, ...mockApiTokens];
        return { data: { item, plainTextToken } };
      },

      async revoke(id: string): Promise<void> {
        if (mode === 'live') {
          await request(`${apiPrefix}/tokens/${encodeURIComponent(id)}`, { method: 'DELETE' });
          return;
        }
        mockApiTokens = mockApiTokens.filter((t) => t.id !== id);
      },

      async listWebhooks(): Promise<ApiSingleResponse<WebhookEndpointItem[]>> {
        if (mode === 'live') return request(`${apiPrefix}/webhooks`);
        return { data: mockWebhooks.map((w) => ({ ...w })) };
      },

      async createWebhook(url: string, events: string[]): Promise<ApiSingleResponse<WebhookEndpointItem>> {
        if (mode === 'live') {
          return request(`${apiPrefix}/webhooks`, {
            method: 'POST',
            body: JSON.stringify({ url, events })
          });
        }
        if (!url.startsWith('https://') && !url.startsWith('http://')) {
          throw new VexaValidationError(
            'URL webhook tidak valid.',
            { url: ['Gunakan URL https:// atau http://'] },
            422
          );
        }
        const created: WebhookEndpointItem = {
          id: `wh-${Date.now()}`,
          url: url.trim(),
          events,
          secretPreview: `whsec_${Math.random().toString(36).slice(2, 6)}...${Math.random().toString(36).slice(2, 6)}`,
          active: true
        };
        mockWebhooks = [created, ...mockWebhooks];
        return { data: created };
      },

      async removeWebhook(id: string): Promise<void> {
        if (mode === 'live') {
          await request(`${apiPrefix}/webhooks/${encodeURIComponent(id)}`, { method: 'DELETE' });
          return;
        }
        mockWebhooks = mockWebhooks.filter((w) => w.id !== id);
      }
    },

    storage: {
      async presignAndUpload(
        file: File,
        onProgress?: (pct: number) => void
      ): Promise<{ url: string; path: string }> {
        if (mode === 'live') {
          const presign = await request<
            ApiSingleResponse<{ upload_url: string; public_url: string; path: string }>
          >(`${apiPrefix}/storage/presign-upload`, {
            method: 'POST',
            body: JSON.stringify({
              filename: file.name,
              content_type: file.type || 'application/octet-stream',
              size: file.size
            })
          });
          onProgress?.(35);
          const putRes = await fetch(presign.data.upload_url, {
            method: 'PUT',
            headers: { 'Content-Type': file.type || 'application/octet-stream' },
            body: file
          });
          if (!putRes.ok) throw new Error(`Upload PUT failed (${putRes.status})`);
          onProgress?.(100);
          return { url: presign.data.public_url, path: presign.data.path };
        }
        for (const pct of [25, 60, 100]) {
          await new Promise((r) => setTimeout(r, 120));
          onProgress?.(pct);
        }
        return { url: URL.createObjectURL(file), path: `uploads/${file.name}` };
      }
    }
  };
}
