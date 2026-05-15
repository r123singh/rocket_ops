import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Rocket, 
  Mic, 
  MicOff, 
  Play, 
  Square, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  BarChart3,
  Radio,
  Settings,
  Zap,
  Thermometer,
  Gauge,
  Fuel
} from 'lucide-react';

// Import agent system (will be loaded dynamically)
let AgentManager = null;
let agentManager = null;

export default function RocketControlRoom() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState({});
  const [missionStatus, setMissionStatus] = useState({});
  const [telemetryData, setTelemetryData] = useState({});
  const [systemStatuses, setSystemStatuses] = useState([]);
  const [voiceAgentStatus, setVoiceAgentStatus] = useState({});
  const [recentEvents, setRecentEvents] = useState([]);
  const [voiceCommand, setVoiceCommand] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [agents, setAgents] = useState([]);
  
  const updateInterval = useRef(null);
  const voiceInputRef = useRef(null);

  useEffect(() => {
    initializeSystem();
    return () => {
      if (updateInterval.current) {
        clearInterval(updateInterval.current);
      }
    };
  }, []);

  const initializeSystem = async () => {
    try {
      setIsLoading(true);
      
      // Dynamically import the agent system
      const { AgentManager: AM } = await import('../lib/AgentManager.js');
      AgentManager = AM;
      
      // Initialize agent manager
      agentManager = new AgentManager();
      await agentManager.startAllAgents();
      
      setIsInitialized(true);
      setIsLoading(false);
      
      // Start update interval
      updateInterval.current = setInterval(updateSystemData, 1000);
      
      console.log('Rocket Control Room initialized');
    } catch (error) {
      console.error('Error initializing system:', error);
      setIsLoading(false);
    }
  };

  const updateSystemData = () => {
    if (!agentManager) return;
    
    try {
      // Update system status
      const status = agentManager.getSystemStatus();
      setSystemStatus(status);
      setAgents(status.agents || []);
      
      // Update mission status
      const mission = agentManager.getMissionStatus();
      setMissionStatus(mission || {});
      
      // Update telemetry data
      const telemetry = agentManager.getTelemetryData();
      setTelemetryData(telemetry || {});
      
      // Update system statuses
      const systems = agentManager.getSystemStatuses();
      setSystemStatuses(systems ? Array.from(systems.entries()) : []);
      
      // Update voice agent status
      const voiceStatus = agentManager.getVoiceAgentStatus();
      setVoiceAgentStatus(voiceStatus || {});
      
      // Update recent events
      const events = agentManager.getRecentEvents(20);
      setRecentEvents(events || []);
      
      // Update countdown
      updateCountdown();
    } catch (error) {
      console.error('Error updating system data:', error);
    }
  };

  const updateCountdown = () => {
    const countdownEvents = agentManager.getEventsByType('launch_countdown_tick', 1);
    if (countdownEvents.length > 0) {
      setCountdown(countdownEvents[0].payload.timeRemaining);
    } else {
      setCountdown(null);
    }
  };

  const handleLaunchInitiate = async () => {
    if (!agentManager) return;
    
    try {
      await agentManager.simulateVoiceCommand('initiate launch');
    } catch (error) {
      console.error('Error initiating launch:', error);
    }
  };

  const handleLaunchAbort = async () => {
    if (!agentManager) return;
    
    try {
      await agentManager.simulateVoiceCommand('abort launch');
    } catch (error) {
      console.error('Error aborting launch:', error);
    }
  };

  const handleVoiceCommandSubmit = async (e) => {
    e.preventDefault();
    if (!voiceCommand.trim() || !agentManager) return;
    
    try {
      await agentManager.simulateVoiceCommand(voiceCommand);
      setVoiceCommand('');
    } catch (error) {
      console.error('Error sending voice command:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'nominal':
      case 'active':
      case 'passed':
        return 'text-green-500';
      case 'warning':
        return 'text-yellow-500';
      case 'critical':
      case 'failed':
        return 'text-red-500';
      default:
        return 'text-gray-400';
    }
  };

  const getMissionStatusClass = (status) => {
    switch (status) {
      case 'launching':
        return 'mission-launching';
      case 'launched':
        return 'mission-launched';
      case 'aborted':
        return 'mission-aborted';
      default:
        return 'status-standby';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center animated-bg">
        <div className="text-center">
          <div className="loading mb-4"></div>
          <h2 className="text-2xl font-display text-blue-400 mb-2">Initializing Rocket Control Room</h2>
          <p className="text-gray-400">Starting multi-agent system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-bg p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-display font-bold text-blue-400 mb-2">
            🚀 Rocket Operations Control Center
          </h1>
          <p className="text-gray-400 font-mono">
            Event-Driven Multi-Agent System
          </p>
        </motion.div>

        {/* Mission Status Panel */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="control-panel p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-display font-bold text-blue-400">
              <Rocket className="inline mr-2" />
              Mission Status
            </h2>
            <div className="flex space-x-2">
              <button
                onClick={handleLaunchInitiate}
                disabled={missionStatus.missionStatus === 'launching'}
                className="btn-primary flex items-center"
              >
                <Play className="mr-2" size={16} />
                Initiate Launch
              </button>
              <button
                onClick={handleLaunchAbort}
                disabled={missionStatus.missionStatus !== 'launching'}
                className="btn-danger flex items-center"
              >
                <Square className="mr-2" size={16} />
                Abort Launch
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className={`text-3xl font-display font-bold mb-2 ${getMissionStatusClass(missionStatus.missionStatus)}`}>
                {missionStatus.missionStatus?.toUpperCase() || 'STANDBY'}
              </div>
              <p className="text-gray-400 text-sm">Mission Status</p>
            </div>

            {countdown !== null && (
              <div className="text-center">
                <div className="countdown">
                  T-{countdown.toString().padStart(2, '0')}
                </div>
                <p className="text-gray-400 text-sm">Countdown</p>
              </div>
            )}

            <div className="text-center">
              <div className="text-2xl font-display font-bold text-blue-400">
                {agents.filter(a => a.isActive).length}/{agents.length}
              </div>
              <p className="text-gray-400 text-sm">Active Agents</p>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Telemetry Panel */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="control-panel p-6"
          >
            <h3 className="text-xl font-display font-bold text-blue-400 mb-4 flex items-center">
              <BarChart3 className="mr-2" />
              Telemetry Data
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {Array.from(telemetryData.entries()).map(([key, data]) => (
                <div key={key} className="text-center p-3 bg-gray-800 rounded-lg">
                  <div className="text-sm text-gray-400 mb-1">{key.toUpperCase()}</div>
                  <div className="telemetry-value text-2xl">
                    {data.value?.toFixed(2) || '0.00'}
                  </div>
                  <div className="telemetry-unit">{data.unit}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* System Status Panel */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="control-panel p-6"
          >
            <h3 className="text-xl font-display font-bold text-blue-400 mb-4 flex items-center">
              <Activity className="mr-2" />
              System Status
            </h3>
            <div className="space-y-2">
              {systemStatuses.map(([id, system]) => (
                <div key={id} className="flex items-center justify-between p-2 bg-gray-800 rounded">
                  <div className="flex items-center">
                    {system.status === 'nominal' && <CheckCircle className="mr-2 text-green-500" size={16} />}
                    {system.status === 'warning' && <AlertTriangle className="mr-2 text-yellow-500" size={16} />}
                    {system.status === 'critical' && <AlertTriangle className="mr-2 text-red-500" size={16} />}
                    <span className="text-sm">{system.name}</span>
                  </div>
                  <span className={`text-sm font-mono ${getStatusColor(system.status)}`}>
                    {system.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Voice Interface */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="voice-interface"
          >
            <h3 className="text-xl font-display font-bold text-blue-400 mb-4 flex items-center">
              <Radio className="mr-2" />
              Voice Operations
            </h3>
            
            <div className="mb-4">
              <div className="flex items-center mb-2">
                <div className={`w-3 h-3 rounded-full mr-2 ${voiceAgentStatus.isListening ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
                <span className="text-sm text-gray-400">
                  {voiceAgentStatus.isListening ? 'Listening' : 'Voice recognition inactive'}
                </span>
              </div>
            </div>

            <form onSubmit={handleVoiceCommandSubmit} className="mb-4">
              <div className="flex">
                <input
                  ref={voiceInputRef}
                  type="text"
                  value={voiceCommand}
                  onChange={(e) => setVoiceCommand(e.target.value)}
                  placeholder="Enter voice command..."
                  className="input-field flex-1 mr-2"
                />
                <button type="submit" className="btn-primary">
                  Send
                </button>
              </div>
            </form>

            <div className="text-sm text-gray-400">
              <p className="mb-2">Available commands:</p>
              <ul className="space-y-1 text-xs">
                <li>• "initiate launch" - Start launch sequence</li>
                <li>• "abort launch" - Abort current launch</li>
                <li>• "status" - Get mission status</li>
                <li>• "countdown" - Get countdown status</li>
              </ul>
            </div>
          </motion.div>

          {/* Agent Status */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="control-panel p-6"
          >
            <h3 className="text-xl font-display font-bold text-blue-400 mb-4 flex items-center">
              <Settings className="mr-2" />
              Agent Status
            </h3>
            <div className="space-y-2">
              {agents.map((agent) => (
                <div key={agent.id} className="flex items-center justify-between p-2 bg-gray-800 rounded">
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-2 ${agent.isActive ? 'bg-green-500' : 'bg-gray-500'}`}></div>
                    <span className="text-sm font-mono">{agent.name}</span>
                  </div>
                  <span className={`text-xs ${getStatusColor(agent.status)}`}>
                    {agent.status}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Event Log */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="control-panel p-6 mt-6"
        >
          <h3 className="text-xl font-display font-bold text-blue-400 mb-4 flex items-center">
            <Clock className="mr-2" />
            Event Log
          </h3>
          <div className="event-log">
            {recentEvents.length === 0 ? (
              <p className="text-gray-400 text-center py-4">No events logged yet</p>
            ) : (
              recentEvents.map((event, index) => (
                <div key={index} className="event-entry">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <span className="event-type">{event.type}</span>
                      <span className="event-source ml-2">from {event.source}</span>
                    </div>
                    <span className="event-timestamp">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  {event.payload && (
                    <div className="text-xs text-gray-500 mt-1">
                      {JSON.stringify(event.payload, null, 2)}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
} 