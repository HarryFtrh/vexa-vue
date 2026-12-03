import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VCheckbox from './VCheckbox.vue';

describe('VCheckbox', () => {
  it('renders role="checkbox", aria-checked, label, and description', () => {
    const wrapper = mount(VCheckbox, {
      props: {
        modelValue: false,
        label: 'Accept terms',
        description: 'You agree to the privacy policy.'
      }
    });

    const checkbox = wrapper.get('button[role="checkbox"]');
    expect(checkbox.attributes('aria-checked')).toBe('false');
    expect(wrapper.text()).toContain('Accept terms');
    expect(wrapper.text()).toContain('You agree to the privacy policy.');
    expect(checkbox.find('svg').exists()).toBe(false);
  });

  it('toggles on click and emits update:modelValue', async () => {
    const unchecked = mount(VCheckbox, { props: { modelValue: false } });
    await unchecked.get('button[role="checkbox"]').trigger('click');
    expect(unchecked.emitted('update:modelValue')).toEqual([[true]]);

    const checked = mount(VCheckbox, { props: { modelValue: true } });
    const btn = checked.get('button[role="checkbox"]');
    expect(btn.attributes('aria-checked')).toBe('true');
    expect(btn.find('svg').exists()).toBe(true);
    await btn.trigger('click');
    expect(checked.emitted('update:modelValue')).toEqual([[false]]);
  });

  it('blocks toggle when disabled', async () => {
    const wrapper = mount(VCheckbox, {
      props: { modelValue: false, disabled: true, label: 'Read only' }
    });

    const checkbox = wrapper.get('button[role="checkbox"]');
    expect(checkbox.attributes('disabled')).toBeDefined();
    await checkbox.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});
