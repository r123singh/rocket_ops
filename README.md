# 🚀 Rocket Operations Control Center

An event-driven multi-agent system for rocket launch operations, featuring a realistic control room interface with voice commands, telemetry monitoring, and real-time system status tracking.

## 🌟 Features

### Multi-Agent System
- **Supervisor Agent**: Central orchestrator managing launch sequences and mission coordination
- **Voice Operations Agent**: Handles voice commands and provides audio announcements
- **System Monitor Agent**: Monitors rocket systems, telemetry, and safety checks

### Event-Driven Architecture
- Pub/sub pattern for agent communication
- Immutable event logging for traceability
- Real-time event processing and coordination
- Extensible event schema for system growth

### Control Room Interface
- Dark theme inspired by actual rocket control centers
- Real-time telemetry display with animated values
- System status monitoring with visual indicators
- Voice command interface with speech synthesis
- Live event log with detailed activity tracking
- Responsive design for various screen sizes

### Launch Operations
- Initiate and monitor rocket launch sequences
- Real-time countdown with voice announcements
- Abort launch capability with safety protocols
- Telemetry data simulation during launch
- System anomaly detection and alerts

## 🛠️ Tech Stack

- **Frontend**: Next.js, React, Tailwind CSS, Framer Motion
- **Backend**: Node.js with ES modules
- **Real-time**: Event-driven architecture with custom event bus
- **Voice**: Web Speech API for recognition and synthesis
- **UI**: Lucide React icons, custom animations

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone and navigate to the project**
   ```bash
   cd rocket_ops
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 🎮 Usage

### Voice Commands
The system supports the following voice commands:

- **"initiate launch"** - Start the launch sequence
- **"abort launch"** - Abort the current launch
- **"status"** - Get current mission status
- **"countdown"** - Get countdown status

### Manual Controls
- Use the "Initiate Launch" button to start a mission
- Use the "Abort Launch" button to stop a mission in progress
- Type commands in the voice interface text field

### Monitoring
- Watch real-time telemetry data updates
- Monitor system status indicators
- Track agent activities in the event log
- View mission status and countdown

## 🏗️ Architecture

### Event Schema
The system uses a comprehensive event schema for agent communication:

```javascript
{
  id: "unique-event-id",
  type: "event_type",
  payload: { /* event data */ },
  source: "agent-id",
  timestamp: "ISO-timestamp",
  version: "1.0"
}
```

### Agent Communication
- **Event Bus**: Central pub/sub system for all agent communication
- **Event Validation**: Schema validation for all events
- **Event Logging**: Immutable logging for traceability
- **Agent Coordination**: Supervisor agent orchestrates all operations

### System Components

#### Supervisor Agent
- Manages launch sequences and countdowns
- Coordinates all other agents
- Handles voice command processing
- Monitors mission status

#### Voice Agent
- Processes voice commands via Web Speech API
- Provides audio announcements
- Manages voice response queue
- Simulates voice input for testing

#### System Monitor Agent
- Monitors rocket systems (propulsion, avionics, etc.)
- Tracks telemetry data (altitude, velocity, fuel, etc.)
- Performs safety checks
- Detects anomalies and alerts

## 📊 API Endpoints

### GET `/api/agent-status`
Returns comprehensive system status including:
- Agent statuses and capabilities
- Mission status and telemetry
- System statuses and recent events

### POST `/api/voice-command`
Accepts voice commands and returns updated system status.

### GET `/api/events`
Returns recent events with optional filtering by type or source.

## 🎨 UI Components

### Control Panels
- **Mission Status**: Current mission state and countdown
- **Telemetry Data**: Real-time rocket telemetry
- **System Status**: Individual system health indicators
- **Voice Interface**: Command input and status
- **Agent Status**: Multi-agent system status
- **Event Log**: Real-time activity feed

### Visual Design
- Dark theme with blue accent colors
- Animated backgrounds and transitions
- Glow effects for active elements
- Responsive grid layout
- Custom fonts (Orbitron, JetBrains Mono)

## 🔧 Development

### Project Structure
```
rocket_ops/
├── lib/
│   ├── agents/           # Agent implementations
│   ├── eventSchema.js    # Event definitions
│   ├── eventBus.js       # Event bus system
│   └── AgentManager.js   # Agent coordination
├── pages/
│   ├── api/              # API endpoints
│   ├── _app.js           # App wrapper
│   └── index.js          # Main interface
├── styles/
│   └── globals.css       # Global styles
└── package.json          # Dependencies
```

### Adding New Agents
1. Create agent class extending `BaseAgent`
2. Implement required methods (`start`, `stop`, `getState`)
3. Register with `AgentManager`
4. Add UI components for monitoring

### Adding New Events
1. Define event type in `eventSchema.js`
2. Add validation rules
3. Update agent handlers
4. Add UI display components

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Variables
- No external dependencies required
- All configuration is internal

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Inspired by real rocket launch control rooms
- Event-driven architecture patterns from Confluent
- Multi-agent system best practices
- Modern web development practices

---

**Ready to launch?** 🚀 Start the development server and experience the future of rocket operations! 