export type SavedBlog = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featuredImage: string;
  category: string;
  author: string;
  status: string;
  content?: string;
  savedAt: string;
};

const databaseName = 'webcraftr-saved-blogs';
const storeName = 'blogs';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined')
      return reject(new Error('IndexedDB is unavailable'));
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(storeName))
        database.createObjectStore(storeName, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Could not open saved blogs'));
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const request = run(transaction.objectStore(storeName));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Could not update saved blogs'));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error('Could not update saved blogs'));
    };
  });
}

export async function listSavedBlogs(): Promise<SavedBlog[]> {
  const rows = await withStore<SavedBlog[]>('readonly', (store) =>
    store.getAll(),
  );
  return rows.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export async function saveBlogLocally(
  blog: Omit<SavedBlog, 'savedAt'>,
): Promise<void> {
  await withStore<IDBValidKey>('readwrite', (store) =>
    store.put({ ...blog, savedAt: new Date().toISOString() }),
  );
}

export async function removeSavedBlog(id: string): Promise<void> {
  await withStore<undefined>('readwrite', (store) => store.delete(id));
}
