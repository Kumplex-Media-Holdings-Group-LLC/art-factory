import { useState } from "react";
import { Outlet, NavLink, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Box, 
  Network, 
  Bot, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  Cpu,
  Zap,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/scene-editor", icon: Box, label: "Scene Editor" },
  { path: "/network", icon: Network, label: "Network Topology" },
  { path: "/ai-console", icon: Bot, label: "AI Console" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export const Sidebar = ({ collapsed, setCollapsed }) => {
  const location = useLocation();

  return (
    <aside 
      data-testid="sidebar"
      className={cn(
        "h-screen bg-[#0A0A0B] border-r border-[#1F1F22] flex flex-col transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#1F1F22]">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <Cpu className="w-6 h-6 text-cyan-400" />
            <span className="font-heading font-bold text-lg text-cyan-400">QUANTUM</span>
          </div>
        )}
        {collapsed && <Cpu className="w-6 h-6 text-cyan-400 mx-auto" />}
        <button
          data-testid="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 hover:bg-[#1F1F22] rounded transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-400" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              className={cn(
                "flex items-center gap-3 px-4 py-3 mx-2 rounded-sm transition-all duration-200",
                isActive 
                  ? "bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400" 
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className={cn("w-5 h-5", collapsed && "mx-auto")} />
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* System Status */}
      {!collapsed && (
        <div className="p-4 border-t border-[#1F1F22]">
          <div className="text-xs uppercase tracking-wider text-gray-500 mb-3">System Status</div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-gray-400">
                <Zap className="w-3 h-3 text-cyan-400" /> Quantum Core
              </span>
              <span className="text-green-400">Online</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 text-gray-400">
                <Activity className="w-3 h-3 text-purple-400" /> Network
              </span>
              <span className="text-green-400">Active</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export const Topbar = () => {
  return (
    <header 
      data-testid="topbar"
      className="h-12 bg-[#0A0A0B]/80 backdrop-blur-md border-b border-[#1F1F22] flex items-center justify-between px-6"
    >
      <div className="flex items-center gap-4">
        <span className="text-xs uppercase tracking-wider text-gray-500">Quantum Engine</span>
        <span className="text-xs font-mono text-cyan-400">v1.0.0</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-gray-400">Connected</span>
        </div>
        <div className="text-xs font-mono text-gray-500">
          {new Date().toLocaleTimeString()}
        </div>
      </div>
    </header>
  );
};

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-[#050505] overflow-hidden">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-auto p-6 grid-overlay">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
