// Shared event schema for agent communication
export const EventTypes = {
  // Launch sequence events
  LAUNCH_INITIATED: 'launch_initiated',
  LAUNCH_COUNTDOWN_STARTED: 'launch_countdown_started',
  LAUNCH_COUNTDOWN_TICK: 'launch_countdown_tick',
  LAUNCH_ABORTED: 'launch_aborted',
  LAUNCH_COMPLETED: 'launch_completed',
  
  // System status events
  SYSTEM_STATUS_UPDATE: 'system_status_update',
  TELEMETRY_UPDATE: 'telemetry_update',
  ANOMALY_DETECTED: 'anomaly_detected',
  SAFETY_CHECK_PASSED: 'safety_check_passed',
  SAFETY_CHECK_FAILED: 'safety_check_failed',
  
  // Voice operations events
  VOICE_COMMAND_RECEIVED: 'voice_command_received',
  VOICE_RESPONSE_GENERATED: 'voice_response_generated',
  VOICE_ANNOUNCEMENT: 'voice_announcement',
  
  // Agent coordination events
  AGENT_STATUS_UPDATE: 'agent_status_update',
  AGENT_COMMUNICATION: 'agent_communication',
  SUPERVISOR_COMMAND: 'supervisor_command',
  
  // Logging events
  EVENT_LOGGED: 'event_logged',
  ERROR_OCCURRED: 'error_occurred'
};

export const createEvent = (type, payload, source, timestamp = new Date().toISOString()) => ({
  id: crypto.randomUUID(),
  type,
  payload,
  source,
  timestamp,
  version: '1.0'
});

export const EventSchema = {
  // Launch sequence events
  [EventTypes.LAUNCH_INITIATED]: {
    required: ['missionId', 'launchTime'],
    optional: ['description']
  },
  [EventTypes.LAUNCH_COUNTDOWN_STARTED]: {
    required: ['missionId', 'countdownDuration'],
    optional: ['description']
  },
  [EventTypes.LAUNCH_COUNTDOWN_TICK]: {
    required: ['missionId', 'timeRemaining'],
    optional: ['description']
  },
  [EventTypes.LAUNCH_ABORTED]: {
    required: ['missionId', 'reason'],
    optional: ['description']
  },
  [EventTypes.LAUNCH_COMPLETED]: {
    required: ['missionId', 'status'],
    optional: ['description', 'telemetry']
  },
  
  // System status events
  [EventTypes.SYSTEM_STATUS_UPDATE]: {
    required: ['systemId', 'status', 'timestamp'],
    optional: ['details', 'alerts']
  },
  [EventTypes.TELEMETRY_UPDATE]: {
    required: ['missionId', 'timestamp'],
    optional: ['altitude', 'velocity', 'fuel', 'temperature', 'pressure']
  },
  [EventTypes.ANOMALY_DETECTED]: {
    required: ['anomalyId', 'severity', 'description'],
    optional: ['systemId', 'recommendations']
  },
  [EventTypes.SAFETY_CHECK_PASSED]: {
    required: ['checkId', 'systemId'],
    optional: ['details']
  },
  [EventTypes.SAFETY_CHECK_FAILED]: {
    required: ['checkId', 'systemId', 'reason'],
    optional: ['details', 'recommendations']
  },
  
  // Voice operations events
  [EventTypes.VOICE_COMMAND_RECEIVED]: {
    required: ['command', 'timestamp'],
    optional: ['confidence', 'userId']
  },
  [EventTypes.VOICE_RESPONSE_GENERATED]: {
    required: ['response', 'timestamp'],
    optional: ['commandId', 'userId']
  },
  [EventTypes.VOICE_ANNOUNCEMENT]: {
    required: ['message', 'priority'],
    optional: ['timestamp', 'targetAudience']
  },
  
  // Agent coordination events
  [EventTypes.AGENT_STATUS_UPDATE]: {
    required: ['agentId', 'status', 'timestamp'],
    optional: ['capabilities', 'currentTask']
  },
  [EventTypes.AGENT_COMMUNICATION]: {
    required: ['fromAgentId', 'toAgentId', 'message'],
    optional: ['timestamp', 'priority']
  },
  [EventTypes.SUPERVISOR_COMMAND]: {
    required: ['command', 'targetAgentId'],
    optional: ['parameters', 'priority']
  },
  
  // Logging events
  [EventTypes.EVENT_LOGGED]: {
    required: ['eventId', 'eventType', 'timestamp'],
    optional: ['source', 'payload']
  },
  [EventTypes.ERROR_OCCURRED]: {
    required: ['errorId', 'error', 'timestamp'],
    optional: ['source', 'stack', 'context']
  }
};

export const validateEvent = (event) => {
  const schema = EventSchema[event.type];
  if (!schema) {
    throw new Error(`Unknown event type: ${event.type}`);
  }
  
  const missingRequired = schema.required.filter(field => !event.payload[field]);
  if (missingRequired.length > 0) {
    throw new Error(`Missing required fields for ${event.type}: ${missingRequired.join(', ')}`);
  }
  
  return true;
}; 