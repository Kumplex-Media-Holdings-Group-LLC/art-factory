import { useState, useRef, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Grid, Html, PerspectiveCamera } from "@react-three/drei";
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
import * as THREE from "three";

// Avatar character component
const AvatarCharacter = ({ animation, playing }) => {
  const meshRef = useRef();
  const [time, setTime] = useState(0);

  useFrame((state, delta) => {
    if (meshRef.current && playing) {
      setTime(prev => prev + delta);
      
      // Basic animation based on selected type
      if (animation === "idle") {
        meshRef.current.position.y = Math.sin(time * 2) * 0.05;
      } else if (animation === "jumping") {
        meshRef.current.position.y = Math.abs(Math.sin(time * 4)) * 0.5;
      } else if (animation === "bored") {
        meshRef.current.rotation.y = Math.sin(time * 0.5) * 0.2;
      }
    }
  });

  return (
    <group ref={meshRef} position={[0, 0, 0]}>
      {/* Body */}
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[0.6, 0.8, 0.3]} />
        <meshStandardMaterial color="#9333ea" />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.9, 0]}>
        <boxGeometry args={[0.4, 0.4, 0.35]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
      {/* Crown */}
      <mesh position={[0, 2.25, 0]}>
        <coneGeometry args={[0.25, 0.3, 5]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.45, 1.2, 0]}>
        <boxGeometry args={[0.2, 0.6, 0.2]} />
        <meshStandardMaterial color="#9333ea" />
      </mesh>
      <mesh position={[0.45, 1.2, 0]}>
        <boxGeometry args={[0.2, 0.6, 0.2]} />
        <meshStandardMaterial color="#9333ea" />
      </mesh>
      {/* Legs */}
      <mesh position={[-0.15, 0.4, 0]}>
        <boxGeometry args={[0.25, 0.8, 0.25]} />
        <meshStandardMaterial color="#9333ea" />
      </mesh>
      <mesh position={[0.15, 0.4, 0]}>
        <boxGeometry args={[0.25, 0.8, 0.25]} />
        <meshStandardMaterial color="#9333ea" />
      </mesh>
    </group>
  );
};

// Height measurement
const HeightMeasure = () => {
  return (
    <group position={[-1.5, 0, 0]}>
      {[0, 0.5, 1.0, 1.5, 2.0].map((height, i) => (
        <group key={i} position={[0, height, 0]}>
          <mesh>
            <boxGeometry args={[0.3, 0.01, 0.01]} />
            <meshBasicMaterial color="#52525B" />
          </mesh>
          <Html position={[-0.3, 0, 0]} center>
            <span className="text-xs text-gray-500 font-mono">{height.toFixed(1)}m</span>
          </Html>
        </group>
      ))}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[0.01, 2, 0.01]} />
        <meshBasicMaterial color="#52525B" />
      </mesh>
    </group>
  );
};

// Scene component
const Scene = ({ animation, playing }) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[3, 2, 3]} />
      <OrbitControls 
        enableDamping 
        dampingFactor={0.05}
        minDistance={2}
        maxDistance={10}
      />
      
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
      <pointLight position={[-5, 5, -5]} intensity={0.5} color="#00F0FF" />
      
      {/* Grid */}
      <Grid 
        args={[10, 10]} 
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#1F1F22"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#333"
        fadeDistance={15}
        fadeStrength={1}
        position={[0, 0, 0]}
      />
      
      {/* Avatar */}
      <AvatarCharacter animation={animation} playing={playing} />
      
      {/* Height measure */}
      <HeightMeasure />
    </>
  );
};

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

export default function SceneEditor() {
  const [selectedAnimation, setSelectedAnimation] = useState("idle");
  const [playing, setPlaying] = useState(true);
  const [rightPanelTab, setRightPanelTab] = useState("animations");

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
          <Canvas shadows className="canvas-container">
            <Suspense fallback={null}>
              <Scene animation={selectedAnimation} playing={playing} />
            </Suspense>
          </Canvas>
          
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
