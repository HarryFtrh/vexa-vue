import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import VDropdown from './VDropdown.vue';

describe('VDropdown', () => {
  it('opens menu on trigger click, invokes enabled item, and ignores disabled item', async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    const wrapper = mount(VDropdown, {
      props: {
        label: 'Actions',
        items: [
          { label: 'Edit', description: 'Modify record', onClick: onEdit },
          { label: 'Delete', danger: true, disabled: true, onClick: onDelete }
        ]
      }
    });

    expect(wrapper.find('[role="menu"]').exists()).toBe(false);
    const trigger = wrapper.get('button[aria-haspopup="menu"]');
    expect(trigger.attributes('aria-expanded')).toBe('false');

    await trigger.trigger('click');
    expect(trigger.attributes('aria-expanded')).toBe('true');
    expect(wrapper.find('[role="menu"]').exists()).toBe(true);

    const items = wrapper.findAll('[role="menuitem"]');
    expect(items).toHaveLength(2);
    expect(items[1].attributes('disabled')).toBeDefined();

    await items[1].trigger('click');
    expect(onDelete).not.toHaveBeenCalled();

    await items[0].trigger('click');
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(wrapper.find('[role="menu"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it('closes menu when Escape is pressed', async () => {
    const wrapper = mount(VDropdown, {
      props: {
        label: 'Options',
        items: [{ label: 'Export CSV' }]
      }
    });

    await wrapper.get('button[aria-haspopup="menu"]').trigger('click');
    expect(wrapper.find('[role="menu"]').exists()).toBe(true);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wrapper.vm.$nextTick();

    expect(wrapper.find('[role="menu"]').exists()).toBe(false);
    wrapper.unmount();
  });
});
