<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { VAuthShell, VButton, VInput } from '@/components/ui';

const router = useRouter();
const name = ref('');
const email = ref('');
const password = ref('');

const register = () => router.push('/dashboards/analytics');
</script>

<template>
  <VAuthShell
    title="Create your workspace"
    subtitle="Start managing tenants, branches, and operations in seconds."
  >
    <form class="space-y-4" @submit.prevent="register">
      <VInput v-model="name" label="Full Name" placeholder="Harry Prasetyo" required />
      <VInput v-model="email" label="Work Email" type="email" placeholder="harry@vexa.dev" required />
      <VInput v-model="password" label="Password" type="password" placeholder="••••••••" required />
      <VButton type="submit" variant="primary" size="lg" block>Create account</VButton>
    </form>

    <template #footer>
      Already have an account?
      <router-link to="/auth/login" class="font-semibold" style="color: var(--primary)">
        Sign in instead
      </router-link>
    </template>
  </VAuthShell>
</template>
