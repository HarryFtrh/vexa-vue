import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VStatusBar from './VStatusBar.vue';

describe('VStatusBar', () => {
  it('renders status role, default label, and timestamp', () => {
    const wrapper = mount(VStatusBar, {
      props: { status: 'saved', timestamp: '14:20' }
    });

    const bar = wrapper.get('[role="status"]');
    expect(bar.attributes('aria-live')).toBe('polite');
    expect(bar.text()).toContain('All changes saved');
    expect(bar.text()).toContain('14:20');
    wrapper.unmount();
  });

  it('renders custom label and actions slot for error recovery', () => {
    const wrapper = mount(VStatusBar, {
      props: { status: 'error', label: 'Network timeout' },
      slots: { actions: '<button type="button">Retry</button>' }
    });

    expect(wrapper.text()).toContain('Network timeout');
    expect(wrapper.get('button').text()).toBe('Retry');
    wrapper.unmount();
  });
});
