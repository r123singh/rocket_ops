import { AgentManager } from '../../lib/AgentManager.js';

let agentManager = null;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { command } = req.body;

    if (!command || typeof command !== 'string') {
      return res.status(400).json({ error: 'Command is required and must be a string' });
    }

    // Initialize agent manager if not already done
    if (!agentManager) {
      agentManager = new AgentManager();
      await agentManager.startAllAgents();
    }

    // Send voice command to the system
    await agentManager.simulateVoiceCommand(command);

    // Get updated status after command
    const systemStatus = agentManager.getSystemStatus();
    const missionStatus = agentManager.getMissionStatus();
    const recentEvents = agentManager.getRecentEvents(10);

    res.status(200).json({
      success: true,
      command,
      systemStatus,
      missionStatus,
      recentEvents
    });
  } catch (error) {
    console.error('Error in voice-command API:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
} 