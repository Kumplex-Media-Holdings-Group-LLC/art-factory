import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import { Toaster } from "sonner";
import { QuantumProvider } from "@/components/providers/QuantumProvider";
import { OfflineProvider } from "@/components/providers/OfflineProvider";
import DashboardLayout from "@/components/layout/DashboardLayout";
import "@/App.css";

// Lazy load modules for performance
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const OSAEditor = lazy(() => import("@/modules/OSA/components/OSAEditor"));
const NetworkTopology = lazy(() => import("@/pages/NetworkTopology"));
const AIConsole = lazy(() => import("@/pages/AIConsole"));
const Settings = lazy(() => import("@/pages/Settings"));

// Loading component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-full w-full bg-[#0a0a0f]">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-4 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
      <span className="text-cyan-400 text-sm font-mono">Loading Module...</span>
    </div>
  </div>
);

function App() {
  return (
    <QuantumProvider>
      <OfflineProvider>
        <BrowserRouter>
          <Toaster 
            position="top-right" 
            theme="dark"
            toastOptions={{
              style: {
                background: '#0A0A0B',
                border: '1px solid #1F1F22',
                color: '#EDEDED',
              },
            }}
          />
          <Routes>
            <Route path="/" element={<DashboardLayout />}>
              <Route index element={
                <Suspense fallback={<LoadingSpinner />}>
                  <Dashboard />
                </Suspense>
              } />
              <Route path="osa" element={
                <Suspense fallback={<LoadingSpinner />}>
                  <OSAEditor />
                </Suspense>
              } />
              <Route path="scene-editor" element={
                <Suspense fallback={<LoadingSpinner />}>
                  <OSAEditor />
                </Suspense>
              } />
              <Route path="network" element={
                <Suspense fallback={<LoadingSpinner />}>
                  <NetworkTopology />
                </Suspense>
              } />
              <Route path="ai-console" element={
                <Suspense fallback={<LoadingSpinner />}>
                  <AIConsole />
                </Suspense>
              } />
              <Route path="settings" element={
                <Suspense fallback={<LoadingSpinner />}>
                  <Settings />
                </Suspense>
              } />
            </Route>
          </Routes>
        </BrowserRouter>
      </OfflineProvider>
    </QuantumProvider>
  );
}

export default App;
