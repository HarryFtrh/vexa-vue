<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { validateRegister } from '@/utils/validation';
import { toast } from '@/composables/useToast';
import { VAuthShell, VButton, VInput } from '@/components/ui';

const router = useRouter();
const name = ref('');
const email = ref('');
const password = ref('');
const fieldErrors = ref<Record<string, string[]>>({});

const register = () => {
  fieldErrors.value = {};
  const check = validateRegister({ name: name.value, email: email.value, password: password.value });
  if (!check.ok) {
    fieldErrors.value = check.errors;
    return;
  }
  toast.success('Workspace created', { description: `Welcome aboard, ${check.data.name}.` });
  router.push('/dashboards/analytics');
};
</script>

<template>
  <VAuthShell
    title="Create your workspace"
    subtitle="Start managing tenants, branches, and operations in seconds."
  >
    <form class="space-y-4" novalidate @submit.prevent="register">
      <VInput v-model="name" label="Full Name" floating required :error="fieldErrors.name" />
      <VInput v-model="email" label="Work Email" type="email" floating required :error="fieldErrors.email" />
      <VInput
        v-model="password"
        label="Password (min. 8 chars)"
        type="password"
        floating
        required
        :error="fieldErrors.password"
      />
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
