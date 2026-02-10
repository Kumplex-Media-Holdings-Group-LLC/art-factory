from fastapi import FastAPI, APIRouter, WebSocket, WebSocketDisconnect, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
import random
import json
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Quantum Engine API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# LLM Configuration
EMERGENT_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

manager = ConnectionManager()

# ==================== MODELS ====================

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class NetworkNode(BaseModel):
    id: str
    label: str
    type: str  # 'core', 'validator', 'leaf'
    x: float = 0
    y: float = 0
    connectivity: int = 0
    status: str = 'online'
    metrics: Dict[str, Any] = {}

class NetworkLink(BaseModel):
    source: str
    target: str
    strength: float = 1.0
    latency: float = 0

class NetworkTopology(BaseModel):
    nodes: List[NetworkNode]
    links: List[NetworkLink]
    k_core_value: int = 3
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AIModelConfig(BaseModel):
    provider: str = "openai"
    model: str = "gpt-5.2"
    api_key: Optional[str] = None

class NPCRequest(BaseModel):
    entity_id: str
    context: str
    personality: str = "Neutral"
    max_tokens: int = 150

class NPCResponse(BaseModel):
    entity_id: str
    dialogue: str
    animation: str
    emotion: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EngineSettings(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str
    settings: Dict[str, Any]

class QuantumMetrics(BaseModel):
    qubits: int
    entanglement_rate: float
    coherence_time: float
    gate_fidelity: float
    error_rate: float
    throughput: float
    latency: float
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "Quantum Engine API v1.0"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks

# ==================== NETWORK TOPOLOGY ====================

def generate_k_core_topology(num_nodes: int = 20, k: int = 3) -> NetworkTopology:
    """Generate a K-Core network topology with realistic structure"""
    nodes = []
    links = []
    
    # Create core nodes (high connectivity)
    core_count = max(4, num_nodes // 4)
    for i in range(core_count):
        angle = (2 * 3.14159 * i) / core_count
        nodes.append(NetworkNode(
            id=f"core_{i}",
            label=f"Core-{i}",
            type="core",
            x=150 * (1 + 0.3 * random.random()) * (0.5 + 0.5 * (angle / 3.14159)),
            y=150 * (1 + 0.3 * random.random()) * (0.5 + 0.5 * ((angle + 1.57) / 3.14159)),
            connectivity=random.randint(k + 2, k + 6),
            status="online",
            metrics={
                "cpu": random.uniform(20, 80),
                "memory": random.uniform(30, 70),
                "bandwidth": random.uniform(100, 500)
            }
        ))
    
    # Create validator nodes
    validator_count = max(6, num_nodes // 3)
    for i in range(validator_count):
        angle = (2 * 3.14159 * i) / validator_count
        nodes.append(NetworkNode(
            id=f"validator_{i}",
            label=f"Val-{i}",
            type="validator",
            x=250 + 100 * random.random() * (0.5 + 0.5 * (angle / 3.14159)),
            y=250 + 100 * random.random() * (0.5 + 0.5 * ((angle + 1.57) / 3.14159)),
            connectivity=random.randint(k, k + 3),
            status=random.choice(["online", "online", "online", "processing"]),
            metrics={
                "stake": random.uniform(1000, 10000),
                "uptime": random.uniform(95, 99.9),
                "validated_blocks": random.randint(100, 10000)
            }
        ))
    
    # Create leaf nodes
    leaf_count = num_nodes - core_count - validator_count
    for i in range(max(0, leaf_count)):
        nodes.append(NetworkNode(
            id=f"leaf_{i}",
            label=f"Leaf-{i}",
            type="leaf",
            x=random.uniform(50, 450),
            y=random.uniform(50, 350),
            connectivity=random.randint(1, k),
            status=random.choice(["online", "online", "offline"]),
            metrics={
                "latency": random.uniform(10, 100),
                "packets": random.randint(1000, 100000)
            }
        ))
    
    # Create links ensuring K-Core property for core nodes
    node_ids = [n.id for n in nodes]
    
    # Connect all core nodes to each other
    for i, node1 in enumerate(nodes[:core_count]):
        for j, node2 in enumerate(nodes[:core_count]):
            if i < j:
                links.append(NetworkLink(
                    source=node1.id,
                    target=node2.id,
                    strength=random.uniform(0.8, 1.0),
                    latency=random.uniform(1, 10)
                ))
    
    # Connect validators to cores and other validators
    for i, val_node in enumerate(nodes[core_count:core_count + validator_count]):
        # Connect to at least k cores
        core_connections = random.sample(range(core_count), min(k, core_count))
        for core_idx in core_connections:
            links.append(NetworkLink(
                source=val_node.id,
                target=nodes[core_idx].id,
                strength=random.uniform(0.6, 0.9),
                latency=random.uniform(5, 30)
            ))
        # Connect to some validators
        other_vals = [j for j in range(validator_count) if j != i]
        if other_vals:
            val_connections = random.sample(other_vals, min(2, len(other_vals)))
            for val_idx in val_connections:
                links.append(NetworkLink(
                    source=val_node.id,
                    target=nodes[core_count + val_idx].id,
                    strength=random.uniform(0.5, 0.8),
                    latency=random.uniform(10, 50)
                ))
    
    # Connect leaf nodes
    leaf_start = core_count + validator_count
    for i, leaf_node in enumerate(nodes[leaf_start:]):
        # Connect to validators
        val_connections = random.sample(range(validator_count), min(2, validator_count))
        for val_idx in val_connections:
            links.append(NetworkLink(
                source=leaf_node.id,
                target=nodes[core_count + val_idx].id,
                strength=random.uniform(0.3, 0.6),
                latency=random.uniform(20, 100)
            ))
    
    return NetworkTopology(nodes=nodes, links=links, k_core_value=k)

@api_router.get("/network/topology")
async def get_network_topology(nodes: int = 20, k_value: int = 3):
    """Get current network topology with K-Core structure"""
    topology = generate_k_core_topology(nodes, k_value)
    return topology.model_dump()

@api_router.get("/network/metrics")
async def get_network_metrics():
    """Get real-time network metrics"""
    return {
        "total_nodes": random.randint(15, 25),
        "core_nodes": random.randint(4, 8),
        "validators": random.randint(6, 12),
        "active_connections": random.randint(50, 150),
        "avg_latency": random.uniform(10, 50),
        "throughput": random.uniform(1000, 5000),
        "k_core_integrity": random.uniform(85, 99),
        "eclipse_resistance": random.uniform(90, 99.9)
    }

# ==================== QUANTUM METRICS ====================

@api_router.get("/quantum/metrics")
async def get_quantum_metrics():
    """Get quantum system metrics"""
    return QuantumMetrics(
        qubits=random.randint(50, 128),
        entanglement_rate=random.uniform(0.85, 0.99),
        coherence_time=random.uniform(100, 500),
        gate_fidelity=random.uniform(0.995, 0.9999),
        error_rate=random.uniform(0.001, 0.01),
        throughput=random.uniform(10000, 50000),
        latency=random.uniform(0.1, 2.0)
    ).model_dump()

@api_router.get("/quantum/history")
async def get_quantum_history(points: int = 50):
    """Get historical quantum metrics"""
    history = []
    base_time = datetime.now(timezone.utc)
    for i in range(points):
        history.append({
            "timestamp": (base_time.timestamp() - (points - i) * 60) * 1000,
            "entanglement": 80 + random.uniform(-10, 15),
            "coherence": 70 + random.uniform(-15, 20),
            "fidelity": 95 + random.uniform(-3, 4),
            "throughput": 30000 + random.uniform(-5000, 10000)
        })
    return history

# ==================== AI/NPC INTEGRATION ====================

@api_router.post("/ai/npc/generate", response_model=NPCResponse)
async def generate_npc_response(request: NPCRequest):
    """Generate NPC dialogue and behavior using AI"""
    try:
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=f"npc_{request.entity_id}",
            system_message=f"""You are an NPC in a game with the following personality: {request.personality}.
            Respond with a JSON object containing:
            - "dialogue": Your spoken response (1-2 sentences)
            - "animation": One of [idle, talking, excited, angry, sad, thinking]
            - "emotion": One of [neutral, happy, angry, sad, surprised, fearful]
            Keep responses brief and in-character."""
        ).with_model("openai", "gpt-5.2")
        
        user_message = UserMessage(text=f"Context: {request.context}\nRespond in character.")
        response = await chat.send_message(user_message)
        
        # Parse the response
        try:
            parsed = json.loads(response)
            return NPCResponse(
                entity_id=request.entity_id,
                dialogue=parsed.get("dialogue", response),
                animation=parsed.get("animation", "idle"),
                emotion=parsed.get("emotion", "neutral")
            )
        except json.JSONDecodeError:
            return NPCResponse(
                entity_id=request.entity_id,
                dialogue=response,
                animation="talking",
                emotion="neutral"
            )
    except Exception as e:
        logging.error(f"AI generation error: {e}")
        return NPCResponse(
            entity_id=request.entity_id,
            dialogue="*The character seems lost in thought*",
            animation="thinking",
            emotion="neutral"
        )

@api_router.post("/ai/chat")
async def ai_chat(message: str, session_id: str = "default", model: str = "gpt-5.2", provider: str = "openai"):
    """General AI chat endpoint"""
    try:
        chat = LlmChat(
            api_key=EMERGENT_KEY,
            session_id=session_id,
            system_message="You are a helpful AI assistant for a game development engine."
        ).with_model(provider, model)
        
        user_message = UserMessage(text=message)
        response = await chat.send_message(user_message)
        return {"response": response, "model": model, "provider": provider}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/ai/models")
async def get_available_models():
    """Get list of available AI models"""
    return {
        "openai": ["gpt-5.2", "gpt-5.1", "gpt-4o", "gpt-4.1"],
        "anthropic": ["claude-sonnet-4-5-20250929", "claude-4-sonnet-20250514"],
        "gemini": ["gemini-3-flash-preview", "gemini-2.5-pro"]
    }

# ==================== ENGINE SETTINGS ====================

@api_router.get("/settings")
async def get_all_settings():
    """Get all engine settings"""
    settings = await db.settings.find({}, {"_id": 0}).to_list(100)
    if not settings:
        # Return default settings
        return {
            "quantum": {
                "superposition_level": "balanced",
                "memory_folding_ratio": "2:1",
                "entanglement_buffer": 25,
                "wasm_thread_allocation": "auto"
            },
            "ai": {
                "neural_upscaling": "performance",
                "npc_cognitive_depth": "thoughtful",
                "procedural_budget_gb": 4,
                "inference_engine": "webllm"
            },
            "networking": {
                "entanglement_distance": 500,
                "pqc_encryption": "medium",
                "sync_mode": "predictive"
            },
            "rendering": {
                "ray_tracing": "quantum",
                "biometric_bloom": True,
                "target_fps": 144
            }
        }
    return {s['category']: s['settings'] for s in settings}

@api_router.post("/settings/{category}")
async def update_settings(category: str, settings: Dict[str, Any]):
    """Update settings for a category"""
    await db.settings.update_one(
        {"category": category},
        {"$set": {"category": category, "settings": settings}},
        upsert=True
    )
    return {"status": "success", "category": category}

# ==================== WEBGPU METRICS ====================

@api_router.get("/webgpu/stats")
async def get_webgpu_stats():
    """Get WebGPU rendering statistics"""
    return {
        "fps": random.randint(58, 144),
        "frame_time": random.uniform(6.5, 16.7),
        "draw_calls": random.randint(100, 500),
        "triangles": random.randint(100000, 500000),
        "gpu_memory_mb": random.randint(500, 2000),
        "shader_compilations": random.randint(0, 5),
        "compute_passes": random.randint(5, 20)
    }

# ==================== WEBSOCKET ====================

@app.websocket("/ws/network")
async def websocket_network_updates(websocket: WebSocket):
    """WebSocket endpoint for real-time network updates"""
    await manager.connect(websocket)
    try:
        while True:
            # Send periodic updates
            topology = generate_k_core_topology(15, 3)
            await websocket.send_json({
                "type": "topology_update",
                "data": topology.model_dump(),
                "timestamp": datetime.now(timezone.utc).isoformat()
            })
            await asyncio.sleep(5)  # Update every 5 seconds
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logging.error(f"WebSocket error: {e}")
        manager.disconnect(websocket)

@app.websocket("/ws/metrics")
async def websocket_metrics(websocket: WebSocket):
    """WebSocket endpoint for real-time metrics"""
    await manager.connect(websocket)
    try:
        while True:
            metrics = {
                "type": "metrics_update",
                "quantum": {
                    "entanglement": random.uniform(80, 95),
                    "coherence": random.uniform(70, 90),
                    "fidelity": random.uniform(95, 99.9)
                },
                "network": {
                    "latency": random.uniform(5, 50),
                    "throughput": random.uniform(1000, 5000),
                    "active_nodes": random.randint(15, 25)
                },
                "webgpu": {
                    "fps": random.randint(58, 144),
                    "triangles": random.randint(100000, 500000),
                    "memory_mb": random.randint(500, 2000)
                },
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
            await websocket.send_json(metrics)
            await asyncio.sleep(1)  # Update every second
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logging.error(f"WebSocket error: {e}")
        manager.disconnect(websocket)

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
