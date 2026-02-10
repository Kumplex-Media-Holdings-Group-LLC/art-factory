import { useState, useEffect, useRef, useCallback } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  RefreshCw, 
  ZoomIn, 
  ZoomOut, 
  Maximize2,
  Activity,
  Shield,
  Zap
} from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function NetworkTopology() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [selectedNode, setSelectedNode] = useState(null);
  const [kValue, setKValue] = useState(3);
  const [nodeCount, setNodeCount] = useState(20);
  const [metrics, setMetrics] = useState(null);
  const containerRef = useRef(null);
  const graphRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  const fetchTopology = useCallback(async () => {
    try {
      const [topoRes, metricsRes] = await Promise.all([
        axios.get(`${API}/network/topology?nodes=${nodeCount}&k_value=${kValue}`),
        axios.get(`${API}/network/metrics`)
      ]);
      
      const { nodes, links } = topoRes.data;
      
      const graphNodes = nodes.map(n => ({
        ...n,
        val: n.type === 'core' ? 12 : n.type === 'validator' ? 8 : 4,
        color: n.type === 'core' ? '#00F0FF' : n.type === 'validator' ? '#BC13FE' : '#39FF14'
      }));

      const graphLinks = links.map(l => ({
        ...l,
        color: `rgba(255, 255, 255, ${l.strength * 0.4})`
      }));

      setGraphData({ nodes: graphNodes, links: graphLinks });
      setMetrics(metricsRes.data);
    } catch (error) {
      console.error("Failed to fetch topology:", error);
    }
  }, [nodeCount, kValue]);

  useEffect(() => {
    fetchTopology();
  }, [fetchTopology]);

  useEffect(() => {
    if (containerRef.current) {
      const updateDimensions = () => {
        const { clientWidth, clientHeight } = containerRef.current;
        setDimensions({ width: clientWidth, height: clientHeight });
      };
      updateDimensions();
      window.addEventListener('resize', updateDimensions);
      return () => window.removeEventListener('resize', updateDimensions);
    }
  }, []);

  const nodeCanvasObject = useCallback((node, ctx, globalScale) => {
    const size = node.val;
    
    // Outer glow
    ctx.beginPath();
    ctx.arc(node.x, node.y, size + 8, 0, 2 * Math.PI);
    ctx.fillStyle = `${node.color}22`;
    ctx.fill();

    // Inner glow
    ctx.beginPath();
    ctx.arc(node.x, node.y, size + 4, 0, 2 * Math.PI);
    ctx.fillStyle = `${node.color}44`;
    ctx.fill();

    // Main node
    ctx.beginPath();
    ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
    ctx.fillStyle = node.color;
    ctx.fill();

    // Label
    if (globalScale > 0.5) {
      ctx.font = `bold ${12 / globalScale}px JetBrains Mono`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#EDEDED';
      ctx.fillText(node.label, node.x, node.y + size + 16);
    }
  }, []);

  return (
    <div data-testid="network-topology" className="h-[calc(100vh-8rem)] flex gap-4 animate-fade-in">
      {/* Main Graph */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold text-white uppercase tracking-tight">
              K-Core Network Topology
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Interactive visualization of network resilience structure
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchTopology}
              className="bg-transparent border-[#1F1F22] hover:bg-cyan-500/10 hover:border-cyan-500/50"
              data-testid="refresh-topology"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Graph Container */}
        <Card className="flex-1 card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80 overflow-hidden">
          <div ref={containerRef} className="w-full h-full bg-[#050505]">
            {graphData.nodes.length > 0 && (
              <ForceGraph2D
                ref={graphRef}
                graphData={graphData}
                width={dimensions.width}
                height={dimensions.height}
                backgroundColor="transparent"
                nodeCanvasObject={nodeCanvasObject}
                nodePointerAreaPaint={(node, color, ctx) => {
                  ctx.beginPath();
                  ctx.arc(node.x, node.y, node.val + 10, 0, 2 * Math.PI);
                  ctx.fillStyle = color;
                  ctx.fill();
                }}
                linkColor={link => link.color}
                linkWidth={link => link.strength * 2}
                d3AlphaDecay={0.01}
                d3VelocityDecay={0.2}
                cooldownTicks={200}
                onNodeClick={(node) => setSelectedNode(node)}
                enableZoomPanInteraction={true}
              />
            )}
          </div>
        </Card>

        {/* Legend */}
        <div className="flex items-center gap-6 text-xs">
          <span className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-cyan-400" />
            Core Nodes (K ≥ {kValue})
          </span>
          <span className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-400" />
            Validators
          </span>
          <span className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-400" />
            Leaf Nodes
          </span>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-80 flex flex-col gap-4">
        {/* Controls */}
        <Card className="card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
          <CardHeader className="border-b border-[#1F1F22] pb-3">
            <CardTitle className="text-sm font-heading uppercase tracking-wider">
              Topology Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">
                K-Core Value: {kValue}
              </label>
              <Slider 
                value={[kValue]} 
                onValueChange={([v]) => setKValue(v)}
                min={2} 
                max={6} 
                step={1}
                data-testid="k-value-slider"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">
                Node Count: {nodeCount}
              </label>
              <Slider 
                value={[nodeCount]} 
                onValueChange={([v]) => setNodeCount(v)}
                min={10} 
                max={50} 
                step={5}
                data-testid="node-count-slider"
              />
            </div>
          </CardContent>
        </Card>

        {/* Metrics */}
        <Card className="card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
          <CardHeader className="border-b border-[#1F1F22] pb-3">
            <CardTitle className="text-sm font-heading uppercase tracking-wider">
              Network Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-gray-400">
                <Activity className="w-4 h-4 text-cyan-400" />
                Total Nodes
              </span>
              <span className="text-sm font-mono text-white">{metrics?.total_nodes || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-gray-400">
                <Shield className="w-4 h-4 text-purple-400" />
                K-Core Integrity
              </span>
              <span className="text-sm font-mono text-green-400">{metrics?.k_core_integrity?.toFixed(1) || 0}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-gray-400">
                <Zap className="w-4 h-4 text-yellow-400" />
                Eclipse Resistance
              </span>
              <span className="text-sm font-mono text-green-400">{metrics?.eclipse_resistance?.toFixed(1) || 0}%</span>
            </div>
          </CardContent>
        </Card>

        {/* Selected Node Info */}
        {selectedNode && (
          <Card className="card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
            <CardHeader className="border-b border-[#1F1F22] pb-3">
              <CardTitle className="text-sm font-heading uppercase tracking-wider flex items-center gap-2">
                Node Details
                <Badge className={`badge-${selectedNode.type}`}>{selectedNode.type}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">ID</span>
                  <span className="font-mono text-white">{selectedNode.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Connectivity</span>
                  <span className="font-mono text-cyan-400">{selectedNode.connectivity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <span className={`font-mono ${selectedNode.status === 'online' ? 'text-green-400' : 'text-gray-500'}`}>
                    {selectedNode.status}
                  </span>
                </div>
                {selectedNode.metrics && Object.entries(selectedNode.metrics).map(([key, val]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-gray-500 capitalize">{key}</span>
                    <span className="font-mono text-white">{typeof val === 'number' ? val.toFixed(2) : val}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
