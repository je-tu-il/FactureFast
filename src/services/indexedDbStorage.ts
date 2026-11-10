/**
 * Moteur de Stockage Entreprise IndexedDB pour FactureFast
 * Élimine la limite de 5 Mo de localStorage pour permettre le stockage de milliers de factures,
 * pièces jointes et métadonnées sans risque de QuotaExceededError.
 */

const DB_NAME = 'facturefast_enterprise_db';
const DB_VERSION = 1;

export class IndexedDbStorage {
  private static dbPromise: Promise<IDBDatabase> | null = null;

  private static getDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB non supporté par cet environnement.'));
        return;
      }

      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        // Création des stores
        if (!db.objectStoreNames.contains('invoices')) {
          db.createObjectStore('invoices', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('received_invoices')) {
          db.createObjectStore('received_invoices', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('ereporting')) {
          db.createObjectStore('ereporting', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('app_state')) {
          db.createObjectStore('app_state', { keyPath: 'key' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return this.dbPromise;
  }

  public static async setItem<T>(storeName: string, id: string, data: T): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const record = typeof data === 'object' && data !== null && 'id' in data ? data : { key: id, value: data };
        const req = store.put(record);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // Fallback gracieux localStorage si indisponible
      localStorage.setItem(`idb_fallback_${storeName}_${id}`, JSON.stringify(data));
    }
  }

  public static async getItem<T>(storeName: string, id: string): Promise<T | null> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.get(id);
        req.onsuccess = () => {
          const res = req.result;
          if (!res) {
            resolve(null);
            return;
          }
          if ('value' in res && 'key' in res) {
            resolve(res.value as T);
          } else {
            resolve(res as T);
          }
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      const fallback = localStorage.getItem(`idb_fallback_${storeName}_${id}`);
      return fallback ? JSON.parse(fallback) : null;
    }
  }

  public static async getAll<T>(storeName: string): Promise<T[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const store = tx.objectStore(storeName);
        const req = store.getAll();
        req.onsuccess = () => {
          const results = req.result || [];
          const normalized = results.map((item) => {
            if ('value' in item && 'key' in item) {
              return item.value as T;
            }
            return item as T;
          });
          resolve(normalized);
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  public static async deleteItem(storeName: string, id: string): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      localStorage.removeItem(`idb_fallback_${storeName}_${id}`);
    }
  }
}
