import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VDocStatusBar from './VDocStatusBar.vue';

const STEPS = [
  { key: 'draft', label: 'Draft' },
  { key: 'approved', label: 'Approved' },
  { key: 'posted', label: 'Posted' }
];

describe('VDocStatusBar', () => {
  it('renders document number, steps, and marks completed/current steps', () => {
    const wrapper = mount(VDocStatusBar, {
      props: { steps: STEPS, currentStep: 'approved', docNumber: 'INV-2026-001' }
    });

    expect(wrapper.text()).toContain('INV-2026-001');
    expect(wrapper.text()).toContain('Draft');
    expect(wrapper.text()).toContain('Approved');
    expect(wrapper.text()).toContain('Posted');
    expect(wrapper.html()).toContain('bg-success-soft');
    expect(wrapper.html()).toContain('bg-primary text-primary-foreground');
  });

  it('displays Period Locked and VOID badges when flags are active', () => {
    const wrapper = mount(VDocStatusBar, {
      props: { steps: STEPS, currentStep: 'posted', lockedPeriod: true, voided: true }
    });

    expect(wrapper.text()).toContain('Period Locked');
    expect(wrapper.text()).toContain('VOID');
  });
});
