import { AgentManager } from '../../lib/AgentManager.js';

let agentManager = null;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Initialize agent manager if not already done
    if (!agentManager) {
      agentManager = new AgentManager();
      await agentManager.startAllAgents();
    }

    const systemStatus = agentManager.getSystemStatus();
    const missionStatus = agentManager.getMissionStatus();
    const telemetryData = agentManager.getTelemetryData();
    const systemStatuses = agentManager.getSystemStatuses();
    const voiceAgentStatus = agentManager.getVoiceAgentStatus();
    const recentEvents = agentManager.getRecentEvents(50);

    res.status(200).json({
      systemStatus,
      missionStatus,
      telemetryData: telemetryData ? Array.from(telemetryData.entries()) : [],
      systemStatuses: systemStatuses ? Array.from(systemStatuses.entries()) : [],
      voiceAgentStatus,
      recentEvents
    });
  } catch (error) {
    console.error('Error in agent-status API:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
} 