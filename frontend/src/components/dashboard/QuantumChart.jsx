import { useState, useEffect } from "react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0A0A0B] border border-[#1F1F22] p-3 rounded-sm">
        <p className="text-xs text-gray-400 mb-2">Time: {label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-xs" style={{ color: entry.color }}>
            {entry.name}: {entry.value.toFixed(2)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function QuantumChart() {
  const [data, setData] = useState([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Small delay to ensure container is rendered
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isReady) return;
    
    const fetchHistory = async () => {
      try {
        const response = await axios.get(`${API}/quantum/history?points=30`);
        const formattedData = response.data.map((item, index) => ({
          time: index,
          entanglement: item.entanglement,
          coherence: item.coherence,
          fidelity: item.fidelity
        }));
        setData(formattedData);
      } catch (error) {
        // Generate mock data if API fails
        const mockData = Array.from({ length: 30 }, (_, i) => ({
          time: i,
          entanglement: 80 + Math.random() * 15,
          coherence: 70 + Math.random() * 20,
          fidelity: 95 + Math.random() * 4
        }));
        setData(mockData);
      }
    };

    fetchHistory();
    const interval = setInterval(fetchHistory, 10000);
    return () => clearInterval(interval);
  }, [isReady]);

  if (!isReady) {
    return <div className="w-full h-full flex items-center justify-center text-gray-500">Loading...</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={200}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="entanglementGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#00F0FF" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="coherenceGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#BC13FE" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#BC13FE" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="fidelityGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#39FF14" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#39FF14" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1F1F22" />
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
          domain={[0, 100]}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="entanglement"
          name="Entanglement"
          stroke="#00F0FF"
          strokeWidth={2}
          fill="url(#entanglementGradient)"
        />
        <Area
          type="monotone"
          dataKey="coherence"
          name="Coherence"
          stroke="#BC13FE"
          strokeWidth={2}
          fill="url(#coherenceGradient)"
        />
        <Area
          type="monotone"
          dataKey="fidelity"
          name="Fidelity"
          stroke="#39FF14"
          strokeWidth={2}
          fill="url(#fidelityGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
