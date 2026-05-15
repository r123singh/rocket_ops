import { SupervisorAgent } from './agents/SupervisorAgent.js';
import { VoiceAgent } from './agents/VoiceAgent.js';
import { SystemAgent } from './agents/SystemAgent.js';
import eventBus from './eventBus.js';
import { EventTypes } from './eventSchema.js';

export class AgentManager {
  constructor() {
    this.agents = new Map();
    this.isInitialized = false;
    this.eventLog = [];
    
    this.initializeAgents();
  }

  async initializeAgents() {
    try {
      // Create agents
      const supervisor = new SupervisorAgent();
      const voiceAgent = new VoiceAgent();
      const systemAgent = new SystemAgent();
      
      // Register agents
      this.agents.set('supervisor', supervisor);
      this.agents.set('voice-ops', voiceAgent);
      this.agents.set('system-monitor', systemAgent);
      
      // Subscribe to all events for logging
      eventBus.subscribe(Object.values(EventTypes), this.logEvent.bind(this), 'agent-manager');
      
      this.isInitialized = true;
      console.log('Agent Manager initialized with', this.agents.size, 'agents');
    } catch (error) {
      console.error('Error initializing Agent Manager:', error);
      throw error;
    }
  }

  async startAllAgents() {
    if (!this.isInitialized) {
      throw new Error('Agent Manager not initialized');
    }
    
    const startPromises = [];
    for (const [id, agent] of this.agents) {
      startPromises.push(agent.start());
    }
    
    await Promise.all(startPromises);
    console.log('All agents started');
  }

  async stopAllAgents() {
    const stopPromises = [];
    for (const [id, agent] of this.agents) {
      stopPromises.push(agent.stop());
    }
    
    await Promise.all(stopPromises);
    console.log('All agents stopped');
  }

  getAgent(agentId) {
    return this.agents.get(agentId);
  }

  getAllAgents() {
    return Array.from(this.agents.entries()).map(([id, agent]) => ({
      id,
      name: agent.name,
      status: agent.status,
      capabilities: agent.capabilities,
      isActive: agent.isActive
    }));
  }

  getAgentState(agentId) {
    const agent = this.agents.get(agentId);
    if (!agent) return null;
    
    return agent.getState ? agent.getState() : agent.getInfo();
  }

  async sendCommandToAgent(agentId, command, parameters = {}) {
    const agent = this.agents.get(agentId);
    if (!agent) {
      throw new Error(`Agent ${agentId} not found`);
    }
    
    // Send command via event bus
    await eventBus.emit(EventTypes.SUPERVISOR_COMMAND, {
      command,
      targetAgentId: agentId,
      parameters,
      priority: 'normal'
    }, 'agent-manager');
  }

  async simulateVoiceCommand(command) {
    const voiceAgent = this.agents.get('voice-ops');
    if (!voiceAgent) {
      throw new Error('Voice agent not found');
    }
    
    await voiceAgent.simulateVoiceCommand(command);
  }

  getRecentEvents(limit = 50) {
    return eventBus.getRecentEvents(limit);
  }

  getEventsByType(eventType, limit = 50) {
    return eventBus.getEventsByType(eventType, limit);
  }

  getEventsBySource(source, limit = 50) {
    return eventBus.getEventsBySource(source, limit);
  }

  logEvent(event) {
    this.eventLog.push({
      ...event,
      loggedAt: new Date().toISOString()
    });
    
    // Keep only last 1000 events
    if (this.eventLog.length > 1000) {
      this.eventLog = this.eventLog.slice(-1000);
    }
  }

  getEventLog(limit = 100) {
    return this.eventLog.slice(-limit);
  }

  // Get overall system status
  getSystemStatus() {
    const agentStatuses = Array.from(this.agents.entries()).map(([id, agent]) => ({
      id,
      name: agent.name,
      status: agent.status,
      isActive: agent.isActive
    }));
    
    const activeAgents = agentStatuses.filter(agent => agent.isActive).length;
    const totalAgents = agentStatuses.length;
    
    return {
      agents: agentStatuses,
      activeAgents,
      totalAgents,
      isInitialized: this.isInitialized,
      eventLogSize: this.eventLog.length
    };
  }

  // Get mission status from supervisor
  getMissionStatus() {
    const supervisor = this.agents.get('supervisor');
    if (!supervisor) return null;
    
    return supervisor.getState();
  }

  // Get telemetry data from system agent
  getTelemetryData() {
    const systemAgent = this.agents.get('system-monitor');
    if (!systemAgent) return null;
    
    const state = systemAgent.getState();
    return state.telemetryData;
  }

  // Get system status from system agent
  getSystemStatuses() {
    const systemAgent = this.agents.get('system-monitor');
    if (!systemAgent) return null;
    
    const state = systemAgent.getState();
    return state.systems;
  }

  // Get voice agent status
  getVoiceAgentStatus() {
    const voiceAgent = this.agents.get('voice-ops');
    if (!voiceAgent) return null;
    
    return voiceAgent.getState();
  }

  // Clear event log
  clearEventLog() {
    this.eventLog = [];
    eventBus.clearLog();
  }
} 