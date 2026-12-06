import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VConfirmDialog from './VConfirmDialog.vue';

describe('VConfirmDialog', () => {
  it('does not render alertdialog when open is false', () => {
    const wrapper = mount(VConfirmDialog, {
      props: { open: false, title: 'Delete User?' },
      global: { stubs: { teleport: true } }
    });

    expect(wrapper.find('[role="alertdialog"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it('renders centered SweetAlert-style dialog and emits confirm', async () => {
    const wrapper = mount(VConfirmDialog, {
      props: {
        open: true,
        title: 'Delete User?',
        description: 'This action cannot be undone.',
        confirmText: 'Yes, Delete',
        cancelText: 'Keep',
        variant: 'danger'
      },
      global: { stubs: { teleport: true } }
    });

    const dialog = wrapper.get('[role="alertdialog"]');
    expect(dialog.attributes('aria-modal')).toBe('true');
    expect(dialog.get('h3').text()).toBe('Delete User?');
    expect(dialog.text()).toContain('This action cannot be undone.');
    expect(dialog.find('.vexa-swal-icon').exists()).toBe(true);

    const buttons = dialog.findAll('button');
    const confirmBtn = buttons.find((b) => b.text().includes('Yes, Delete'));
    expect(confirmBtn).toBeTruthy();
    await confirmBtn!.trigger('click');

    expect(wrapper.emitted('confirm')).toHaveLength(1);
    wrapper.unmount();
  });

  it('emits update:open false on cancel button and Escape key', async () => {
    const wrapper = mount(VConfirmDialog, {
      props: { open: true, title: 'Proceed?', variant: 'primary' },
      global: { stubs: { teleport: true } }
    });

    const cancelBtn = wrapper.findAll('button').find((b) => b.text().includes('Cancel'));
    await cancelBtn!.trigger('click');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(wrapper.emitted('update:open')).toEqual([[false], [false]]);
    wrapper.unmount();
  });
});
