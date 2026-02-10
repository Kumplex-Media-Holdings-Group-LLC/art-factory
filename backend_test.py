#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class QuantumEngineAPITester:
    def __init__(self, base_url="https://crypto-topology.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}" if endpoint else self.base_url
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response keys: {list(response_data.keys()) if isinstance(response_data, dict) else 'Non-dict response'}")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                self.failed_tests.append({
                    'test': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'response': response.text[:200]
                })

            return success, response.json() if success and response.text else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                'test': name,
                'error': str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_network_topology(self):
        """Test network topology generation"""
        success, response = self.run_test(
            "Network Topology", 
            "GET", 
            "network/topology", 
            200,
            params={"nodes": 15, "k_value": 3}
        )
        if success and response:
            print(f"   Generated {len(response.get('nodes', []))} nodes and {len(response.get('links', []))} links")
        return success

    def test_network_metrics(self):
        """Test network metrics"""
        success, response = self.run_test("Network Metrics", "GET", "network/metrics", 200)
        if success and response:
            print(f"   Total nodes: {response.get('total_nodes', 'N/A')}, Latency: {response.get('avg_latency', 'N/A')}ms")
        return success

    def test_quantum_metrics(self):
        """Test quantum metrics"""
        success, response = self.run_test("Quantum Metrics", "GET", "quantum/metrics", 200)
        if success and response:
            print(f"   Qubits: {response.get('qubits', 'N/A')}, Entanglement: {response.get('entanglement_rate', 'N/A')}")
        return success

    def test_quantum_history(self):
        """Test quantum history"""
        return self.run_test("Quantum History", "GET", "quantum/history", 200, params={"points": 10})

    def test_webgpu_stats(self):
        """Test WebGPU stats"""
        success, response = self.run_test("WebGPU Stats", "GET", "webgpu/stats", 200)
        if success and response:
            print(f"   FPS: {response.get('fps', 'N/A')}, Triangles: {response.get('triangles', 'N/A')}")
        return success

    def test_ai_models(self):
        """Test AI models endpoint"""
        success, response = self.run_test("AI Models", "GET", "ai/models", 200)
        if success and response:
            providers = list(response.keys()) if isinstance(response, dict) else []
            print(f"   Available providers: {providers}")
        return success

    def test_ai_chat(self):
        """Test AI chat functionality"""
        return self.run_test(
            "AI Chat", 
            "POST", 
            "ai/chat?message=Hello&model=gpt-5.2&provider=openai", 
            200
        )

    def test_npc_generation(self):
        """Test NPC dialogue generation"""
        npc_data = {
            "entity_id": f"test_npc_{datetime.now().strftime('%H%M%S')}",
            "context": "Player approaches the NPC in a tavern",
            "personality": "Friendly",
            "max_tokens": 100
        }
        success, response = self.run_test("NPC Generation", "POST", "ai/npc/generate", 200, data=npc_data)
        if success and response:
            print(f"   Generated dialogue: {response.get('dialogue', 'N/A')[:50]}...")
        return success

    def test_settings_get(self):
        """Test getting settings"""
        return self.run_test("Get Settings", "GET", "settings", 200)

    def test_settings_update(self):
        """Test updating settings"""
        test_settings = {
            "superposition_level": "balanced",
            "memory_folding_ratio": "2:1",
            "entanglement_buffer": 25
        }
        return self.run_test("Update Settings", "POST", "settings/quantum", 200, data=test_settings)

    def test_status_endpoints(self):
        """Test status check endpoints"""
        # Create status check
        status_data = {"client_name": f"test_client_{datetime.now().strftime('%H%M%S')}"}
        create_success, _ = self.run_test("Create Status", "POST", "status", 200, data=status_data)
        
        # Get status checks
        get_success, _ = self.run_test("Get Status", "GET", "status", 200)
        
        return create_success and get_success

def main():
    print("🚀 Starting Quantum Engine API Tests...")
    print("=" * 60)
    
    tester = QuantumEngineAPITester()
    
    # Run all tests
    test_methods = [
        tester.test_root_endpoint,
        tester.test_network_topology,
        tester.test_network_metrics,
        tester.test_quantum_metrics,
        tester.test_quantum_history,
        tester.test_webgpu_stats,
        tester.test_ai_models,
        tester.test_ai_chat,
        tester.test_npc_generation,
        tester.test_settings_get,
        tester.test_settings_update,
        tester.test_status_endpoints
    ]
    
    for test_method in test_methods:
        try:
            test_method()
        except Exception as e:
            print(f"❌ Test {test_method.__name__} crashed: {e}")
            tester.failed_tests.append({
                'test': test_method.__name__,
                'error': f"Test crashed: {e}"
            })
    
    # Print summary
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.failed_tests:
        print("\n❌ Failed Tests:")
        for failure in tester.failed_tests:
            error_msg = failure.get('error', f"Expected {failure.get('expected')}, got {failure.get('actual')}")
            print(f"  - {failure['test']}: {error_msg}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\n🎯 Success Rate: {success_rate:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())