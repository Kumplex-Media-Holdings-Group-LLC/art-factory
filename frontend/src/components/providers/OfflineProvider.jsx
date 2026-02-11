import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { create } from "zustand";
import Dexie from "dexie";

// IndexedDB database for offline storage
const db = new Dexie("QhySyncOfflineDB");
db.version(1).stores({
  operations: "++id, type, data, timestamp, synced",
  avatars: "id, name, data, updatedAt",
  scenes: "id, name, data, updatedAt",
  projects: "id, name, avatarCount, updatedAt"
});

// Offline state store
export const useOfflineStore = create((set, get) => ({
  isOnline: navigator.onLine,
  pendingOperations: [],
  syncStatus: "idle", // 'idle' | 'syncing' | 'error'
  lastSync: null,
  
  setOnline: (status) => set({ isOnline: status }),
  setSyncStatus: (status) => set({ syncStatus: status }),
  setLastSync: (time) => set({ lastSync: time }),
  
  addOperation: async (operation) => {
    const op = {
      ...operation,
      timestamp: Date.now(),
      synced: false
    };
    
    // Store in IndexedDB
    await db.operations.add(op);
    
    set((state) => ({
      pendingOperations: [...state.pendingOperations, op]
    }));
  },
  
  syncOperations: async () => {
    const { isOnline, pendingOperations } = get();
    if (!isOnline || pendingOperations.length === 0) return;
    
    set({ syncStatus: "syncing" });
    
    try {
      // Mark all as synced
      await db.operations.where("synced").equals(0).modify({ synced: 1 });
      set({ 
        pendingOperations: [],
        syncStatus: "idle",
        lastSync: new Date().toISOString()
      });
    } catch (error) {
      console.error("Sync failed:", error);
      set({ syncStatus: "error" });
    }
  },
  
  loadOfflineData: async () => {
    const operations = await db.operations.where("synced").equals(0).toArray();
    set({ pendingOperations: operations });
  }
}));

const OfflineContext = createContext(null);

export const OfflineProvider = ({ children }) => {
  const store = useOfflineStore();
  
  useEffect(() => {
    // Setup online/offline listeners
    const handleOnline = () => {
      store.setOnline(true);
      store.syncOperations();
    };
    
    const handleOffline = () => {
      store.setOnline(false);
    };
    
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    
    // Load any pending offline operations
    store.loadOfflineData();
    
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);
  
  return (
    <OfflineContext.Provider value={store}>
      {children}
    </OfflineContext.Provider>
  );
};

export const useOffline = () => {
  const context = useContext(OfflineContext);
  if (!context) {
    throw new Error("useOffline must be used within OfflineProvider");
  }
  return context;
};

export default OfflineProvider;
