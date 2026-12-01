<script setup lang="ts">
import VModal from '@/components/ui/overlays/VModal.vue';
import VButton from '@/components/ui/primitives/VButton.vue';

withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'primary';
    loading?: boolean;
  }>(),
  {
    description: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    variant: 'danger',
    loading: false
  }
);

const emit = defineEmits<{
  (e: 'update:open', val: boolean): void;
  (e: 'confirm'): void;
}>();
</script>

<template>
  <VModal :open="open" :title="title" :description="description" @update:open="emit('update:open', $event)">
    <div class="flex justify-end gap-2 pt-2">
      <VButton variant="secondary" :disabled="loading" @click="emit('update:open', false)">
        {{ cancelText }}
      </VButton>
      <VButton :variant="variant" :loading="loading" @click="emit('confirm')">
        {{ confirmText }}
      </VButton>
    </div>
  </VModal>
</template>
