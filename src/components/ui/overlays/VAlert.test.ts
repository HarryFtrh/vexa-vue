import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VAlert from './VAlert.vue';

describe('VAlert', () => {
  it('renders with role="alert", title, description, and default slot', () => {
    const wrapper = mount(VAlert, {
      props: {
        title: 'System Notice',
        description: 'Scheduled maintenance begins at 02:00 UTC.'
      },
      slots: {
        default: '<span data-test="extra">More info</span>'
      }
    });

    const alert = wrapper.get('[role="alert"]');
    expect(alert.text()).toContain('System Notice');
    expect(alert.text()).toContain('Scheduled maintenance begins at 02:00 UTC.');
    expect(wrapper.find('[data-test="extra"]').text()).toBe('More info');
    expect(alert.classes()).toContain('bg-info-soft');
    expect(alert.classes()).toContain('text-info');
  });

  it('applies variant classes for info, success, warning, and danger', () => {
    const cases = [
      { variant: 'info', bg: 'bg-info-soft', text: 'text-info' },
      { variant: 'success', bg: 'bg-success-soft', text: 'text-success' },
      { variant: 'warning', bg: 'bg-warning-soft', text: 'text-warning' },
      { variant: 'danger', bg: 'bg-danger-soft', text: 'text-danger' }
    ] as const;

    for (const c of cases) {
      const wrapper = mount(VAlert, {
        props: { variant: c.variant, title: c.variant }
      });
      const classes = wrapper.get('[role="alert"]').classes();
      expect(classes).toContain(c.bg);
      expect(classes).toContain(c.text);
    }
  });

  it('hides the alert when dismissible button is clicked', async () => {
    const wrapper = mount(VAlert, {
      props: {
        variant: 'warning',
        title: 'Unsaved Changes',
        dismissible: true
      }
    });

    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    const dismissBtn = wrapper.get('button[aria-label="Dismiss alert"]');
    await dismissBtn.trigger('click');
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  it('does not render dismiss button when dismissible is false', () => {
    const wrapper = mount(VAlert, {
      props: { title: 'Persistent Notice' }
    });
    expect(wrapper.find('button[aria-label="Dismiss alert"]').exists()).toBe(false);
  });

  it('resolves conflicting Tailwind classes via cn() class override', () => {
    const wrapper = mount(VAlert, {
      props: {
        variant: 'info',
        title: 'Custom Styled',
        class: 'rounded-none bg-emerald-500 text-white'
      }
    });

    const classes = wrapper.get('[role="alert"]').classes();
    expect(classes).toContain('rounded-none');
    expect(classes).not.toContain('rounded-lg');
    expect(classes).toContain('bg-emerald-500');
    expect(classes).not.toContain('bg-info-soft');
    expect(classes).toContain('text-white');
    expect(classes).not.toContain('text-info');
  });
});
