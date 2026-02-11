import { createContext, useContext, useState, useEffect } from "react";
import { create } from "zustand";

// Quantum state store using Zustand
export const useQuantumStore = create((set, get) => ({
  qubits: 0,
  entanglementRate: 0,
  coherenceTime: 0,
  gateFidelity: 0,
  isConnected: false,
  
  setQuantumMetrics: (metrics) => set(metrics),
  setConnected: (status) => set({ isConnected: status }),
  
  // Quantum operations
  initializeQuantumState: () => {
    set({
      qubits: Math.floor(Math.random() * 50) + 50,
      entanglementRate: 0.85 + Math.random() * 0.14,
      coherenceTime: 100 + Math.random() * 400,
      gateFidelity: 0.995 + Math.random() * 0.004,
      isConnected: true
    });
  },
}));

const QuantumContext = createContext(null);

export const QuantumProvider = ({ children }) => {
  const store = useQuantumStore();
  
  useEffect(() => {
    // Initialize quantum state on mount
    store.initializeQuantumState();
    
    // Update metrics periodically
    const interval = setInterval(() => {
      store.setQuantumMetrics({
        qubits: Math.floor(Math.random() * 50) + 50,
        entanglementRate: 0.85 + Math.random() * 0.14,
        coherenceTime: 100 + Math.random() * 400,
        gateFidelity: 0.995 + Math.random() * 0.004,
      });
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <QuantumContext.Provider value={store}>
      {children}
    </QuantumContext.Provider>
  );
};

export const useQuantum = () => {
  const context = useContext(QuantumContext);
  if (!context) {
    throw new Error("useQuantum must be used within QuantumProvider");
  }
  return context;
};

export default QuantumProvider;
