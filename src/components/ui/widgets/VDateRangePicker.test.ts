import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VDateRangePicker from './VDateRangePicker.vue';

describe('VDateRangePicker', () => {
  it('renders formatted range trigger and emits preset range on click', async () => {
    const wrapper = mount(VDateRangePicker, {
      props: {
        modelValue: { start: '2026-12-01', end: '2026-12-07' }
      }
    });

    const trigger = wrapper.get('button');
    expect(trigger.text()).toContain('01 Dec 2026');
    expect(trigger.text()).toContain('07 Dec 2026');

    await trigger.trigger('click');
    const todayBtn = wrapper.findAll('button').find((b) => b.text().trim() === 'Today');
    expect(todayBtn).toBeTruthy();

    await todayBtn!.trigger('click');
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    const last = emitted![emitted!.length - 1][0] as { start: string; end: string };
    expect(last.start).toBe(last.end);
    expect(last.start).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    wrapper.unmount();
  });
});
