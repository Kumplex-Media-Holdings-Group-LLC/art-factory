import { useState, useEffect } from "react";
import { 
  Activity, 
  Zap, 
  Network, 
  Cpu, 
  Gauge,
  ArrowUp,
  ArrowDown,
  Triangle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import QuantumChart from "@/components/dashboard/QuantumChart";
import NetworkMiniMap from "@/components/dashboard/NetworkMiniMap";
import WebGPUStats from "@/components/dashboard/WebGPUStats";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const MetricCard = ({ title, value, unit, icon: Icon, trend, color = "cyan" }) => {
  const colorClasses = {
    cyan: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
    purple: "text-purple-400 bg-purple-400/10 border-purple-400/20",
    green: "text-green-400 bg-green-400/10 border-green-400/20",
    yellow: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
  };

  return (
    <div 
      data-testid={`metric-${title.toLowerCase().replace(/\s+/g, '-')}`}
      className="card-quantum rounded-sm p-4 flex flex-col"
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-wider text-gray-500">{title}</span>
        <div className={`p-1.5 rounded ${colorClasses[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-3xl font-heading font-bold ${colorClasses[color].split(' ')[0]}`}>
          {value}
        </span>
        <span className="text-sm text-gray-500">{unit}</span>
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 mt-2 text-xs ${trend >= 0 ? 'text-green-400' : 'text-red-400'}`}>
          {trend >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
          <span>{Math.abs(trend)}%</span>
        </div>
      )}
    </div>
  );
};

const GaugeWidget = ({ label, value, max = 100, color = "cyan" }) => {
  const percentage = (value / max) * 100;
  const colorClasses = {
    cyan: "from-cyan-500 to-cyan-400",
    purple: "from-purple-500 to-purple-400",
    green: "from-green-500 to-green-400",
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 transform -rotate-90">
          <circle
            cx="48"
            cy="48"
            r="40"
            stroke="#1F1F22"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx="48"
            cy="48"
            r="40"
            stroke="url(#gradient)"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${percentage * 2.51} 251`}
            className="transition-all duration-500"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00F0FF" />
              <stop offset="100%" stopColor="#BC13FE" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-heading font-bold text-white">{value}</span>
          <span className="text-xs text-gray-500">{label}</span>
        </div>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [quantumMetrics, setQuantumMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const [networkRes, quantumRes] = await Promise.all([
          axios.get(`${API}/network/metrics`),
          axios.get(`${API}/quantum/metrics`)
        ]);
        setMetrics(networkRes.data);
        setQuantumMetrics(quantumRes.data);
      } catch (error) {
        console.error("Failed to fetch metrics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div data-testid="dashboard" className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white uppercase tracking-tight">
            Quantum Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">Real-time system monitoring and metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 text-xs font-mono bg-green-400/10 text-green-400 border border-green-400/20 rounded-sm">
            SYSTEMS NOMINAL
          </span>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="Qubits" 
          value={quantumMetrics?.qubits || 0} 
          unit="active" 
          icon={Cpu} 
          color="cyan"
          trend={5.2}
        />
        <MetricCard 
          title="Entanglement" 
          value={((quantumMetrics?.entanglement_rate || 0) * 100).toFixed(1)} 
          unit="%" 
          icon={Zap} 
          color="purple"
          trend={2.1}
        />
        <MetricCard 
          title="Network Nodes" 
          value={metrics?.total_nodes || 0} 
          unit="online" 
          icon={Network} 
          color="green"
          trend={-1.3}
        />
        <MetricCard 
          title="Avg Latency" 
          value={(metrics?.avg_latency || 0).toFixed(1)} 
          unit="ms" 
          icon={Activity} 
          color="yellow"
          trend={-8.5}
        />
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-12 gap-4">
        {/* Quantum Networking Chart */}
        <Card className="col-span-12 lg:col-span-8 card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
          <CardHeader className="border-b border-[#1F1F22] pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-heading uppercase tracking-wide text-white">
                Quantum Networking
              </CardTitle>
              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-cyan-400" />
                  Entanglement
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-purple-400" />
                  Coherence
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  Fidelity
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4" style={{ height: '256px' }}>
            <QuantumChart />
          </CardContent>
        </Card>

        {/* Gauges */}
        <Card className="col-span-12 lg:col-span-4 card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
          <CardHeader className="border-b border-[#1F1F22] pb-4">
            <CardTitle className="text-lg font-heading uppercase tracking-wide text-white">
              Core Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex justify-around items-center h-64">
            <GaugeWidget label="FPS" value={metrics?.active_connections ? Math.min(144, 60 + Math.floor(metrics.active_connections / 2)) : 120} max={144} />
            <GaugeWidget label="K-Core" value={Math.floor(metrics?.k_core_integrity || 95)} max={100} />
          </CardContent>
        </Card>

        {/* Network Mini Map */}
        <Card className="col-span-12 lg:col-span-6 card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
          <CardHeader className="border-b border-[#1F1F22] pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-heading uppercase tracking-wide text-white">
                AI Network Map
              </CardTitle>
              <span className="text-xs font-mono text-gray-500">K-Core: 3</span>
            </div>
          </CardHeader>
          <CardContent className="p-0" style={{ height: '288px' }}>
            <NetworkMiniMap />
          </CardContent>
        </Card>

        {/* WebGPU Stats */}
        <Card className="col-span-12 lg:col-span-6 card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
          <CardHeader className="border-b border-[#1F1F22] pb-4">
            <CardTitle className="text-lg font-heading uppercase tracking-wide text-white">
              WebGPU Rendering
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4" style={{ height: '288px' }}>
            <WebGPUStats />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
