<script setup lang="ts">
import { ShieldAlert } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';
</script>

<template>
  <VErrorPage
    code="403"
    badge="Access Restricted"
    tone="danger"
    illustration="/illustrations/error-403.jpg"
    illustration-alt="Architectural vault portal sealed by access barrier"
    title="Insufficient Role or Tenant Scope"
    description="Your active organization scope or RBAC policy does not grant permission to access this resource. Switch tenant in the sidebar or contact your workspace administrator."
  >
    <template #icon>
      <ShieldAlert :size="13" :stroke-width="2" />
    </template>
    <div
      class="mt-5 flex items-center justify-between rounded-lg border px-3.5 py-2.5 font-mono text-[11px]"
      style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-muted)"
    >
      <span>Policy: rbac.tenant.enforce</span>
      <span style="color: var(--danger)">DENIED</span>
    </div>
    <template #actions>
      <router-link
        to="/apps/roles"
        class="vexa-table-row rounded-lg border px-4 py-2.5 text-xs font-semibold"
        style="border-color: var(--border-color)"
      >
        Inspect RBAC
      </router-link>
    </template>
  </VErrorPage>
</template>
