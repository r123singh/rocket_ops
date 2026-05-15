import { BaseAgent } from './BaseAgent.js';
import eventBus from '../eventBus.js';
import { EventTypes } from '../eventSchema.js';

export class SupervisorAgent extends BaseAgent {
  constructor() {
    super('supervisor', 'Mission Supervisor', [
      'launch_control',
      'agent_coordination',
      'safety_monitoring',
      'mission_planning'
    ]);
    
    this.missionStatus = 'standby';
    this.currentMission = null;
    this.registeredAgents = new Map();
    this.launchSequence = [];
    this.countdownInterval = null;
    
    this.setupEventHandlers();
  }

  setupEventHandlers() {
    // Handle agent status updates
    this.on(EventTypes.AGENT_STATUS_UPDATE, this.handleAgentStatusUpdate.bind(this));
    
    // Handle system status updates
    this.on(EventTypes.SYSTEM_STATUS_UPDATE, this.handleSystemStatusUpdate.bind(this));
    
    // Handle voice commands
    this.on(EventTypes.VOICE_COMMAND_RECEIVED, this.handleVoiceCommand.bind(this));
    
    // Handle anomalies
    this.on(EventTypes.ANOMALY_DETECTED, this.handleAnomaly.bind(this));
    
    // Handle safety checks
    this.on(EventTypes.SAFETY_CHECK_FAILED, this.handleSafetyCheckFailed.bind(this));
    
    // Handle telemetry updates
    this.on(EventTypes.TELEMETRY_UPDATE, this.handleTelemetryUpdate.bind(this));
  }

  async handleAgentStatusUpdate(event) {
    const { agentId, status, capabilities, currentTask } = event.payload;
    
    // Update agent registry
    this.registeredAgents.set(agentId, {
      status,
      capabilities,
      currentTask,
      lastUpdate: new Date().toISOString()
    });
    
    await this.logActivity('agent_status_update', { agentId, status });
  }

  async handleSystemStatusUpdate(event) {
    const { systemId, status, alerts } = event.payload;
    
    // Check for critical alerts
    if (alerts && alerts.some(alert => alert.severity === 'critical')) {
      await this.handleCriticalAlert(systemId, alerts);
    }
    
    await this.logActivity('system_status_update', { systemId, status });
  }

  async handleVoiceCommand(event) {
    const { command, confidence } = event.payload;
    
    // Process voice commands
    const response = await this.processVoiceCommand(command);
    
    // Send response back to voice agent
    await eventBus.emit(EventTypes.VOICE_RESPONSE_GENERATED, {
      response,
      timestamp: new Date().toISOString(),
      commandId: event.id
    }, this.id);
  }

  async processVoiceCommand(command) {
    const lowerCommand = command.toLowerCase();
    
    if (lowerCommand.includes('initiate launch') || lowerCommand.includes('start launch')) {
      return await this.initiateLaunch();
    } else if (lowerCommand.includes('abort') || lowerCommand.includes('stop launch')) {
      return await this.abortLaunch();
    } else if (lowerCommand.includes('status') || lowerCommand.includes('report')) {
      return await this.getMissionStatus();
    } else if (lowerCommand.includes('countdown')) {
      return await this.getCountdownStatus();
    } else {
      return `Command not recognized: "${command}". Available commands: initiate launch, abort launch, status, countdown`;
    }
  }

  async initiateLaunch() {
    if (this.missionStatus === 'launching' || this.missionStatus === 'launched') {
      return 'Launch already in progress or completed.';
    }
    
    // Create new mission
    this.currentMission = {
      id: crypto.randomUUID(),
      startTime: new Date().toISOString(),
      status: 'preparing'
    };
    
    this.missionStatus = 'launching';
    
    // Start launch sequence
    await eventBus.emit(EventTypes.LAUNCH_INITIATED, {
      missionId: this.currentMission.id,
      launchTime: new Date().toISOString(),
      description: 'Mission launch initiated by supervisor'
    }, this.id);
    
    await this.logActivity('launch_initiated', { missionId: this.currentMission.id });
    
    // Start countdown
    await this.startCountdown();
    
    return 'Launch sequence initiated. Starting countdown...';
  }

  async startCountdown() {
    const countdownDuration = 60; // 60 seconds countdown
    let timeRemaining = countdownDuration;
    
    await eventBus.emit(EventTypes.LAUNCH_COUNTDOWN_STARTED, {
      missionId: this.currentMission.id,
      countdownDuration,
      description: 'Launch countdown started'
    }, this.id);
    
    this.countdownInterval = setInterval(async () => {
      timeRemaining--;
      
      await eventBus.emit(EventTypes.LAUNCH_COUNTDOWN_TICK, {
        missionId: this.currentMission.id,
        timeRemaining,
        description: `T-minus ${timeRemaining} seconds`
      }, this.id);
      
      // Send voice announcement for key milestones
      if (timeRemaining === 30 || timeRemaining === 10 || timeRemaining <= 5) {
        await eventBus.emit(EventTypes.VOICE_ANNOUNCEMENT, {
          message: `T-minus ${timeRemaining} seconds`,
          priority: timeRemaining <= 10 ? 'high' : 'normal',
          targetAudience: 'all'
        }, this.id);
      }
      
      if (timeRemaining <= 0) {
        clearInterval(this.countdownInterval);
        await this.completeLaunch();
      }
    }, 1000);
  }

