const DB_NAME = 'sdn14_kolase_db';
const DB_VERSION = 1;
const STORE_NAME = 'projects';
const MAX_HISTORY_ITEMS = 12;

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB tidak didukung di browser ini.'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Gagal membuka IndexedDB.'));
  });
}

export async function listKolaseHistory() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result || []).sort(
        (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
      );
      resolve(items);
    };
    req.onerror = () => reject(req.error || new Error('Gagal membaca riwayat kolase.'));
  });
}

export async function saveKolaseProject(project) {
  const db = await openDb();
  const existing = await listKolaseHistory();

  const record = {
    ...project,
    id: project.id || `kolase_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: new Date().toISOString(),
  };

  // Jaga agar penyimpanan lokal tetap ringan (maks. 12 riwayat terbaru)
  const idsToPrune = existing
    .filter((item) => item.id !== record.id)
    .slice(MAX_HISTORY_ITEMS - 1)
    .map((item) => item.id);

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(record);
    idsToPrune.forEach((oldId) => store.delete(oldId));

    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan proyek kolase.'));
  });
}

export async function deleteKolaseProject(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error || new Error('Gagal menghapus riwayat kolase.'));
  });
}
