import { useState, useEffect, useRef, useCallback } from "react";
import ForceGraph2D from "react-force-graph-2d";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function NetworkMiniMap() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const containerRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 400, height: 280 });

  useEffect(() => {
    const fetchTopology = async () => {
      try {
        const response = await axios.get(`${API}/network/topology?nodes=15&k_value=3`);
        const { nodes, links } = response.data;
        
        // Transform data for force-graph
        const graphNodes = nodes.map(n => ({
          id: n.id,
          label: n.label,
          type: n.type,
          val: n.type === 'core' ? 8 : n.type === 'validator' ? 5 : 3,
          color: n.type === 'core' ? '#00F0FF' : n.type === 'validator' ? '#BC13FE' : '#39FF14'
        }));

        const graphLinks = links.map(l => ({
          source: l.source,
          target: l.target,
          color: `rgba(255, 255, 255, ${l.strength * 0.3})`
        }));

        setGraphData({ nodes: graphNodes, links: graphLinks });
      } catch (error) {
        console.error("Failed to fetch topology:", error);
        // Generate mock data
        const mockNodes = [
          { id: 'core_0', label: 'Core-0', type: 'core', val: 8, color: '#00F0FF' },
          { id: 'core_1', label: 'Core-1', type: 'core', val: 8, color: '#00F0FF' },
          { id: 'core_2', label: 'Core-2', type: 'core', val: 8, color: '#00F0FF' },
          { id: 'val_0', label: 'Val-0', type: 'validator', val: 5, color: '#BC13FE' },
          { id: 'val_1', label: 'Val-1', type: 'validator', val: 5, color: '#BC13FE' },
          { id: 'val_2', label: 'Val-2', type: 'validator', val: 5, color: '#BC13FE' },
          { id: 'val_3', label: 'Val-3', type: 'validator', val: 5, color: '#BC13FE' },
          { id: 'leaf_0', label: 'Leaf-0', type: 'leaf', val: 3, color: '#39FF14' },
          { id: 'leaf_1', label: 'Leaf-1', type: 'leaf', val: 3, color: '#39FF14' },
          { id: 'leaf_2', label: 'Leaf-2', type: 'leaf', val: 3, color: '#39FF14' },
        ];
        const mockLinks = [
          { source: 'core_0', target: 'core_1', color: 'rgba(255,255,255,0.2)' },
          { source: 'core_1', target: 'core_2', color: 'rgba(255,255,255,0.2)' },
          { source: 'core_0', target: 'core_2', color: 'rgba(255,255,255,0.2)' },
          { source: 'val_0', target: 'core_0', color: 'rgba(255,255,255,0.15)' },
          { source: 'val_1', target: 'core_1', color: 'rgba(255,255,255,0.15)' },
          { source: 'val_2', target: 'core_2', color: 'rgba(255,255,255,0.15)' },
          { source: 'val_3', target: 'core_0', color: 'rgba(255,255,255,0.15)' },
          { source: 'leaf_0', target: 'val_0', color: 'rgba(255,255,255,0.1)' },
          { source: 'leaf_1', target: 'val_1', color: 'rgba(255,255,255,0.1)' },
          { source: 'leaf_2', target: 'val_2', color: 'rgba(255,255,255,0.1)' },
        ];
        setGraphData({ nodes: mockNodes, links: mockLinks });
      }
    };

    fetchTopology();
  }, []);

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
    
    // Glow effect
    ctx.beginPath();
    ctx.arc(node.x, node.y, size + 4, 0, 2 * Math.PI);
    ctx.fillStyle = `${node.color}33`;
    ctx.fill();

    // Main node
    ctx.beginPath();
    ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
    ctx.fillStyle = node.color;
    ctx.fill();

    // Label
    if (globalScale > 0.8) {
      ctx.font = `${10 / globalScale}px JetBrains Mono`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#A1A1AA';
      ctx.fillText(node.label, node.x, node.y + size + 12);
    }
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full bg-[#050505]"
      data-testid="network-minimap"
    >
      {graphData.nodes.length > 0 && (
        <ForceGraph2D
          graphData={graphData}
          width={dimensions.width}
          height={dimensions.height}
          backgroundColor="transparent"
          nodeCanvasObject={nodeCanvasObject}
          nodePointerAreaPaint={(node, color, ctx) => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.val + 5, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
          }}
          linkColor={link => link.color}
          linkWidth={1}
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
          cooldownTicks={100}
          enableZoomPanInteraction={true}
          enableNodeDrag={false}
        />
      )}
    </div>
  );
}
