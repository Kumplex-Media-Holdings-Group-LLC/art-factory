import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, RotateCcw, Cpu, Brain, Network, Eye } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Settings() {
  const [settings, setSettings] = useState({
    quantum: {
      superposition_level: "balanced",
      memory_folding_ratio: "2:1",
      entanglement_buffer: 25,
      wasm_thread_allocation: "auto"
    },
    ai: {
      neural_upscaling: "performance",
      npc_cognitive_depth: "thoughtful",
      procedural_budget_gb: 4,
      inference_engine: "webllm"
    },
    networking: {
      entanglement_distance: 500,
      pqc_encryption: "medium",
      sync_mode: "predictive"
    },
    rendering: {
      ray_tracing: "quantum",
      biometric_bloom: true,
      target_fps: 144
    }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${API}/settings`);
        setSettings(prev => ({ ...prev, ...response.data }));
      } catch (error) {
        console.error("Failed to fetch settings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const saveSettings = async (category) => {
    setSaving(true);
    try {
      await axios.post(`${API}/settings/${category}`, settings[category]);
      toast.success(`${category} settings saved!`);
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  return (
    <div data-testid="settings-page" className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-white uppercase tracking-tight">
            Engine Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Configure Quantum Core, AI Layer, and Rendering options
          </p>
        </div>
      </div>

      <Tabs defaultValue="quantum" className="space-y-6">
        <TabsList className="bg-[#0A0A0B] border border-[#1F1F22] p-1">
          <TabsTrigger value="quantum" className="data-[state=active]:bg-cyan-500/10 data-[state=active]:text-cyan-400">
            <Cpu className="w-4 h-4 mr-2" />
            Quantum
          </TabsTrigger>
          <TabsTrigger value="ai" className="data-[state=active]:bg-cyan-500/10 data-[state=active]:text-cyan-400">
            <Brain className="w-4 h-4 mr-2" />
            AI Layer
          </TabsTrigger>
          <TabsTrigger value="networking" className="data-[state=active]:bg-cyan-500/10 data-[state=active]:text-cyan-400">
            <Network className="w-4 h-4 mr-2" />
            Networking
          </TabsTrigger>
          <TabsTrigger value="rendering" className="data-[state=active]:bg-cyan-500/10 data-[state=active]:text-cyan-400">
            <Eye className="w-4 h-4 mr-2" />
            Rendering
          </TabsTrigger>
        </TabsList>

        {/* Quantum Settings */}
        <TabsContent value="quantum">
          <Card className="card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
            <CardHeader className="border-b border-[#1F1F22]">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-heading uppercase tracking-wide">
                  Quantum & Performance
                </CardTitle>
                <Button 
                  onClick={() => saveSettings('quantum')} 
                  disabled={saving}
                  className="bg-cyan-500 hover:bg-cyan-600 text-black"
                  data-testid="save-quantum"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Superposition Level
                  </label>
                  <Select 
                    value={settings.quantum.superposition_level} 
                    onValueChange={(v) => updateSetting('quantum', 'superposition_level', v)}
                  >
                    <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="balanced">Balanced</SelectItem>
                      <SelectItem value="aggressive">Aggressive</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-600 mt-2">Controls frame prediction intensity</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Memory Folding Ratio
                  </label>
                  <Select 
                    value={settings.quantum.memory_folding_ratio} 
                    onValueChange={(v) => updateSetting('quantum', 'memory_folding_ratio', v)}
                  >
                    <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1:1">1:1 (No Compression)</SelectItem>
                      <SelectItem value="2:1">2:1 (Balanced)</SelectItem>
                      <SelectItem value="4:1">4:1 (Maximum)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-600 mt-2">Asset compression level in RAM</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Entanglement Buffer: {settings.quantum.entanglement_buffer}ms
                  </label>
                  <Slider 
                    value={[settings.quantum.entanglement_buffer]} 
                    onValueChange={([v]) => updateSetting('quantum', 'entanglement_buffer', v)}
                    min={0} 
                    max={50} 
                    step={5}
                  />
                  <p className="text-xs text-gray-600 mt-2">Predictive sync buffer for multiplayer</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    WASM Thread Allocation
                  </label>
                  <Select 
                    value={settings.quantum.wasm_thread_allocation} 
                    onValueChange={(v) => updateSetting('quantum', 'wasm_thread_allocation', v)}
                  >
                    <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Settings */}
        <TabsContent value="ai">
          <Card className="card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
            <CardHeader className="border-b border-[#1F1F22]">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-heading uppercase tracking-wide">
                  Native AI Layer
                </CardTitle>
                <Button 
                  onClick={() => saveSettings('ai')} 
                  disabled={saving}
                  className="bg-cyan-500 hover:bg-cyan-600 text-black"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Neural Upscaling Mode
                  </label>
                  <Select 
                    value={settings.ai.neural_upscaling} 
                    onValueChange={(v) => updateSetting('ai', 'neural_upscaling', v)}
                  >
                    <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="performance">Performance</SelectItem>
                      <SelectItem value="ultra-quality">Ultra Quality</SelectItem>
                      <SelectItem value="dl-quantum">DL-Quantum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    NPC Cognitive Depth
                  </label>
                  <Select 
                    value={settings.ai.npc_cognitive_depth} 
                    onValueChange={(v) => updateSetting('ai', 'npc_cognitive_depth', v)}
                  >
                    <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="thoughtful">Thoughtful</SelectItem>
                      <SelectItem value="conscious">Conscious</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Procedural Budget: {settings.ai.procedural_budget_gb}GB
                  </label>
                  <Slider 
                    value={[settings.ai.procedural_budget_gb]} 
                    onValueChange={([v]) => updateSetting('ai', 'procedural_budget_gb', v)}
                    min={1} 
                    max={8} 
                    step={1}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Inference Engine
                  </label>
                  <Select 
                    value={settings.ai.inference_engine} 
                    onValueChange={(v) => updateSetting('ai', 'inference_engine', v)}
                  >
                    <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="webllm">WebLLM</SelectItem>
                      <SelectItem value="webnn">WebNN</SelectItem>
                      <SelectItem value="directcompute">DirectCompute</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Networking Settings */}
        <TabsContent value="networking">
          <Card className="card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
            <CardHeader className="border-b border-[#1F1F22]">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-heading uppercase tracking-wide">
                  Entangled Networking
                </CardTitle>
                <Button 
                  onClick={() => saveSettings('networking')} 
                  disabled={saving}
                  className="bg-cyan-500 hover:bg-cyan-600 text-black"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Entanglement Distance: {settings.networking.entanglement_distance}m
                  </label>
                  <Slider 
                    value={[settings.networking.entanglement_distance]} 
                    onValueChange={([v]) => updateSetting('networking', 'entanglement_distance', v)}
                    min={100} 
                    max={1000} 
                    step={50}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    PQC Encryption Level
                  </label>
                  <Select 
                    value={settings.networking.pqc_encryption} 
                    onValueChange={(v) => updateSetting('networking', 'pqc_encryption', v)}
                  >
                    <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Sync Mode
                  </label>
                  <Select 
                    value={settings.networking.sync_mode} 
                    onValueChange={(v) => updateSetting('networking', 'sync_mode', v)}
                  >
                    <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="classical">Classical</SelectItem>
                      <SelectItem value="predictive">Predictive</SelectItem>
                      <SelectItem value="quantum">Quantum Entangled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rendering Settings */}
        <TabsContent value="rendering">
          <Card className="card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
            <CardHeader className="border-b border-[#1F1F22]">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-heading uppercase tracking-wide">
                  WebGPU Rendering
                </CardTitle>
                <Button 
                  onClick={() => saveSettings('rendering')} 
                  disabled={saving}
                  className="bg-cyan-500 hover:bg-cyan-600 text-black"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Ray Tracing Mode
                  </label>
                  <Select 
                    value={settings.rendering.ray_tracing} 
                    onValueChange={(v) => updateSetting('rendering', 'ray_tracing', v)}
                  >
                    <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="off">Off</SelectItem>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="quantum">Quantum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider mb-3 block">
                    Target FPS: {settings.rendering.target_fps}
                  </label>
                  <Slider 
                    value={[settings.rendering.target_fps]} 
                    onValueChange={([v]) => updateSetting('rendering', 'target_fps', v)}
                    min={30} 
                    max={240} 
                    step={30}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm text-gray-300">Biometric Bloom</label>
                    <p className="text-xs text-gray-600 mt-1">AI-driven mood lighting</p>
                  </div>
                  <Switch 
                    checked={settings.rendering.biometric_bloom}
                    onCheckedChange={(v) => updateSetting('rendering', 'biometric_bloom', v)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
