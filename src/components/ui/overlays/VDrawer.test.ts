import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VDrawer from './VDrawer.vue';

describe('VDrawer', () => {
  it('does not render when open is false', () => {
    const wrapper = mount(VDrawer, {
      props: { open: false, title: 'Inspect Member' },
      slots: { default: '<p>Drawer body</p>' },
      global: { stubs: { teleport: true } }
    });

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it('renders accessible dialog with aria-labelledby, aria-describedby, and slots when open', () => {
    const wrapper = mount(VDrawer, {
      props: {
        open: true,
        title: 'Inspect Member',
        description: 'View role and audit trail.',
        side: 'left',
        size: 'lg'
      },
      slots: {
        default: '<p>Member details</p>',
        footer: '<button type="button">Save</button>'
      },
      global: { stubs: { teleport: true } }
    });

    const dialog = wrapper.get('[role="dialog"]');
    const titleId = dialog.attributes('aria-labelledby');
    const descId = dialog.attributes('aria-describedby');
    expect(dialog.attributes('aria-modal')).toBe('true');
    expect(titleId).toBeTruthy();
    expect(descId).toBeTruthy();
    expect(dialog.get(`#${titleId}`).text()).toBe('Inspect Member');
    expect(dialog.get(`#${descId}`).text()).toBe('View role and audit trail.');
    expect(dialog.text()).toContain('Member details');
    expect(dialog.text()).toContain('Save');
    wrapper.unmount();
  });

  it('emits update:open false on close button and Escape key', async () => {
    const wrapper = mount(VDrawer, {
      props: { open: true, title: 'Settings Drawer' },
      global: { stubs: { teleport: true } }
    });

    await wrapper.get('button[aria-label="Close drawer"]').trigger('click');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(wrapper.emitted('update:open')).toEqual([[false], [false]]);
    wrapper.unmount();
  });
});
