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
});
