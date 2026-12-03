import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VBadge from './VBadge.vue';

describe('VBadge', () => {
  it('renders slot content with default soft primary styling', () => {
    const wrapper = mount(VBadge, {
      slots: { default: 'Active' }
    });

    expect(wrapper.text()).toBe('Active');
    const classes = wrapper.get('span').classes();
    expect(classes).toContain('bg-primary-soft');
    expect(classes).toContain('text-primary');
  });

  it('renders soft, solid, and neutral variants', () => {
    const softSuccess = mount(VBadge, {
      props: { variant: 'success' },
      slots: { default: 'Paid' }
    });
    expect(softSuccess.get('span').classes()).toContain('bg-success-soft');
    expect(softSuccess.get('span').classes()).toContain('text-success');

    const solidDanger = mount(VBadge, {
      props: { variant: 'danger', solid: true },
      slots: { default: 'Failed' }
    });
    expect(solidDanger.get('span').classes()).toContain('bg-danger');
    expect(solidDanger.get('span').classes()).toContain('text-primary-foreground');
    expect(solidDanger.get('span').classes()).not.toContain('bg-danger-soft');

    const neutral = mount(VBadge, {
      props: { variant: 'neutral', solid: true },
      slots: { default: 'Draft' }
    });
    expect(neutral.get('span').classes()).toContain('bg-subtle');
    expect(neutral.get('span').classes()).toContain('text-secondary');
  });

  it('renders dot indicator only when dot prop is true', () => {
    const withoutDot = mount(VBadge, { slots: { default: 'No dot' } });
    expect(withoutDot.find('span > span').exists()).toBe(false);

    const withDot = mount(VBadge, {
      props: { dot: true, variant: 'info' },
      slots: { default: 'Online' }
    });
    const dot = withDot.find('span > span');
    expect(dot.exists()).toBe(true);
    expect(dot.classes()).toContain('rounded-full');
    expect(dot.classes()).toContain('bg-current');
  });

  it('resolves conflicting Tailwind classes via cn() class override', () => {
    const wrapper = mount(VBadge, {
      props: { variant: 'primary', class: 'rounded-md bg-emerald-600 px-3 text-white' },
      slots: { default: 'Custom' }
    });

    const classes = wrapper.get('span').classes();
    expect(classes).toContain('rounded-md');
    expect(classes).not.toContain('rounded-full');
    expect(classes).toContain('bg-emerald-600');
    expect(classes).not.toContain('bg-primary-soft');
    expect(classes).toContain('px-3');
    expect(classes).not.toContain('px-2');
    expect(classes).toContain('text-white');
    expect(classes).not.toContain('text-primary');
  });
});
