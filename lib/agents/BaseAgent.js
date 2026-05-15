import eventBus from '../eventBus.js';
import { EventTypes } from '../eventSchema.js';

export class BaseAgent {
  constructor(id, name, capabilities = []) {
    this.id = id;
    this.name = name;
    this.capabilities = capabilities;
    this.status = 'idle';
    this.currentTask = null;
    this.isActive = false;
    this.eventHandlers = new Map();
    
    // Register with event bus
    this.registerWithEventBus();
  }

  // Register agent with event bus
  registerWithEventBus() {
    // Subscribe to agent-specific events
    eventBus.subscribe([
      EventTypes.SUPERVISOR_COMMAND,
      EventTypes.AGENT_COMMUNICATION
    ], this.handleEvent.bind(this), this.id);
    
    // Publish agent status update
    this.updateStatus('initialized');
  }

  // Handle incoming events
  async handleEvent(event) {
    try {
      // Check if this event is for this agent
      if (event.type === EventTypes.SUPERVISOR_COMMAND && 
          event.payload.targetAgentId && 
          event.payload.targetAgentId !== this.id) {
        return;
      }
      
      if (event.type === EventTypes.AGENT_COMMUNICATION && 
          event.payload.toAgentId && 
          event.payload.toAgentId !== this.id) {
        return;
      }

      // Call specific handler if exists
      const handler = this.eventHandlers.get(event.type);
      if (handler) {
        await handler.call(this, event);
      } else {
        await this.onEvent(event);
      }
    } catch (error) {
      console.error(`Error handling event in ${this.name}:`, error);
      await eventBus.emit(EventTypes.ERROR_OCCURRED, {
        errorId: crypto.randomUUID(),
        error: error.message,
        source: this.id,
        context: { eventType: event.type, agentId: this.id }
      }, this.id);
    }
  }

  // Override this method in subclasses
  async onEvent(event) {
    console.log(`${this.name} received event:`, event.type);
  }

  // Register event handler
  on(eventType, handler) {
    this.eventHandlers.set(eventType, handler);
  }

  // Update agent status
  async updateStatus(status, currentTask = null) {
    this.status = status;
    this.currentTask = currentTask;
    
    await eventBus.emit(EventTypes.AGENT_STATUS_UPDATE, {
      agentId: this.id,
      status: this.status,
      timestamp: new Date().toISOString(),
      capabilities: this.capabilities,
      currentTask: this.currentTask
    }, this.id);
  }

  // Send message to another agent
  async sendMessage(toAgentId, message, priority = 'normal') {
    await eventBus.emit(EventTypes.AGENT_COMMUNICATION, {
      fromAgentId: this.id,
      toAgentId,
      message,
      timestamp: new Date().toISOString(),
      priority
    }, this.id);
  }

  // Start the agent
  async start() {
    this.isActive = true;
    await this.updateStatus('active');
    console.log(`${this.name} started`);
  }

  // Stop the agent
  async stop() {
    this.isActive = false;
    await this.updateStatus('stopped');
    console.log(`${this.name} stopped`);
  }

  // Get agent info
  getInfo() {
    return {
      id: this.id,
      name: this.name,
      status: this.status,
      capabilities: this.capabilities,
      currentTask: this.currentTask,
      isActive: this.isActive
    };
  }

  // Log activity
  async logActivity(activity, details = {}) {
    await eventBus.emit(EventTypes.EVENT_LOGGED, {
      eventId: crypto.randomUUID(),
      eventType: 'agent_activity',
      timestamp: new Date().toISOString(),
      source: this.id,
      payload: {
        activity,
        details,
        agentId: this.id,
        agentName: this.name
      }
    }, this.id);
  }
} 