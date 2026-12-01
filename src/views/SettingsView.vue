<script setup lang="ts">
import { VPageHeader } from '@/components/ui';
import AppearanceStudio from '@/components/layout/AppearanceStudio.vue';
</script>

<template>
  <div class="space-y-6">
    <VPageHeader
      title="Settings"
      subtitle="Customize theme mode, accent palette, typography, and layout preferences."
    />
    <AppearanceStudio />
  </div>
</template>
