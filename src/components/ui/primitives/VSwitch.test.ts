import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VSwitch from './VSwitch.vue';

describe('VSwitch', () => {
  it('renders role="switch", aria-checked, and optional label', () => {
    const wrapper = mount(VSwitch, {
      props: {
        modelValue: false,
        label: 'Email alerts'
      }
    });

    const toggle = wrapper.get('button[role="switch"]');
    expect(toggle.attributes('aria-checked')).toBe('false');
    expect(toggle.attributes('aria-label')).toBe('Email alerts');
    expect(wrapper.text()).toContain('Email alerts');
  });

  it('toggles on click and emits update:modelValue', async () => {
    const offSwitch = mount(VSwitch, { props: { modelValue: false } });
    await offSwitch.get('button[role="switch"]').trigger('click');
    expect(offSwitch.emitted('update:modelValue')).toEqual([[true]]);

    const onSwitch = mount(VSwitch, { props: { modelValue: true } });
    expect(onSwitch.get('button[role="switch"]').attributes('aria-checked')).toBe('true');
    await onSwitch.get('button[role="switch"]').trigger('click');
    expect(onSwitch.emitted('update:modelValue')).toEqual([[false]]);
  });

  it('blocks toggle when disabled', async () => {
    const wrapper = mount(VSwitch, {
      props: { modelValue: false, disabled: true, label: 'Locked setting' }
    });

    const toggle = wrapper.get('button[role="switch"]');
    expect(toggle.attributes('disabled')).toBeDefined();
    await toggle.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});
