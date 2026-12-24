import type { Draft } from './publishDraft';

// A1 (slide 36): hàng đợi offline trong IndexedDB (ảnh lưu dạng Blob), key = clientRequestId nên không trùng.
const DB_NAME = 'lab06-feed';
const STORE = 'pending-sync';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'clientRequestId' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const request = work(db.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

export const enqueue = (draft: Draft) => run('readwrite', (store) => store.put(draft));
export const listQueued = () => run<Draft[]>('readonly', (store) => store.getAll() as IDBRequest<Draft[]>);
export const removeQueued = (clientRequestId: string) => run('readwrite', (store) => store.delete(clientRequestId));
