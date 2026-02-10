import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Dashboard from "@/pages/Dashboard";
import SceneEditor from "@/pages/SceneEditor";
import NetworkTopology from "@/pages/NetworkTopology";
import AIConsole from "@/pages/AIConsole";
import Settings from "@/pages/Settings";
import "@/App.css";

function App() {
  return (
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
          <Route index element={<Dashboard />} />
          <Route path="scene-editor" element={<SceneEditor />} />
          <Route path="network" element={<NetworkTopology />} />
          <Route path="ai-console" element={<AIConsole />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
