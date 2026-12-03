import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VModal from './VModal.vue';

describe('VModal', () => {
  it('does not render dialog when open is false', () => {
    const wrapper = mount(VModal, {
      props: { open: false, title: 'Create Workspace' },
      slots: { default: '<p>Modal content</p>' },
      global: { stubs: { teleport: true } }
    });

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Create Workspace');
    wrapper.unmount();
  });

  it('renders title, description, default slot, and footer slot when open is true', () => {
    const wrapper = mount(VModal, {
      props: {
        open: true,
        title: 'Create Workspace',
        description: 'Configure your new team environment.',
        size: 'lg'
      },
      slots: {
        default: '<p>Workspace form fields</p>',
        footer: '<button type="button">Confirm</button>'
      },
      global: { stubs: { teleport: true } }
    });

    const dialog = wrapper.get('[role="dialog"]');
    expect(dialog.attributes('aria-modal')).toBe('true');
    expect(dialog.get('h3').text()).toBe('Create Workspace');
    expect(dialog.text()).toContain('Configure your new team environment.');
    expect(dialog.text()).toContain('Workspace form fields');
    expect(dialog.text()).toContain('Confirm');
    wrapper.unmount();
  });

  it('emits update:open false when close button, backdrop, or Escape key is triggered', async () => {
    const wrapper = mount(VModal, {
      props: { open: true, title: 'Confirm Action' },
      global: { stubs: { teleport: true } }
    });

    await wrapper.get('button[aria-label="Close dialog"]').trigger('click');
    await wrapper.get('[role="dialog"]').trigger('click');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(wrapper.emitted('update:open')).toEqual([[false], [false], [false]]);
    wrapper.unmount();
  });
});
