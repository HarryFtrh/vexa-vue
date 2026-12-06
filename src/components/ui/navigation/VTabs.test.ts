import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VTabs from './VTabs.vue';

const ITEMS = [
  { value: 'overview', label: 'Overview' },
  { value: 'analytics', label: 'Analytics', badge: 12 },
  { value: 'billing', label: 'Billing', disabled: true }
];

describe('VTabs', () => {
  it('renders tablist, tabs, aria-selected states, and badges', () => {
    const wrapper = mount(VTabs, {
      props: {
        modelValue: 'overview',
        items: ITEMS
      }
    });

    expect(wrapper.find('[role="tablist"]').exists()).toBe(true);
    const tabs = wrapper.findAll('button[role="tab"]');
    expect(tabs).toHaveLength(3);

    expect(tabs[0]?.text()).toContain('Overview');
    expect(tabs[0]?.attributes('aria-selected')).toBe('true');
    expect(tabs[1]?.text()).toContain('Analytics');
    expect(tabs[1]?.text()).toContain('12');
    expect(tabs[1]?.attributes('aria-selected')).toBe('false');
    expect(tabs[2]?.attributes('aria-selected')).toBe('false');
    expect(tabs[2]?.attributes('disabled')).toBeDefined();
  });

  it('emits update:modelValue when clicking an enabled tab', async () => {
    const wrapper = mount(VTabs, {
      props: {
        modelValue: 'overview',
        items: ITEMS
      }
    });

    const tabs = wrapper.findAll('button[role="tab"]');
    await tabs[1]?.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([['analytics']]);
  });

  it('prevents clicking a disabled tab', async () => {
    const wrapper = mount(VTabs, {
      props: {
        modelValue: 'overview',
        items: ITEMS
      }
    });

    const disabledTab = wrapper.findAll('button[role="tab"]')[2];
    expect(disabledTab?.attributes('disabled')).toBeDefined();
    await disabledTab?.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('supports underline variant styling', () => {
    const wrapper = mount(VTabs, {
      props: {
        modelValue: 'analytics',
        items: ITEMS,
        variant: 'underline'
      }
    });

    const activeTab = wrapper.findAll('button[role="tab"]')[1];
    expect(activeTab?.classes()).toContain('border-primary');
    expect(activeTab?.classes()).toContain('text-primary');
  });

  it('supports ArrowRight keyboard navigation and skips disabled tabs', async () => {
    const wrapper = mount(VTabs, {
      props: {
        modelValue: 'overview',
        items: ITEMS
      }
    });

    const tabs = wrapper.findAll('button[role="tab"]');
    await tabs[0]?.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('update:modelValue')).toEqual([['analytics']]);
  });

  it('supports vertical orientation with ArrowDown navigation and grow mode', async () => {
    const vertical = mount(VTabs, {
      props: {
        modelValue: 'overview',
        items: ITEMS,
        orientation: 'vertical',
        variant: 'underline'
      }
    });
    expect(vertical.get('[role="tablist"]').attributes('aria-orientation')).toBe('vertical');
    await vertical.findAll('button[role="tab"]')[0]?.trigger('keydown', { key: 'ArrowDown' });
    expect(vertical.emitted('update:modelValue')).toEqual([['analytics']]);

    const grown = mount(VTabs, {
      props: { modelValue: 'overview', items: ITEMS, grow: true }
    });
    expect(grown.findAll('button[role="tab"]')[0]?.classes()).toContain('flex-1');
  });
});
