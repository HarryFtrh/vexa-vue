import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VOtpInput from './VOtpInput.vue';

describe('VOtpInput', () => {
  it('renders the requested number of digit boxes', () => {
    const wrapper = mount(VOtpInput, {
      props: { modelValue: '12', length: 6 }
    });
    const inputs = wrapper.findAll('input');
    expect(inputs).toHaveLength(6);
    expect((inputs[0].element as HTMLInputElement).value).toBe('1');
    expect((inputs[1].element as HTMLInputElement).value).toBe('2');
  });

  it('emits update:modelValue and complete when full code is entered', async () => {
    const wrapper = mount(VOtpInput, {
      props: { modelValue: '123', length: 4 }
    });
    const inputs = wrapper.findAll('input');
    await inputs[3].setValue('4');
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['1234']);
    expect(wrapper.emitted('complete')?.[0]).toEqual(['1234']);
  });

  it('shows error message when provided', () => {
    const wrapper = mount(VOtpInput, {
      props: { modelValue: '', error: 'Invalid verification code' }
    });
    expect(wrapper.text()).toContain('Invalid verification code');
  });
});
