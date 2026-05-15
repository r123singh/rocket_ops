import { BaseAgent } from './BaseAgent.js';
import eventBus from '../eventBus.js';
import { EventTypes } from '../eventSchema.js';

export class SystemAgent extends BaseAgent {
  constructor() {
    super('system-monitor', 'System Monitor', [
      'telemetry_monitoring',
      'safety_checks',
      'anomaly_detection',
      'system_status'
    ]);
    
    this.systems = new Map();
    this.telemetryData = new Map();
    this.safetyChecks = new Map();
    this.anomalyThresholds = new Map();
    this.monitoringInterval = null;
    
    this.initializeSystems();
    this.setupEventHandlers();
  }

  initializeSystems() {
    // Initialize rocket systems
    const systems = [
      { id: 'propulsion', name: 'Propulsion System', status: 'nominal' },
      { id: 'avionics', name: 'Avionics System', status: 'nominal' },
      { id: 'guidance', name: 'Guidance System', status: 'nominal' },
      { id: 'communications', name: 'Communications System', status: 'nominal' },
      { id: 'life-support', name: 'Life Support System', status: 'nominal' },
      { id: 'power', name: 'Power System', status: 'nominal' },
      { id: 'fuel', name: 'Fuel System', status: 'nominal' },
      { id: 'cooling', name: 'Cooling System', status: 'nominal' }
    ];
    
    systems.forEach(system => {
      this.systems.set(system.id, {
        ...system,
        lastUpdate: new Date().toISOString(),
        alerts: []
      });
    });
    
    // Initialize telemetry data
    this.telemetryData.set('altitude', { value: 0, unit: 'km', timestamp: new Date().toISOString() });
    this.telemetryData.set('velocity', { value: 0, unit: 'km/s', timestamp: new Date().toISOString() });
    this.telemetryData.set('fuel', { value: 100, unit: '%', timestamp: new Date().toISOString() });
    this.telemetryData.set('temperature', { value: 20, unit: '°C', timestamp: new Date().toISOString() });
    this.telemetryData.set('pressure', { value: 101.3, unit: 'kPa', timestamp: new Date().toISOString() });
    
    // Initialize safety checks
    const safetyChecks = [
      { id: 'propulsion-check', name: 'Propulsion Safety Check', systemId: 'propulsion' },
      { id: 'avionics-check', name: 'Avionics Safety Check', systemId: 'avionics' },
      { id: 'guidance-check', name: 'Guidance Safety Check', systemId: 'guidance' },
      { id: 'communications-check', name: 'Communications Safety Check', systemId: 'communications' },
      { id: 'power-check', name: 'Power Safety Check', systemId: 'power' },
      { id: 'fuel-check', name: 'Fuel Safety Check', systemId: 'fuel' }
    ];
    
    safetyChecks.forEach(check => {
      this.safetyChecks.set(check.id, {
        ...check,
        status: 'pending',
        lastCheck: null,
        result: null
      });
    });
    
    // Initialize anomaly thresholds
    this.anomalyThresholds.set('temperature', { min: -50, max: 100, critical: 120 });
    this.anomalyThresholds.set('pressure', { min: 0, max: 200, critical: 250 });
    this.anomalyThresholds.set('fuel', { min: 0, max: 100, critical: 10 });
  }

  setupEventHandlers() {
    // Handle launch events
    this.on(EventTypes.LAUNCH_INITIATED, this.handleLaunchInitiated.bind(this));
    this.on(EventTypes.LAUNCH_COMPLETED, this.handleLaunchCompleted.bind(this));
    this.on(EventTypes.LAUNCH_ABORTED, this.handleLaunchAborted.bind(this));
  }

  async start() {
    await super.start();
    await this.startMonitoring();
  }

  async stop() {
    await super.stop();
    await this.stopMonitoring();
  }

