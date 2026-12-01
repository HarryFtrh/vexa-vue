<script setup lang="ts">
import { ShieldAlert } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';
</script>

<template>
  <VErrorPage
    code="403"
    badge="Forbidden"
    tone="danger"
    title="Insufficient Role or Tenant Scope"
    description="Your active organization scope or RBAC policy does not grant permission to access this resource. Switch tenant in the sidebar or contact your workspace administrator."
  >
    <template #icon>
      <ShieldAlert :size="26" :stroke-width="1.75" />
    </template>
    <template #actions>
      <router-link
        to="/apps/roles"
        class="vexa-table-row rounded-lg border px-4 py-2 text-xs font-semibold"
        style="border-color: var(--border-color)"
      >
        Inspect RBAC
      </router-link>
    </template>
  </VErrorPage>
</template>
