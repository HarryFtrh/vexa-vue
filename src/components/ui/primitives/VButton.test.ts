import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VButton from './VButton.vue';

describe('VButton', () => {
  it('renders default slot content with default primary variant and button type', () => {
    const wrapper = mount(VButton, {
      slots: { default: 'Save Changes' }
    });

    const button = wrapper.get('button');
    expect(button.text()).toBe('Save Changes');
    expect(button.attributes('type')).toBe('button');
    expect(button.attributes('disabled')).toBeUndefined();
    expect(button.classes()).toContain('vexa-btn-primary');
  });

  it('applies variant, size, block, and type classes/attributes', () => {
    const secondary = mount(VButton, {
      props: { variant: 'secondary', size: 'lg', block: true, type: 'submit' },
      slots: { default: 'Submit' }
    });
    expect(secondary.get('button').attributes('type')).toBe('submit');
    expect(secondary.get('button').classes()).toContain('bg-card');
    expect(secondary.get('button').classes()).toContain('w-full');
    expect(secondary.get('button').classes()).toContain('px-5');
    expect(secondary.get('button').classes()).toContain('rounded-xl');

    const danger = mount(VButton, {
      props: { variant: 'danger', size: 'xs' },
      slots: { default: 'Delete' }
    });
    expect(danger.get('button').classes()).toContain('bg-danger-soft');
    expect(danger.get('button').classes()).toContain('text-danger');
    expect(danger.get('button').classes()).toContain('px-2.5');

    const ghost = mount(VButton, {
      props: { variant: 'ghost', size: 'md' },
      slots: { default: 'Cancel' }
    });
    expect(ghost.get('button').classes()).toContain('text-secondary');
  });

  it('disables button and renders spinner when loading is true', () => {
    const wrapper = mount(VButton, {
      props: { loading: true },
      slots: { default: 'Saving...' }
    });

    const button = wrapper.get('button');
    expect(button.attributes('disabled')).toBeDefined();
    expect(wrapper.find('svg.animate-spin').exists()).toBe(true);
  });

  it('emits click when enabled and blocks click when disabled', async () => {
    const enabled = mount(VButton, { slots: { default: 'Click me' } });
    await enabled.get('button').trigger('click');
    expect(enabled.emitted('click')).toHaveLength(1);

    const disabled = mount(VButton, {
      props: { disabled: true },
      slots: { default: 'Disabled' }
    });
    expect(disabled.get('button').attributes('disabled')).toBeDefined();
    await disabled.get('button').trigger('click');
    expect(disabled.emitted('click')).toBeUndefined();
  });

  it('resolves conflicting Tailwind classes via cn() class override', () => {
    const wrapper = mount(VButton, {
      props: { variant: 'secondary', class: 'bg-emerald-600 text-white' },
      slots: { default: 'Confirm' }
    });

    const classes = wrapper.get('button').classes();
    expect(classes).toContain('bg-emerald-600');
    expect(classes).not.toContain('bg-card');
    expect(classes).toContain('text-white');
    expect(classes).not.toContain('text-foreground');
  });

  it('supports inline feedback states (success, error, loading) with optional stateLabel', () => {
    const saved = mount(VButton, {
      props: { state: 'success', stateLabel: 'Saved' },
      slots: { default: 'Save Changes' }
    });
    expect(saved.get('button').text()).toBe('Saved');
    expect(saved.get('button').classes()).toContain('bg-success-soft');

    const failed = mount(VButton, {
      props: { state: 'error', stateLabel: 'Failed' },
      slots: { default: 'Save Changes' }
    });
    expect(failed.get('button').text()).toBe('Failed');
    expect(failed.get('button').classes()).toContain('bg-danger-soft');
  });
});
