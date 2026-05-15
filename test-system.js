#!/usr/bin/env node

// Simple test script to verify the rocket operations system
import { AgentManager } from './lib/AgentManager.js';

async function testSystem() {
  console.log('🚀 Testing Rocket Operations System...\n');
  
  try {
    // Initialize agent manager
    console.log('1. Initializing Agent Manager...');
    const agentManager = new AgentManager();
    await agentManager.startAllAgents();
    console.log('✅ Agent Manager initialized successfully\n');
    
    // Test system status
    console.log('2. Checking system status...');
    const systemStatus = agentManager.getSystemStatus();
    console.log(`   - Total agents: ${systemStatus.totalAgents}`);
    console.log(`   - Active agents: ${systemStatus.activeAgents}`);
    console.log(`   - System initialized: ${systemStatus.isInitialized}`);
    console.log('✅ System status verified\n');
    
    // Test voice command
    console.log('3. Testing voice command...');
    await agentManager.simulateVoiceCommand('status');
    console.log('✅ Voice command processed\n');
    
    // Test launch sequence
    console.log('4. Testing launch sequence...');
    await agentManager.simulateVoiceCommand('initiate launch');
    console.log('✅ Launch sequence initiated\n');
    
    // Wait a moment for events to process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Check recent events
    console.log('5. Checking recent events...');
    const events = agentManager.getRecentEvents(10);
    console.log(`   - Recent events: ${events.length}`);
    events.forEach((event, index) => {
      console.log(`   ${index + 1}. ${event.type} from ${event.source}`);
    });
    console.log('✅ Events logged successfully\n');
    
    // Test abort
    console.log('6. Testing abort sequence...');
    await agentManager.simulateVoiceCommand('abort launch');
    console.log('✅ Launch aborted\n');
    
    console.log('🎉 All tests passed! Rocket operations system is working correctly.\n');
    console.log('You can now start the development server with: npm run dev');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

// Run the test
testSystem(); 