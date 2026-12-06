import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VErrorPage from './VErrorPage.vue';

describe('VErrorPage', () => {
  it('renders status code, editorial illustration, copy, and primary action link', () => {
    const wrapper = mount(VErrorPage, {
      props: {
        code: '500',
        badge: 'Server Error',
        tone: 'danger',
        illustration: '/illustrations/error-500.webp',
        illustrationAlt: 'Server error illustration',
        title: 'Internal server error',
        description: 'Something went wrong on our end. Please try again in a moment.'
      },
      slots: {
        actions: '<button type="button">Try again</button>'
      },
      global: {
        stubs: {
          'router-link': {
            props: ['to'],
            template: '<a :href="to"><slot /></a>'
          }
        }
      }
    });

    expect(wrapper.text()).toContain('500');
    expect(wrapper.text()).toContain('Server Error');
    expect(wrapper.get('h1').text()).toBe('Internal server error');
    expect(wrapper.text()).toContain('Something went wrong on our end.');
    expect(wrapper.get('img').attributes('src')).toBe('/illustrations/error-500.webp');
    expect(wrapper.text()).toContain('Back to Dashboard');
    expect(wrapper.text()).toContain('Try again');
    wrapper.unmount();
  });
});