  async completeLaunch() {
    this.missionStatus = 'launched';
    this.currentMission.status = 'launched';
    this.currentMission.endTime = new Date().toISOString();
    
    await eventBus.emit(EventTypes.LAUNCH_COMPLETED, {
      missionId: this.currentMission.id,
      status: 'success',
      description: 'Launch sequence completed successfully',
      telemetry: {
        altitude: 0,
        velocity: 0,
        timestamp: new Date().toISOString()
      }
    }, this.id);
    
    await eventBus.emit(EventTypes.VOICE_ANNOUNCEMENT, {
      message: 'Liftoff! Launch sequence completed successfully.',
      priority: 'high',
      targetAudience: 'all'
    }, this.id);
    
    await this.logActivity('launch_completed', { missionId: this.currentMission.id });
  }

  async abortLaunch() {
    if (this.missionStatus !== 'launching') {
      return 'No launch in progress to abort.';
    }
    
    // Clear countdown
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
    
    this.missionStatus = 'aborted';
    this.currentMission.status = 'aborted';
    this.currentMission.endTime = new Date().toISOString();
    
    await eventBus.emit(EventTypes.LAUNCH_ABORTED, {
      missionId: this.currentMission.id,
      reason: 'Manual abort by supervisor',
      description: 'Launch aborted by supervisor command'
    }, this.id);
    
    await eventBus.emit(EventTypes.VOICE_ANNOUNCEMENT, {
      message: 'Launch aborted. All systems returning to standby.',
      priority: 'high',
      targetAudience: 'all'
    }, this.id);
    
    await this.logActivity('launch_aborted', { missionId: this.currentMission.id });
    
    return 'Launch aborted. All systems returning to standby.';
  }

  async handleCriticalAlert(systemId, alerts) {
    // Automatically abort launch on critical alerts
    if (this.missionStatus === 'launching') {
      await this.abortLaunch();
    }
    
    await eventBus.emit(EventTypes.VOICE_ANNOUNCEMENT, {
      message: `Critical alert in ${systemId}. Immediate attention required.`,
      priority: 'critical',
      targetAudience: 'all'
    }, this.id);
  }

  async handleAnomaly(event) {
    const { anomalyId, severity, description, systemId } = event.payload;
    
    await this.logActivity('anomaly_detected', { anomalyId, severity, systemId });
    
    if (severity === 'critical') {
      await this.handleCriticalAlert(systemId, [{ severity, description }]);
    }
  }

  async handleSafetyCheckFailed(event) {
    const { checkId, systemId, reason } = event.payload;
    
    // Abort launch if safety check fails
    if (this.missionStatus === 'launching') {
      await this.abortLaunch();
    }
    
    await eventBus.emit(EventTypes.VOICE_ANNOUNCEMENT, {
      message: `Safety check failed in ${systemId}: ${reason}`,
      priority: 'high',
      targetAudience: 'all'
    }, this.id);
  }

  async handleTelemetryUpdate(event) {
    const { missionId, altitude, velocity, fuel } = event.payload;
    
    // Update mission telemetry
    if (this.currentMission && this.currentMission.id === missionId) {
      this.currentMission.telemetry = {
        altitude: altitude || 0,
        velocity: velocity || 0,
        fuel: fuel || 100,
        timestamp: new Date().toISOString()
      };
    }
  }

  async getMissionStatus() {
    const agentStatus = Array.from(this.registeredAgents.entries())
      .map(([id, info]) => `${info.status || 'unknown'}`)
      .join(', ');
    
    return `Mission Status: ${this.missionStatus}. Agent Status: ${agentStatus}.`;
  }

  async getCountdownStatus() {
    if (this.missionStatus !== 'launching') {
      return 'No countdown in progress.';
    }
    
    const recentCountdownEvents = eventBus.getEventsByType(EventTypes.LAUNCH_COUNTDOWN_TICK, 1);
    const lastTick = recentCountdownEvents[0];
    
    if (lastTick) {
      return `T-minus ${lastTick.payload.timeRemaining} seconds`;
    } else {
      return 'Countdown status unavailable.';
    }
  }

  // Get supervisor state
  getState() {
    return {
      missionStatus: this.missionStatus,
      currentMission: this.currentMission,
      registeredAgents: Array.from(this.registeredAgents.entries()),
      isActive: this.isActive
    };
  }
} 