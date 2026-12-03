import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VCard from './VCard.vue';

describe('VCard', () => {
  it('renders title, subtitle, actions slot, and default slot', () => {
    const wrapper = mount(VCard, {
      props: {
        title: 'Revenue Overview',
        subtitle: 'Last 30 days performance'
      },
      slots: {
        actions: '<button type="button">Export</button>',
        default: '<p>Card body content</p>'
      }
    });

    expect(wrapper.get('h2').text()).toBe('Revenue Overview');
    expect(wrapper.text()).toContain('Last 30 days performance');
    expect(wrapper.get('button').text()).toBe('Export');
    expect(wrapper.text()).toContain('Card body content');
  });

  it('applies default, interactive, and hero surface classes', () => {
    const defaultCard = mount(VCard);
    expect(defaultCard.classes()).toContain('vexa-card');
    expect(defaultCard.classes()).not.toContain('vexa-card-interactive');
    expect(defaultCard.classes()).not.toContain('vexa-card-hero');

    const interactiveCard = mount(VCard, { props: { interactive: true } });
    expect(interactiveCard.classes()).toContain('vexa-card-interactive');

    const heroCard = mount(VCard, { props: { hero: true, interactive: true } });
    expect(heroCard.classes()).toContain('vexa-card-hero');
    expect(heroCard.classes()).not.toContain('vexa-card-interactive');
  });

  it('applies padding modes (none, sm, md)', () => {
    const padMd = mount(VCard, { props: { padding: 'md' } });
    expect(padMd.classes()).toContain('p-5');

    const padSm = mount(VCard, { props: { padding: 'sm' } });
    expect(padSm.classes()).toContain('p-4');

    const padNone = mount(VCard, { props: { padding: 'none' } });
    expect(padNone.classes()).toContain('overflow-hidden');
    expect(padNone.classes()).not.toContain('p-5');
    expect(padNone.classes()).not.toContain('p-4');
  });

  it('resolves conflicting Tailwind classes via cn() class override', () => {
    const wrapper = mount(VCard, {
      props: { padding: 'md', class: 'p-8 border-primary' }
    });

    const classes = wrapper.classes();
    expect(classes).toContain('p-8');
    expect(classes).not.toContain('p-5');
    expect(classes).toContain('border-primary');
  });
});
