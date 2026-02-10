import { useState, useEffect } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function WebGPUStats() {
  const [stats, setStats] = useState(null);
  const [frameData, setFrameData] = useState([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API}/webgpu/stats`);
        setStats(response.data);
        
        // Update frame history
        setFrameData(prev => {
          const newData = [...prev, { time: prev.length, fps: response.data.fps }];
          return newData.slice(-20);
        });
      } catch (error) {
        // Mock data
        const mockStats = {
          fps: 60 + Math.floor(Math.random() * 80),
          frame_time: 6 + Math.random() * 10,
          draw_calls: 100 + Math.floor(Math.random() * 400),
          triangles: 100000 + Math.floor(Math.random() * 400000),
          gpu_memory_mb: 500 + Math.floor(Math.random() * 1500),
        };
        setStats(mockStats);
        setFrameData(prev => {
          const newData = [...prev, { time: prev.length, fps: mockStats.fps }];
          return newData.slice(-20);
        });
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 2000);
    return () => clearInterval(interval);
  }, [isReady]);

  if (!isReady) {
    return <div className="h-full flex items-center justify-center text-gray-500">Loading...</div>;
  }

  return (
    <div data-testid="webgpu-stats" className="h-full flex flex-col gap-4">
      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[#121214] rounded-sm p-3 border-l-2 border-cyan-400">
          <div className="text-xs text-gray-500 uppercase tracking-wider">FPS</div>
          <div className="text-2xl font-heading font-bold text-cyan-400 mt-1">
            {stats?.fps || 0}
          </div>
        </div>
        <div className="bg-[#121214] rounded-sm p-3 border-l-2 border-purple-400">
          <div className="text-xs text-gray-500 uppercase tracking-wider">Triangles</div>
          <div className="text-2xl font-heading font-bold text-purple-400 mt-1">
            {stats ? `${(stats.triangles / 1000).toFixed(0)}K` : '0'}
          </div>
        </div>
        <div className="bg-[#121214] rounded-sm p-3 border-l-2 border-green-400">
          <div className="text-xs text-gray-500 uppercase tracking-wider">GPU Mem</div>
          <div className="text-2xl font-heading font-bold text-green-400 mt-1">
            {stats ? `${stats.gpu_memory_mb}MB` : '0'}
          </div>
        </div>
      </div>

      {/* FPS Chart */}
      <div className="flex-1 min-h-[100px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={100}>
          <BarChart data={frameData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1F1F22" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#52525B" 
              tick={{ fill: '#52525B', fontSize: 10 }}
              axisLine={{ stroke: '#1F1F22' }}
            />
            <YAxis 
              stroke="#52525B" 
              tick={{ fill: '#52525B', fontSize: 10 }}
              axisLine={{ stroke: '#1F1F22' }}
              domain={[0, 150]}
            />
            <Tooltip 
              contentStyle={{ 
                background: '#0A0A0B', 
                border: '1px solid #1F1F22',
                borderRadius: '2px'
              }}
              labelStyle={{ color: '#A1A1AA' }}
            />
            <Bar 
              dataKey="fps" 
              fill="#00F0FF" 
              radius={[2, 2, 0, 0]}
              maxBarSize={20}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