  async startMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }
    
    this.monitoringInterval = setInterval(async () => {
      await this.updateTelemetry();
      await this.performSafetyChecks();
      await this.detectAnomalies();
      await this.updateSystemStatus();
    }, 2000); // Update every 2 seconds
  }

  async stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  async updateTelemetry() {
    // Simulate telemetry updates
    const missionId = this.getCurrentMissionId();
    if (!missionId) return;
    
    // Update telemetry values with realistic simulation
    const altitude = this.telemetryData.get('altitude');
    const velocity = this.telemetryData.get('velocity');
    const fuel = this.telemetryData.get('fuel');
    const temperature = this.telemetryData.get('temperature');
    const pressure = this.telemetryData.get('pressure');
    
    // Simulate launch progression
    if (this.isLaunchInProgress()) {
      altitude.value += Math.random() * 0.1;
      velocity.value += Math.random() * 0.05;
      fuel.value -= Math.random() * 0.1;
      temperature.value += Math.random() * 2 - 1;
      pressure.value += Math.random() * 0.5 - 0.25;
    }
    
    // Update timestamps
    const timestamp = new Date().toISOString();
    altitude.timestamp = timestamp;
    velocity.timestamp = timestamp;
    fuel.timestamp = timestamp;
    temperature.timestamp = timestamp;
    pressure.timestamp = timestamp;
    
    // Emit telemetry update
    await eventBus.emit(EventTypes.TELEMETRY_UPDATE, {
      missionId,
      timestamp,
      altitude: altitude.value,
      velocity: velocity.value,
      fuel: fuel.value,
      temperature: temperature.value,
      pressure: pressure.value
    }, this.id);
  }

  async performSafetyChecks() {
    for (const [checkId, check] of this.safetyChecks) {
      const system = this.systems.get(check.systemId);
      if (!system) continue;
      
      // Simulate safety check
      const isPassed = Math.random() > 0.05; // 95% pass rate
      const timestamp = new Date().toISOString();
      
      check.status = isPassed ? 'passed' : 'failed';
      check.lastCheck = timestamp;
      check.result = isPassed ? 'All systems nominal' : 'Anomaly detected';
      
      if (isPassed) {
        await eventBus.emit(EventTypes.SAFETY_CHECK_PASSED, {
          checkId,
          systemId: check.systemId,
          timestamp,
          details: check.result
        }, this.id);
      } else {
        await eventBus.emit(EventTypes.SAFETY_CHECK_FAILED, {
          checkId,
          systemId: check.systemId,
          reason: check.result,
          timestamp,
          details: 'Safety check failed'
        }, this.id);
      }
    }
  }

  async detectAnomalies() {
    for (const [metric, data] of this.telemetryData) {
      const thresholds = this.anomalyThresholds.get(metric);
      if (!thresholds) continue;
      
      const value = data.value;
      let severity = null;
      let description = null;
      
      if (value < thresholds.min || value > thresholds.max) {
        severity = value < thresholds.min || value > thresholds.critical ? 'critical' : 'warning';
        description = `${metric} value ${value} is outside normal range (${thresholds.min}-${thresholds.max})`;
        
        await eventBus.emit(EventTypes.ANOMALY_DETECTED, {
          anomalyId: crypto.randomUUID(),
          severity,
          description,
          systemId: metric,
          recommendations: severity === 'critical' ? 'Immediate attention required' : 'Monitor closely'
        }, this.id);
      }
    }
  }

  async updateSystemStatus() {
    for (const [systemId, system] of this.systems) {
      // Simulate system status changes
      const statusChange = Math.random() > 0.98; // 2% chance of status change
      if (statusChange) {
        const statuses = ['nominal', 'warning', 'critical'];
        const currentIndex = statuses.indexOf(system.status);
        const newIndex = (currentIndex + 1) % statuses.length;
        system.status = statuses[newIndex];
        system.lastUpdate = new Date().toISOString();
        
        // Add alert if status is not nominal
        if (system.status !== 'nominal') {
          system.alerts.push({
            id: crypto.randomUUID(),
            severity: system.status,
            message: `${system.name} status changed to ${system.status}`,
            timestamp: new Date().toISOString()
          });
        }
      }
      
      // Emit system status update
      await eventBus.emit(EventTypes.SYSTEM_STATUS_UPDATE, {
        systemId,
        status: system.status,
        timestamp: new Date().toISOString(),
        details: {
          name: system.name,
          lastUpdate: system.lastUpdate
        },
        alerts: system.alerts
      }, this.id);
    }
  }

  async handleLaunchInitiated(event) {
    const { missionId } = event.payload;
    await this.logActivity('launch_initiated', { missionId });
    
    // Reset telemetry for new mission
    this.resetTelemetry();
  }

  async handleLaunchCompleted(event) {
    const { missionId } = event.payload;
    await this.logActivity('launch_completed', { missionId });
    
    // Stop monitoring after launch completion
    await this.stopMonitoring();
  }

  async handleLaunchAborted(event) {
    const { missionId } = event.payload;
    await this.logActivity('launch_aborted', { missionId });
    
    // Stop monitoring after launch abort
    await this.stopMonitoring();
  }

  resetTelemetry() {
    this.telemetryData.set('altitude', { value: 0, unit: 'km', timestamp: new Date().toISOString() });
    this.telemetryData.set('velocity', { value: 0, unit: 'km/s', timestamp: new Date().toISOString() });
    this.telemetryData.set('fuel', { value: 100, unit: '%', timestamp: new Date().toISOString() });
    this.telemetryData.set('temperature', { value: 20, unit: '°C', timestamp: new Date().toISOString() });
    this.telemetryData.set('pressure', { value: 101.3, unit: 'kPa', timestamp: new Date().toISOString() });
  }

  isLaunchInProgress() {
    // Check if launch is in progress by looking at recent events
    const recentLaunchEvents = eventBus.getEventsByType(EventTypes.LAUNCH_INITIATED, 1);
    const recentAbortEvents = eventBus.getEventsByType(EventTypes.LAUNCH_ABORTED, 1);
    const recentCompleteEvents = eventBus.getEventsByType(EventTypes.LAUNCH_COMPLETED, 1);
    
    if (recentLaunchEvents.length === 0) return false;
    
    const launchTime = new Date(recentLaunchEvents[0].timestamp);
    const abortTime = recentAbortEvents.length > 0 ? new Date(recentAbortEvents[0].timestamp) : null;
    const completeTime = recentCompleteEvents.length > 0 ? new Date(recentCompleteEvents[0].timestamp) : null;
    
    return !abortTime && !completeTime;
  }

  getCurrentMissionId() {
    const recentLaunchEvents = eventBus.getEventsByType(EventTypes.LAUNCH_INITIATED, 1);
    return recentLaunchEvents.length > 0 ? recentLaunchEvents[0].payload.missionId : null;
  }

  // Get system agent state
  getState() {
    return {
      systems: Array.from(this.systems.entries()),
      telemetryData: Array.from(this.telemetryData.entries()),
      safetyChecks: Array.from(this.safetyChecks.entries()),
      isMonitoring: this.monitoringInterval !== null,
      status: this.status
    };
  }
} 