import { useState, useRef } from "react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Move, 
  Maximize2,
  Box as BoxIcon,
  Layers,
  Eye,
  ChevronRight,
  Settings
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";

// Animation list
const animations = [
  { id: "t-pose", name: "T-Pose (Default)" },
  { id: "idle", name: "Idle" },
  { id: "bored", name: "Bored" },
  { id: "cross-jump", name: "Cross Jump" },
  { id: "fight-idle", name: "Fight Idle" },
  { id: "jumping", name: "Jumping" },
  { id: "looking", name: "Looking" },
  { id: "looking-around", name: "Looking Around" },
  { id: "magic-spell", name: "Magic Spell" },
  { id: "offensive", name: "Offensive Idle" },
  { id: "searching", name: "Searching" },
];

// CSS-based 3D Avatar using transforms
const Avatar3D = ({ animation, playing }) => {
  const getAnimationStyle = () => {
    if (!playing) return {};
    
    switch(animation) {
      case 'idle':
        return { animation: 'idle-bounce 2s ease-in-out infinite' };
      case 'jumping':
        return { animation: 'jump 0.5s ease-in-out infinite' };
      case 'bored':
        return { animation: 'bored-sway 3s ease-in-out infinite' };
      case 'looking':
      case 'looking-around':
        return { animation: 'look-around 2s ease-in-out infinite' };
      default:
        return {};
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center" style={{ perspective: '1000px' }}>
      {/* Grid floor */}
      <div 
        className="absolute bottom-20 left-1/2 -translate-x-1/2"
        style={{
          width: '400px',
          height: '200px',
          background: `
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 39px,
              rgba(0, 240, 255, 0.1) 39px,
              rgba(0, 240, 255, 0.1) 40px
            ),
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 39px,
              rgba(0, 240, 255, 0.1) 39px,
              rgba(0, 240, 255, 0.1) 40px
            )
          `,
          transform: 'rotateX(60deg)',
          transformOrigin: 'center center'
        }}
      />
      
      {/* Height measurement */}
      <div className="absolute left-16 bottom-20 flex flex-col-reverse h-64">
        {[0, 0.5, 1.0, 1.5, 2.0].map((height) => (
          <div key={height} className="flex items-center gap-2" style={{ height: '51.2px' }}>
            <div className="w-6 h-px bg-gray-600" />
            <span className="text-xs text-gray-500 font-mono">{height.toFixed(1)}m</span>
          </div>
        ))}
        <div className="absolute left-3 bottom-0 w-px h-64 bg-gray-600" />
      </div>

      {/* Avatar Character */}
      <div 
        className="relative"
        style={getAnimationStyle()}
      >
        {/* Crown */}
        <div 
          className="absolute left-1/2 -translate-x-1/2 -top-8"
          style={{
            width: 0,
            height: 0,
            borderLeft: '20px solid transparent',
            borderRight: '20px solid transparent',
            borderBottom: '30px solid #f97316',
            filter: 'drop-shadow(0 0 10px rgba(249, 115, 22, 0.5))'
          }}
        />
        {/* Crown points */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-10 flex gap-2">
          <div className="w-2 h-4 bg-orange-500 rounded-t" />
          <div className="w-2 h-6 bg-orange-500 rounded-t" />
          <div className="w-2 h-4 bg-orange-500 rounded-t" />
        </div>
        
        {/* Head */}
        <div 
          className="w-16 h-16 bg-orange-500 rounded-lg mx-auto relative"
          style={{ filter: 'drop-shadow(0 0 15px rgba(249, 115, 22, 0.3))' }}
        >
          {/* Eyes */}
          <div className="absolute top-5 left-3 w-3 h-3 bg-black rounded-full" />
          <div className="absolute top-5 right-3 w-3 h-3 bg-black rounded-full" />
          {/* Beard */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-4 bg-gray-800 rounded-b-lg" />
        </div>
        
        {/* Body */}
        <div 
          className="w-24 h-32 bg-purple-600 rounded-lg mx-auto -mt-2 relative"
          style={{ filter: 'drop-shadow(0 0 20px rgba(147, 51, 234, 0.4))' }}
        >
          {/* Logo on shirt */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-6 h-6 border-2 border-cyan-400 rounded" />
        </div>
        
        {/* Arms */}
        <div className="absolute top-20 -left-6 w-6 h-24 bg-purple-600 rounded-lg" 
          style={{ transform: 'rotate(15deg)' }} />
        <div className="absolute top-20 -right-6 w-6 h-24 bg-purple-600 rounded-lg"
          style={{ transform: 'rotate(-15deg)' }} />
        
        {/* Hands */}
        <div className="absolute top-40 -left-8 w-5 h-5 bg-orange-400 rounded" />
        <div className="absolute top-40 -right-8 w-5 h-5 bg-orange-400 rounded" />
        
        {/* Legs */}
        <div className="flex justify-center gap-2 -mt-2">
          <div className="w-10 h-32 bg-purple-700 rounded-lg" />
          <div className="w-10 h-32 bg-purple-700 rounded-lg" />
        </div>
        
        {/* Feet */}
        <div className="flex justify-center gap-2 -mt-1">
          <div className="w-10 h-4 bg-teal-500 rounded" />
          <div className="w-10 h-4 bg-teal-500 rounded" />
        </div>
      </div>

      {/* Height indicator */}
      <div className="absolute left-32 bottom-24 text-cyan-400 font-mono text-sm">
        1.66m
      </div>

      <style>{`
        @keyframes idle-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes jump {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-40px); }
        }
        @keyframes bored-sway {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-3deg); }
          75% { transform: rotate(3deg); }
        }
        @keyframes look-around {
          0%, 100% { transform: rotateY(0deg); }
          25% { transform: rotateY(-15deg); }
          75% { transform: rotateY(15deg); }
        }
      `}</style>
    </div>
  );
};

export default function SceneEditor() {
  const [selectedAnimation, setSelectedAnimation] = useState("idle");
  const [playing, setPlaying] = useState(true);

  return (
    <div data-testid="scene-editor" className="h-[calc(100vh-8rem)] flex gap-4 animate-fade-in">
      {/* Left Toolbar */}
      <div className="w-12 bg-[#0A0A0B] border border-[#1F1F22] rounded-sm flex flex-col items-center py-2 gap-1">
        <Button variant="ghost" size="icon" className="w-10 h-10 hover:bg-cyan-500/10 hover:text-cyan-400">
          <Move className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="w-10 h-10 hover:bg-cyan-500/10 hover:text-cyan-400">
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="w-10 h-10 hover:bg-cyan-500/10 hover:text-cyan-400">
          <Maximize2 className="w-4 h-4" />
        </Button>
        <div className="w-8 h-px bg-[#1F1F22] my-2" />
        <Button variant="ghost" size="icon" className="w-10 h-10 hover:bg-cyan-500/10 hover:text-cyan-400">
          <BoxIcon className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="w-10 h-10 hover:bg-cyan-500/10 hover:text-cyan-400">
          <Layers className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="w-10 h-10 hover:bg-cyan-500/10 hover:text-cyan-400">
          <Eye className="w-4 h-4" />
        </Button>
      </div>

      {/* Main Viewport */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Top Navigation */}
        <div className="flex items-center justify-between bg-[#0A0A0B] border border-[#1F1F22] rounded-sm px-4 py-2">
          <div className="flex items-center gap-6">
            {["AVATARS", "FINDER", "INSPECTOR", "RESOURCES", "ABOUT"].map((tab) => (
              <button 
                key={tab}
                className="text-xs uppercase tracking-wider text-gray-400 hover:text-cyan-400 transition-colors"
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="w-8 h-8">
              <Eye className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="w-8 h-8">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* 3D Canvas */}
        <div className="flex-1 bg-[#0A0A0B] border border-[#1F1F22] rounded-sm overflow-hidden relative">
          <Avatar3D animation={selectedAnimation} playing={playing} />
          
          {/* Playback Controls */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-[#0A0A0B]/90 backdrop-blur-sm border border-[#1F1F22] rounded-sm px-4 py-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-8 h-8"
              onClick={() => setPlaying(!playing)}
              data-testid="play-pause-btn"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <div className="w-40">
              <Slider defaultValue={[0]} max={100} step={1} />
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Animations */}
      <div className="w-64 bg-[#0A0A0B] border border-[#1F1F22] rounded-sm flex flex-col">
        <div className="p-4 border-b border-[#1F1F22]">
          <h3 className="text-sm font-heading font-semibold uppercase tracking-wider text-white">
            Animations
          </h3>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2">
            {animations.map((anim) => (
              <button
                key={anim.id}
                data-testid={`animation-${anim.id}`}
                onClick={() => setSelectedAnimation(anim.id)}
                className={`w-full text-left px-3 py-2 rounded-sm text-sm transition-colors flex items-center gap-2 ${
                  selectedAnimation === anim.id
                    ? "bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {selectedAnimation === anim.id && <ChevronRight className="w-3 h-3" />}
                {anim.name}
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
