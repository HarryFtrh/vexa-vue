import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VPagination from './VPagination.vue';

describe('VPagination', () => {
  it('renders page buttons and showing/totalItems summary text', () => {
    const wrapper = mount(VPagination, {
      props: {
        page: 2,
        totalPages: 5,
        showing: 10,
        totalItems: 48
      }
    });

    expect(wrapper.text()).toContain('Showing 10 of 48 entries');
    const pageButtons = wrapper.findAll('button').filter((btn) => !btn.attributes('aria-label'));
    expect(pageButtons.map((b) => b.text())).toEqual(['1', '2', '3', '4', '5']);
  });

  it('renders fallback Page X / Y text when showing and totalItems are omitted', () => {
    const wrapper = mount(VPagination, {
      props: {
        page: 2,
        totalPages: 4
      }
    });

    expect(wrapper.text()).toContain('Page 2 / 4');
  });

  it('disables previous button on page 1 and next button on last page', () => {
    const firstPage = mount(VPagination, {
      props: { page: 1, totalPages: 4 }
    });
    expect(firstPage.get('button[aria-label="Previous page"]').attributes('disabled')).toBeDefined();
    expect(firstPage.get('button[aria-label="Next page"]').attributes('disabled')).toBeUndefined();

    const lastPage = mount(VPagination, {
      props: { page: 4, totalPages: 4 }
    });
    expect(lastPage.get('button[aria-label="Previous page"]').attributes('disabled')).toBeUndefined();
    expect(lastPage.get('button[aria-label="Next page"]').attributes('disabled')).toBeDefined();
  });

  it('emits update:page when clicking page numbers, previous, and next buttons', async () => {
    const wrapper = mount(VPagination, {
      props: { page: 2, totalPages: 5 }
    });

    const page4Btn = wrapper.findAll('button').find((btn) => btn.text() === '4');
    await page4Btn?.trigger('click');
    await wrapper.get('button[aria-label="Previous page"]').trigger('click');
    await wrapper.get('button[aria-label="Next page"]').trigger('click');

    expect(wrapper.emitted('update:page')).toEqual([[4], [1], [3]]);
  });

  it('renders ellipsis items when totalPages exceeds 7', () => {
    const wrapper = mount(VPagination, {
      props: { page: 5, totalPages: 12 }
    });

    const pageButtons = wrapper.findAll('button').filter((btn) => !btn.attributes('aria-label'));
    expect(pageButtons.map((b) => b.text())).toEqual(['1', '4', '5', '6', '12']);
    expect(wrapper.text()).toContain('…');
  });

  it('displays start-end range and emits update:pageSize when pageSize is provided', async () => {
    const wrapper = mount(VPagination, {
      props: {
        page: 2,
        totalPages: 5,
        showing: 10,
        totalItems: 48,
        pageSize: 10,
        pageSizeOptions: [10, 25, 50]
      }
    });

    expect(wrapper.text()).toContain('Showing 11–20 of 48 entries');
    const select = wrapper.get('select[aria-label="Rows per page"]');
    await select.setValue('25');
    expect(wrapper.emitted('update:pageSize')).toEqual([[25]]);
  });
});
