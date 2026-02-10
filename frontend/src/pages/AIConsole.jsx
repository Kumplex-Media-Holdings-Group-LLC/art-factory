import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Bot, User, Sparkles, RefreshCw, Settings } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AIConsole() {
  const [messages, setMessages] = useState([
    { role: "system", content: "AI Console initialized. Select a model and start chatting or test NPC behaviors." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState("openai");
  const [model, setModel] = useState("gpt-5.2");
  const [models, setModels] = useState({});
  const [npcMode, setNpcMode] = useState(false);
  const [personality, setPersonality] = useState("Friendly");
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await axios.get(`${API}/ai/models`);
        setModels(response.data);
      } catch (error) {
        setModels({
          openai: ["gpt-5.2", "gpt-4o"],
          anthropic: ["claude-sonnet-4-5-20250929"],
          gemini: ["gemini-3-flash-preview"]
        });
      }
    };
    fetchModels();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      if (npcMode) {
        const response = await axios.post(`${API}/ai/npc/generate`, {
          entity_id: `npc_${Date.now()}`,
          context: input,
          personality: personality,
          max_tokens: 150
        });
        
        setMessages(prev => [...prev, {
          role: "assistant",
          content: response.data.dialogue,
          metadata: {
            animation: response.data.animation,
            emotion: response.data.emotion
          }
        }]);
      } else {
        const response = await axios.post(`${API}/ai/chat?message=${encodeURIComponent(input)}&model=${model}&provider=${provider}`);
        setMessages(prev => [...prev, {
          role: "assistant",
          content: response.data.response
        }]);
      }
    } catch (error) {
      toast.error("Failed to get AI response");
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Error: Failed to generate response. Please check your connection."
      }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: "system", content: "Chat cleared. Ready for new conversation." }]);
  };

  return (
    <div data-testid="ai-console" className="h-[calc(100vh-8rem)] flex gap-4 animate-fade-in">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold text-white uppercase tracking-tight">
              AI Console
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Test AI models and NPC behavior generation
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearChat}
            className="bg-transparent border-[#1F1F22] hover:bg-cyan-500/10"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>

        {/* Chat Messages */}
        <Card className="flex-1 card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80 flex flex-col overflow-hidden">
          <ScrollArea ref={scrollRef} className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((msg, i) => (
                <div 
                  key={i} 
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
                >
                  {msg.role !== 'user' && (
                    <div className={`w-8 h-8 rounded-sm flex items-center justify-center ${
                      msg.role === 'system' ? 'bg-[#1F1F22]' : 'bg-cyan-500/20'
                    }`}>
                      {msg.role === 'system' ? (
                        <Settings className="w-4 h-4 text-gray-400" />
                      ) : (
                        <Bot className="w-4 h-4 text-cyan-400" />
                      )}
                    </div>
                  )}
                  <div className={`max-w-[70%] ${msg.role === 'user' ? 'order-first' : ''}`}>
                    <div className={`p-3 rounded-sm text-sm ${
                      msg.role === 'user' 
                        ? 'bg-purple-500/20 border border-purple-500/30 text-white' 
                        : msg.role === 'system'
                          ? 'bg-[#1F1F22] text-gray-400 text-xs'
                          : 'bg-[#121214] border border-[#1F1F22] text-gray-200'
                    }`}>
                      {msg.content}
                    </div>
                    {msg.metadata && (
                      <div className="flex gap-2 mt-1">
                        <span className="text-xs bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded">
                          {msg.metadata.animation}
                        </span>
                        <span className="text-xs bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded">
                          {msg.metadata.emotion}
                        </span>
                      </div>
                    )}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-sm bg-purple-500/20 flex items-center justify-center">
                      <User className="w-4 h-4 text-purple-400" />
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-sm bg-cyan-500/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                  </div>
                  <div className="bg-[#121214] border border-[#1F1F22] p-3 rounded-sm">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="p-4 border-t border-[#1F1F22]">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder={npcMode ? "Enter NPC context..." : "Type a message..."}
                className="flex-1 bg-[#121214] border-[#1F1F22] focus:border-cyan-500/50"
                data-testid="ai-input"
              />
              <Button 
                onClick={sendMessage} 
                disabled={loading || !input.trim()}
                className="bg-cyan-500 hover:bg-cyan-600 text-black"
                data-testid="send-message"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Right Panel - Settings */}
      <div className="w-72 flex flex-col gap-4">
        <Card className="card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
          <CardHeader className="border-b border-[#1F1F22] pb-3">
            <CardTitle className="text-sm font-heading uppercase tracking-wider">
              Model Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">
                Provider
              </label>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger className="bg-[#121214] border-[#1F1F22]" data-testid="provider-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(models).map(p => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">
                Model
              </label>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger className="bg-[#121214] border-[#1F1F22]" data-testid="model-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(models[provider] || []).map(m => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="card-quantum rounded-sm border-[#1F1F22] bg-[#0A0A0B]/80">
          <CardHeader className="border-b border-[#1F1F22] pb-3">
            <CardTitle className="text-sm font-heading uppercase tracking-wider">
              NPC Mode
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Enable NPC Mode</span>
              <button
                onClick={() => setNpcMode(!npcMode)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  npcMode ? 'bg-cyan-500' : 'bg-[#1F1F22]'
                }`}
                data-testid="npc-mode-toggle"
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  npcMode ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
            {npcMode && (
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 block">
                  Personality
                </label>
                <Select value={personality} onValueChange={setPersonality}>
                  <SelectTrigger className="bg-[#121214] border-[#1F1F22]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Friendly", "Grumpy", "Curious", "Mysterious", "Aggressive", "Timid"].map(p => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
