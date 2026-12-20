import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VSelect from './VSelect.vue';

const OPTIONS = [
  { value: 'us', label: 'United States' },
  { value: 'uk', label: 'United Kingdom' },
  { value: 'jp', label: 'Japan' }
];

describe('VSelect', () => {
  it('renders floating label by default and supports static label with placeholder when floating is false', async () => {
    const wrapper = mount(VSelect, {
      props: {
        id: 'country-select',
        modelValue: '',
        label: 'Country',
        placeholder: 'Choose a country...',
        options: OPTIONS
      }
    });

    const floatLabel = wrapper.get('label');
    expect(floatLabel.classes()).toContain('vexa-floating-label');
    expect(floatLabel.text()).toBe('Country');
    expect(floatLabel.attributes('data-floated')).toBe('false');
    const trigger = wrapper.get('button[role="combobox"]');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(trigger.text().trim()).toBe('');
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false);

    await trigger.trigger('click');
    expect(wrapper.get('label').attributes('data-floated')).toBe('true');
    expect(wrapper.get('label').attributes('data-focused')).toBe('true');
    wrapper.unmount();

    const staticWrapper = mount(VSelect, {
      props: {
        id: 'country-select-static',
        modelValue: '',
        label: 'Country',
        placeholder: 'Choose a country...',
        floating: false,
        options: OPTIONS
      }
    });

    expect(staticWrapper.get('label').classes()).not.toContain('vexa-floating-label');
    expect(staticWrapper.get('label').text()).toBe('Country');
    expect(staticWrapper.get('button[role="combobox"]').text()).toContain('Choose a country...');
    staticWrapper.unmount();
  });

  it('opens options menu on trigger click, selects an option, and emits update:modelValue', async () => {
    const wrapper = mount(VSelect, {
      props: {
        modelValue: '',
        options: OPTIONS
      }
    });

    const trigger = wrapper.get('button[role="combobox"]');
    await trigger.trigger('click');

    expect(trigger.attributes('aria-expanded')).toBe('true');
    const listbox = wrapper.get('[role="listbox"]');
    const optionButtons = listbox.findAll('button[role="option"]');
    expect(optionButtons.map((b) => b.text())).toEqual(['United States', 'United Kingdom', 'Japan']);

    await optionButtons[2]?.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([['jp']]);
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it('filters options when searchable is true and shows empty state for no matches', async () => {
    const wrapper = mount(VSelect, {
      props: {
        modelValue: 'us',
        options: OPTIONS,
        searchable: true
      }
    });

    const trigger = wrapper.get('button[role="combobox"]');
    expect(trigger.text()).toContain('United States');
    await trigger.trigger('click');

    const searchInput = wrapper.get('[role="listbox"] input[type="text"]');
    await searchInput.setValue('king');
    expect(wrapper.findAll('button[role="option"]').map((b) => b.text())).toEqual(['United Kingdom']);

    await searchInput.setValue('zzzz');
    expect(wrapper.findAll('button[role="option"]')).toHaveLength(0);
    expect(wrapper.text()).toContain('No matching option');
    wrapper.unmount();
  });

  it('blocks opening when disabled and renders error message when error is set', async () => {
    const wrapper = mount(VSelect, {
      props: {
        modelValue: '',
        options: OPTIONS,
        disabled: true,
        error: 'Country is required'
      }
    });

    const trigger = wrapper.get('button[role="combobox"]');
    expect(trigger.attributes('disabled')).toBeDefined();
    expect(trigger.classes()).toContain('border-danger');
    expect(wrapper.text()).toContain('Country is required');

    await trigger.trigger('click');
    expect(wrapper.find('[role="listbox"]').exists()).toBe(false);
    wrapper.unmount();
  });
});
