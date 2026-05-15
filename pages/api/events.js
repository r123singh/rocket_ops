import { AgentManager } from '../../lib/AgentManager.js';

let agentManager = null;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { limit = 50, type, source } = req.query;

    // Initialize agent manager if not already done
    if (!agentManager) {
      agentManager = new AgentManager();
      await agentManager.startAllAgents();
    }

    let events = [];

    if (type) {
      events = agentManager.getEventsByType(type, parseInt(limit));
    } else if (source) {
      events = agentManager.getEventsBySource(source, parseInt(limit));
    } else {
      events = agentManager.getRecentEvents(parseInt(limit));
    }

    res.status(200).json({
      events,
      count: events.length,
      filters: { limit, type, source }
    });
  } catch (error) {
    console.error('Error in events API:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
} 