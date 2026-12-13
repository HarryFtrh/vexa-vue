import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VCurrencyInput from './VCurrencyInput.vue';

describe('VCurrencyInput', () => {
  it('formats initial IDR value with Rp prefix and dot thousands separator', () => {
    const wrapper = mount(VCurrencyInput, {
      props: { modelValue: '1500000', currency: 'IDR', decimals: 0, label: 'Amount' }
    });
    expect(wrapper.text()).toContain('Amount');
    expect(wrapper.text()).toContain('Rp');
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('1.500.000');
  });

  it('emits canonical numeric string on input', async () => {
    const wrapper = mount(VCurrencyInput, {
      props: { modelValue: '', currency: 'USD', decimals: 2 }
    });
    await wrapper.find('input').setValue('1,234.56');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['1234.56']);
  });

  it('renders error message and disabled state', () => {
    const wrapper = mount(VCurrencyInput, {
      props: { modelValue: '10', error: 'Amount is required', disabled: true }
    });
    expect(wrapper.text()).toContain('Amount is required');
    expect(wrapper.find('input').attributes('disabled')).toBeDefined();
  });
});
