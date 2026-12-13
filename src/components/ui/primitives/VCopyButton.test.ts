import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import VCopyButton from './VCopyButton.vue';

describe('VCopyButton', () => {
  it('renders label and emits copied with value on click', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true
    });
    Object.defineProperty(window, 'isSecureContext', {
      value: true,
      configurable: true
    });

    const wrapper = mount(VCopyButton, {
      props: { value: 'sk_live_vexa_123', label: 'Copy Key', copiedLabel: 'Copied!' }
    });

    expect(wrapper.text()).toContain('Copy Key');
    await wrapper.find('button').trigger('click');
    await Promise.resolve();
    expect(wrapper.emitted('copied')?.[0]).toEqual(['sk_live_vexa_123']);
  });
});
