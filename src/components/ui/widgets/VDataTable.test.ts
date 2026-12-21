import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import VDataTable from './VDataTable.vue';

interface UserRow extends Record<string, unknown> {
  id: string;
  name: string;
  role: string;
  score: number;
}

const COLUMNS = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role', sortable: false },
  { key: 'score', label: 'Score', sortable: true, align: 'right' as const }
];

const ROWS: UserRow[] = [
  { id: '1', name: 'Charlie', role: 'Admin', score: 80 },
  { id: '2', name: 'Alice', role: 'Editor', score: 95 },
  { id: '3', name: 'Bob', role: 'Viewer', score: 60 }
];

describe('VDataTable', () => {
  it('renders columns and rows accurately', () => {
    const wrapper = mount(VDataTable<UserRow>, {
      props: {
        columns: COLUMNS,
        rows: ROWS
      }
    });

    const headers = wrapper.findAll('thead th').map((th) => th.text());
    expect(headers).toEqual(['Name', 'Role', 'Score']);

    const bodyRows = wrapper.findAll('tbody tr');
    expect(bodyRows).toHaveLength(3);
    expect(bodyRows[0]?.text()).toContain('Charlie');
    expect(bodyRows[1]?.text()).toContain('Alice');
    expect(bodyRows[2]?.text()).toContain('Bob');
  });

  it('filters rows via search input when searchable is true', async () => {
    const wrapper = mount(VDataTable<UserRow>, {
      props: {
        columns: COLUMNS,
        rows: ROWS,
        searchable: true,
        searchPlaceholder: 'Filter users...'
      }
    });

    const searchInput = wrapper.get('input[placeholder="Filter users..."]');
    await searchInput.setValue('Alice');

    const bodyRows = wrapper.findAll('tbody tr');
    expect(bodyRows).toHaveLength(1);
    expect(bodyRows[0]?.text()).toContain('Alice');
  });

  it('renders empty state when no rows match search or when rows array is empty', async () => {
    const searchable = mount(VDataTable<UserRow>, {
      props: {
        columns: COLUMNS,
        rows: ROWS,
        searchable: true
      }
    });

    await searchable.get('input[placeholder="Search records..."]').setValue('nonexistent');
    expect(searchable.text()).toContain('No results for "nonexistent"');
    const clearBtn = searchable.get('tbody button');
    expect(clearBtn.text()).toContain('Clear Search');
    await clearBtn.trigger('click');
    expect(searchable.findAll('tbody tr')).toHaveLength(3);

    const empty = mount(VDataTable<UserRow>, {
      props: {
        columns: COLUMNS,
        rows: [],
        emptyTitle: 'No users yet',
        emptyDescription: 'Invite team members to populate this table.'
      }
    });
    expect(empty.text()).toContain('No users yet');
    expect(empty.text()).toContain('Invite team members to populate this table.');
  });

  it('toggles sort order when clicking a sortable column header', async () => {
    const wrapper = mount(VDataTable<UserRow>, {
      props: {
        columns: COLUMNS,
        rows: ROWS
      }
    });

    const getRenderedNames = () => wrapper.findAll('tbody tr').map((tr) => tr.findAll('td')[0]?.text());

    expect(getRenderedNames()).toEqual(['Charlie', 'Alice', 'Bob']);

    const nameHeader = wrapper.findAll('thead th')[0];
    // First click sorts ascending
    await nameHeader?.trigger('click');
    expect(getRenderedNames()).toEqual(['Alice', 'Bob', 'Charlie']);

    // Second click sorts descending
    await nameHeader?.trigger('click');
    expect(getRenderedNames()).toEqual(['Charlie', 'Bob', 'Alice']);
  });

  it('saves, applies, and deletes a view preset and renders export builder', async () => {
    localStorage.clear();
    const wrapper = mount(VDataTable<UserRow>, {
      props: {
        columns: COLUMNS,
        rows: ROWS,
        searchable: true,
        savedViews: true,
        exportable: true,
        storageKey: 'test-dt'
      }
    });

    await wrapper.get('input[placeholder="Search records..."]').setValue('Alice');
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);

    const viewsBtn = wrapper.findAll('button').find((b) => b.text().includes('Views'));
    expect(viewsBtn).toBeTruthy();
    await viewsBtn!.trigger('click');

    await wrapper.get('input[placeholder="Save current view..."]').setValue('Only Alice');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.text()).toContain('Only Alice');

    const resetBtn = wrapper.findAll('button').find((b) => b.text().includes('Reset table state'));
    await resetBtn!.trigger('click');
    expect(wrapper.findAll('tbody tr')).toHaveLength(3);

    await viewsBtn!.trigger('click');
    const savedBtn = wrapper.findAll('button').find((b) => b.text().trim() === 'Only Alice');
    await savedBtn!.trigger('click');
    expect(wrapper.findAll('tbody tr')).toHaveLength(1);

    const exportBtn = wrapper.findAll('button').find((b) => b.text().trim() === 'Export');
    expect(exportBtn).toBeTruthy();
    await exportBtn!.trigger('click');
    expect(wrapper.text()).toContain('Columns to include');
    expect(wrapper.text()).toContain('1 rows');
    wrapper.unmount();
  });

  it('supports pagination range display and rows-per-page switching', async () => {
    const manyRows: UserRow[] = Array.from({ length: 15 }, (_, i) => ({
      id: String(i + 1),
      name: `User ${i + 1}`,
      role: 'Member',
      score: 50 + i
    }));

    const wrapper = mount(VDataTable<UserRow>, {
      props: {
        columns: COLUMNS,
        rows: manyRows,
        pageSize: 5
      }
    });

    expect(wrapper.findAll('tbody tr')).toHaveLength(5);
    expect(wrapper.text()).toContain('Showing 1–5 of 15 entries');

    // Navigate to page 2
    const page2Btn = wrapper.findAll('button').find((b) => b.text().trim() === '2');
    await page2Btn!.trigger('click');
    expect(wrapper.text()).toContain('Showing 6–10 of 15 entries');

    // Switch page size to 10 (should reset to page 1 and show 10 rows)
    const select = wrapper.get('select[aria-label="Rows per page"]');
    const optionValues = select.findAll('option').map((o) => o.attributes('value'));
    expect(optionValues).toEqual(['5', '10', '25', '50']);

    await select.setValue('10');
    expect(wrapper.findAll('tbody tr')).toHaveLength(10);
    expect(wrapper.text()).toContain('Showing 1–10 of 15 entries');
  });
});
