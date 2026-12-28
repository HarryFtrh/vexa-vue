import { describe, expect, it } from 'vitest';
import { createPinia } from 'pinia';
import { mount } from '@vue/test-utils';
import VErrorPage from './VErrorPage.vue';

describe('VErrorPage', () => {
  it('renders status code, calm copy, default action link, and action/footer slots', () => {
    const wrapper = mount(VErrorPage, {
      props: {
        code: '500',
        title: 'Something went wrong',
        description: 'An unexpected error happened on our side. It has been logged automatically.'
      },
      slots: {
        default: '<p>Error ID ERR-123456</p>',
        actions: '<button type="button">Try again</button>',
        footer: '<a href="mailto:support@vexa.dev">Contact support</a>'
      },
      global: {
        plugins: [createPinia()],
        stubs: {
          'router-link': {
            props: ['to'],
            template: '<a :href="to"><slot /></a>'
          }
        }
      }
    });

    expect(wrapper.text()).toContain('500');
    expect(wrapper.get('h1').text()).toBe('Something went wrong');
    expect(wrapper.text()).toContain('An unexpected error happened on our side.');
    expect(wrapper.text()).toContain('Error ID ERR-123456');
    expect(wrapper.text()).toContain('Back to dashboard');
    expect(wrapper.text()).toContain('Try again');
    expect(wrapper.text()).toContain('Contact support');
    expect(wrapper.find('img').exists()).toBe(false);
    wrapper.unmount();
  });
});
