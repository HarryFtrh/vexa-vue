import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VInput from './VInput.vue';

describe('VInput', () => {
  it('renders floating label by default and supports static label with placeholder when floating is false', () => {
    const floatingWrapper = mount(VInput, {
      props: {
        id: 'float-email',
        modelValue: '',
        label: 'Email Address',
        hint: 'We never share your email.',
        required: true
      }
    });

    const floatLabel = floatingWrapper.get('label');
    expect(floatLabel.classes()).toContain('vexa-floating-label');
    expect(floatLabel.attributes('for')).toBe('float-email');
    expect(floatLabel.text()).toContain('Email Address');
    expect(floatLabel.text()).toContain('*');
    expect(floatingWrapper.get('input').attributes('placeholder')).toBe(' ');
    expect(floatingWrapper.text()).toContain('We never share your email.');

    const staticWrapper = mount(VInput, {
      props: {
        id: 'email-field',
        modelValue: '',
        label: 'Email Address',
        placeholder: 'you@example.com',
        floating: false,
        required: true
      }
    });

    const input = staticWrapper.get('input');
    expect(input.attributes('id')).toBe('email-field');
    expect(input.attributes('placeholder')).toBe('you@example.com');
    expect(input.attributes('required')).toBeDefined();
  });

  it('emits update:modelValue on input', async () => {
    const wrapper = mount(VInput, {
      props: { modelValue: '' }
    });

    const input = wrapper.get('input');
    await input.setValue('alice@vexa.io');
    expect(wrapper.emitted('update:modelValue')).toEqual([['alice@vexa.io']]);
  });

  it('shows error message and border-danger class when error prop is set', () => {
    const singleErr = mount(VInput, {
      props: {
        modelValue: 'bad',
        hint: 'Helpful hint',
        error: 'Invalid email address'
      }
    });

    const input = singleErr.get('input');
    expect(input.classes()).toContain('border-danger');
    expect(input.attributes('data-error')).toBe('true');
    expect(singleErr.text()).toContain('Invalid email address');
    expect(singleErr.text()).not.toContain('Helpful hint');

    const arrayErr = mount(VInput, {
      props: {
        modelValue: '',
        error: ['First validation error', 'Second error']
      }
    });
    expect(arrayErr.text()).toContain('First validation error');
    expect(arrayErr.get('input').classes()).toContain('border-danger');
  });

  it('applies disabled attribute when disabled is true', () => {
    const wrapper = mount(VInput, {
      props: { modelValue: 'readonly', disabled: true }
    });

    expect(wrapper.get('input').attributes('disabled')).toBeDefined();
  });

  it('toggles password visibility when type="password"', async () => {
    const wrapper = mount(VInput, {
      props: { modelValue: 'secret', type: 'password' }
    });

    const input = wrapper.get('input');
    const toggleBtn = wrapper.get('button[type="button"]');
    expect(input.attributes('type')).toBe('password');

    await toggleBtn.trigger('click');
    expect(input.attributes('type')).toBe('text');

    await toggleBtn.trigger('click');
    expect(input.attributes('type')).toBe('password');
  });

  it('validates email/url/required live on blur and clears on valid input', async () => {
    const wrapper = mount(VInput, {
      props: { modelValue: 'invalid-email', type: 'email', label: 'Email' }
    });

    const input = wrapper.get('input');
    expect(wrapper.text()).not.toContain('Please enter a valid email address.');

    await input.trigger('blur');
    expect(wrapper.text()).toContain('Please enter a valid email address.');
    expect(input.attributes('aria-invalid')).toBe('true');

    await input.setValue('valid@vexa.dev');
    expect(wrapper.text()).not.toContain('Please enter a valid email address.');
    expect(input.attributes('aria-invalid')).toBeUndefined();
  });

  it('forwards autocomplete and keydown/keyup events and respects revealable=false', async () => {
    const wrapper = mount(VInput, {
      props: {
        modelValue: 'secret',
        type: 'password',
        autocomplete: 'current-password',
        revealable: false
      }
    });

    const input = wrapper.get('input');
    expect(input.attributes('autocomplete')).toBe('current-password');
    expect(wrapper.find('button[type="button"]').exists()).toBe(false);

    await input.trigger('keydown', { key: 'A' });
    await input.trigger('keyup', { key: 'A' });
    expect(wrapper.emitted('keydown')).toHaveLength(1);
    expect(wrapper.emitted('keyup')).toHaveLength(1);
  });
});
