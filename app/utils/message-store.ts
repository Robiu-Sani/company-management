'use client';

export type LocalMessage = {
  id: string;
  ownerId: string;
  peerId: string;
  senderId: string;
  recipientId: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  senderAvatar: string;
  recipientName: string;
  text: string;
  imageData: string;
  createdAt: string;
};
export type LocalContact = {
  ownerId: string;
  peerId: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  lastMessageAt: string;
};

const DATABASE = 'MessengerLocalMessages';
const STORE_VERSION = 1;
const KEEP_MS = 30 * 86400000;

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE, STORE_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('messages')) {
        const messages = db.createObjectStore('messages', { keyPath: 'id' });
        messages.createIndex('ownerPeer', ['ownerId', 'peerId'], {
          unique: false,
        });
        messages.createIndex('createdAt', 'createdAt', { unique: false });
      }
      if (!db.objectStoreNames.contains('contacts')) {
        const contacts = db.createObjectStore('contacts', {
          keyPath: ['ownerId', 'peerId'],
        });
        contacts.createIndex('ownerId', 'ownerId', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        request.error || new Error('Could not open local message storage.'),
      );
  });
}

export async function pruneLocalMessages() {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction('messages', 'readwrite');
    const request = transaction
      .objectStore('messages')
      .index('createdAt')
      .openCursor(
        IDBKeyRange.upperBound(new Date(Date.now() - KEEP_MS).toISOString()),
      );
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  db.close();
}

export async function saveLocalMessage(
  message: LocalMessage,
  contact: LocalContact,
) {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(['messages', 'contacts'], 'readwrite');
    transaction.objectStore('messages').put(message);
    transaction.objectStore('contacts').put(contact);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  db.close();
}

export async function getConversation(ownerId: string, peerId: string) {
  const db = await openDatabase();
  const messages = await new Promise<LocalMessage[]>((resolve, reject) => {
    const request = db
      .transaction('messages', 'readonly')
      .objectStore('messages')
      .index('ownerPeer')
      .getAll(IDBKeyRange.only([ownerId, peerId]));
    request.onsuccess = () => resolve(request.result as LocalMessage[]);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function getRecentContacts(ownerId: string) {
  const db = await openDatabase();
  const contacts = await new Promise<LocalContact[]>((resolve, reject) => {
    const request = db
      .transaction('contacts', 'readonly')
      .objectStore('contacts')
      .index('ownerId')
      .getAll(IDBKeyRange.only(ownerId));
    request.onsuccess = () => resolve(request.result as LocalContact[]);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return contacts.sort((a, b) =>
    b.lastMessageAt.localeCompare(a.lastMessageAt),
  );
}
