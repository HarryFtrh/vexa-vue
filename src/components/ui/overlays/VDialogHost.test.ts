import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import VDialogHost from './VDialogHost.vue';
import { dialog, useDialog } from '@/composables/useDialog';

afterEach(() => {
  const { state, cancelActive } = useDialog();
  while (state.queue.length > 0) cancelActive();
  vi.useRealTimers();
});

describe('VDialogHost', () => {
  it('renders SweetAlert-style confirm dialog and resolves true/false', async () => {
    const wrapper = mount(VDialogHost, {
      global: { stubs: { teleport: true } }
    });

    const promise = dialog.confirm({
      title: 'Revoke Token?',
      description: 'API clients using this token will lose access.',
      tone: 'danger',
      confirmText: 'Revoke'
    });
    await nextTick();

    const modal = wrapper.get('[role="alertdialog"]');
    expect(modal.get('h3').text()).toBe('Revoke Token?');
    expect(modal.find('.vexa-swal-icon').exists()).toBe(true);

    const confirmBtn = modal.findAll('button').find((b) => b.text().includes('Revoke'));
    await confirmBtn!.trigger('click');

    expect(await promise).toBe(true);
    await nextTick();
    expect(wrapper.find('[role="alertdialog"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it('enforces requireText typed confirmation guard before enabling submit', async () => {
    const wrapper = mount(VDialogHost, {
      global: { stubs: { teleport: true } }
    });

    const promise = dialog.confirm({
      title: 'Delete Workspace?',
      tone: 'danger',
      confirmText: 'Delete Forever',
      requireText: 'DELETE'
    });
    await nextTick();

    const confirmBtn = () => wrapper.findAll('button').find((b) => b.text().includes('Delete Forever'))!;
    expect(confirmBtn().attributes('disabled')).toBeDefined();

    await wrapper.get('input').setValue('DELETE');
    await nextTick();
    expect(confirmBtn().attributes('disabled')).toBeUndefined();

    await confirmBtn().trigger('click');
    expect(await promise).toBe(true);
    wrapper.unmount();
  });

  it('resolves prompt value and supports timer auto-close', async () => {
    const wrapper = mount(VDialogHost, {
      global: { stubs: { teleport: true } }
    });

    const promptPromise = dialog.prompt({
      title: 'Rename File',
      defaultValue: 'report.pdf',
      confirmText: 'Save'
    });
    await nextTick();

    await wrapper.get('input').setValue('q4-report.pdf');
    await wrapper
      .findAll('button')
      .find((b) => b.text().includes('Save'))!
      .trigger('click');
    expect(await promptPromise).toBe('q4-report.pdf');

    vi.useFakeTimers();
    const timerPromise = dialog.alert({
      title: 'Auto Saved',
      tone: 'success',
      timer: 1500
    });
    await nextTick();
    expect(wrapper.find('[role="alertdialog"]').exists()).toBe(true);

    vi.advanceTimersByTime(1500);
    await timerPromise;
    await nextTick();
    expect(wrapper.find('[role="alertdialog"]').exists()).toBe(false);
    wrapper.unmount();
  });
});
