import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VPopover from './VPopover.vue';

describe('VPopover', () => {
  it('toggles accessible popover dialog on trigger click and closes on Escape', async () => {
    const wrapper = mount(VPopover, {
      props: { title: 'Quick Filters' },
      slots: {
        trigger: '<button type="button">Filter</button>',
        default: '<p>Filter controls</p>'
      }
    });

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);

    await wrapper.get('button').trigger('click');
    const dialog = wrapper.get('[role="dialog"]');
    const titleId = dialog.attributes('aria-labelledby');
    expect(titleId).toBeTruthy();
    expect(dialog.get(`#${titleId}`).text()).toBe('Quick Filters');
    expect(dialog.text()).toContain('Filter controls');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wrapper.vm.$nextTick();

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    wrapper.unmount();
  });
});
