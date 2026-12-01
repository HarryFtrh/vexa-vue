import Dexie, { type EntityTable } from 'dexie';

export interface OfflineMutationRecord {
  id?: number;
  topic: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  payload: unknown;
  createdAt: string;
  retries: number;
}

class VexaOfflineDb extends Dexie {
  mutations!: EntityTable<OfflineMutationRecord, 'id'>;

  constructor(name = 'vexa-offline-queue') {
    super(name);
    this.version(1).stores({
      mutations: '++id, topic, createdAt'
    });
  }
}

let dbInstance: VexaOfflineDb | null = null;

function getOfflineDb(): VexaOfflineDb {
  if (!dbInstance) {
    dbInstance = new VexaOfflineDb();
  }
  return dbInstance;
}

/** Queue a mutation locally in IndexedDB when offline (e.g. Driver POD, Stock Opname, Attendance). */
export async function enqueueOfflineMutation(
  record: Omit<OfflineMutationRecord, 'id' | 'createdAt' | 'retries'>
): Promise<number> {
  const id = await getOfflineDb().mutations.add({
    ...record,
    createdAt: new Date().toISOString(),
    retries: 0
  });
  return id ?? 0;
}

/** Read all pending offline mutations in FIFO order. */
export async function listOfflineMutations(): Promise<OfflineMutationRecord[]> {
  return getOfflineDb().mutations.orderBy('id').toArray();
}

/** Remove a mutation after it has been synced to the backend. */
export async function removeOfflineMutation(id: number): Promise<void> {
  await getOfflineDb().mutations.delete(id);
}

/** Flush queued mutations using a caller-supplied sender; stops on first network failure. */
export async function flushOfflineMutations(
  sender: (record: OfflineMutationRecord) => Promise<void>
): Promise<{ synced: number; remaining: number }> {
  const items = await listOfflineMutations();
  let synced = 0;
  for (const item of items) {
    try {
      await sender(item);
      if (item.id !== undefined) await removeOfflineMutation(item.id);
      synced += 1;
    } catch {
      if (item.id !== undefined) {
        await getOfflineDb().mutations.update(item.id, { retries: item.retries + 1 });
      }
      break;
    }
  }
  const remaining = await getOfflineDb().mutations.count();
  return { synced, remaining };
}
