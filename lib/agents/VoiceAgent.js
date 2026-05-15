import { BaseAgent } from './BaseAgent.js';
import eventBus from '../eventBus.js';
import { EventTypes } from '../eventSchema.js';

export class VoiceAgent extends BaseAgent {
  constructor() {
    super('voice-ops', 'Voice Operations', [
      'voice_recognition',
      'voice_synthesis',
      'command_processing',
      'announcements'
    ]);
    
    this.isListening = false;
    this.voiceQueue = [];
    this.currentAnnouncement = null;
    this.voiceRecognition = null;
    this.speechSynthesis = null;
    
    this.setupEventHandlers();
    this.initializeVoiceCapabilities();
  }

  setupEventHandlers() {
    // Handle voice responses from supervisor
    this.on(EventTypes.VOICE_RESPONSE_GENERATED, this.handleVoiceResponse.bind(this));
    
    // Handle voice announcements
    this.on(EventTypes.VOICE_ANNOUNCEMENT, this.handleVoiceAnnouncement.bind(this));
    
    // Handle launch events for announcements
    this.on(EventTypes.LAUNCH_INITIATED, this.handleLaunchEvent.bind(this));
    this.on(EventTypes.LAUNCH_COUNTDOWN_TICK, this.handleCountdownTick.bind(this));
    this.on(EventTypes.LAUNCH_COMPLETED, this.handleLaunchComplete.bind(this));
    this.on(EventTypes.LAUNCH_ABORTED, this.handleLaunchAbort.bind(this));
  }

  initializeVoiceCapabilities() {
    // Only initialize voice capabilities in browser environment
    if (typeof window === 'undefined') {
      console.log('Voice capabilities disabled in server environment');
      return;
    }
    
    // Initialize speech synthesis
    if ('speechSynthesis' in window) {
      this.speechSynthesis = window.speechSynthesis;
    }
    
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.voiceRecognition = new SpeechRecognition();
      this.voiceRecognition.continuous = true;
      this.voiceRecognition.interimResults = false;
      this.voiceRecognition.lang = 'en-US';
      
      this.voiceRecognition.onresult = this.handleVoiceInput.bind(this);
      this.voiceRecognition.onerror = this.handleVoiceError.bind(this);
    }
  }

  async start() {
    await super.start();
    // Only start listening in browser environment
    if (typeof window !== 'undefined') {
      await this.startListening();
    }
  }

  async stop() {
    await super.stop();
    // Only stop listening in browser environment
    if (typeof window !== 'undefined') {
      await this.stopListening();
    }
  }

  async startListening() {
    if (this.voiceRecognition && !this.isListening && typeof window !== 'undefined') {
      try {
        this.voiceRecognition.start();
        this.isListening = true;
        await this.updateStatus('listening');
        await this.logActivity('voice_listening_started');
      } catch (error) {
        console.error('Error starting voice recognition:', error);
      }
    }
  }

  async stopListening() {
    if (this.voiceRecognition && this.isListening && typeof window !== 'undefined') {
      try {
        this.voiceRecognition.stop();
        this.isListening = false;
        await this.updateStatus('idle');
        await this.logActivity('voice_listening_stopped');
      } catch (error) {
        console.error('Error stopping voice recognition:', error);
      }
    }
  }

  async handleVoiceInput(event) {
    if (typeof window === 'undefined') return;
    
    const transcript = Array.from(event.results)
      .map(result => result[0].transcript)
      .join('');
    
    if (transcript.trim()) {
      await this.processVoiceCommand(transcript);
    }
  }

  async processVoiceCommand(command) {
    console.log('Voice command received:', command);
    
    // Emit voice command event
    await eventBus.emit(EventTypes.VOICE_COMMAND_RECEIVED, {
      command: command.trim(),
      timestamp: new Date().toISOString(),
      confidence: 0.9,
      userId: 'operator'
    }, this.id);
    
    await this.logActivity('voice_command_processed', { command });
  }

  async handleVoiceError(event) {
    console.error('Voice recognition error:', event.error);
    await this.logActivity('voice_error', { error: event.error });
  }

  async handleVoiceResponse(event) {
    const { response, commandId } = event.payload;
    
    // Speak the response only in browser environment
    if (typeof window !== 'undefined') {
      await this.speak(response);
    }
    
    await this.logActivity('voice_response_delivered', { response, commandId });
  }

  async handleVoiceAnnouncement(event) {
    const { message, priority, targetAudience } = event.payload;
    
    // Add to voice queue
    this.voiceQueue.push({
      message,
      priority,
      targetAudience,
      timestamp: new Date().toISOString()
    });
    
    // Process queue
    await this.processVoiceQueue();
  }

  async processVoiceQueue() {
    if (this.currentAnnouncement || this.voiceQueue.length === 0) {
      return;
    }
    
    // Sort by priority
    this.voiceQueue.sort((a, b) => {
      const priorityOrder = { 'critical': 3, 'high': 2, 'normal': 1, 'low': 0 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
    
    const announcement = this.voiceQueue.shift();
    this.currentAnnouncement = announcement;
    
    // Only speak in browser environment
    if (typeof window !== 'undefined') {
      await this.speak(announcement.message);
    }
    
    this.currentAnnouncement = null;
    
    // Process next announcement if available
    if (this.voiceQueue.length > 0) {
      setTimeout(() => this.processVoiceQueue(), 1000);
    }
  }

  async speak(text) {
    if (typeof window === 'undefined' || !this.speechSynthesis) {
      console.log('Speech synthesis not available');
      return;
    }
    
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 0.8;
      
      utterance.onend = () => {
        resolve();
      };
      
      utterance.onerror = (error) => {
        console.error('Speech synthesis error:', error);
        resolve();
      };
      
      this.speechSynthesis.speak(utterance);
    });
  }

  async handleLaunchEvent(event) {
    const { missionId } = event.payload;
    if (typeof window !== 'undefined') {
      await this.speak(`Mission ${missionId} launch sequence initiated.`);
    }
  }

  async handleCountdownTick(event) {
    const { timeRemaining } = event.payload;
    
    // Only announce key milestones in browser environment
    if (typeof window !== 'undefined' && (timeRemaining === 30 || timeRemaining === 10 || timeRemaining <= 5)) {
      await this.speak(`T-minus ${timeRemaining} seconds`);
    }
  }

  async handleLaunchComplete(event) {
    const { missionId } = event.payload;
    if (typeof window !== 'undefined') {
      await this.speak(`Mission ${missionId} launch completed successfully. Liftoff!`);
    }
  }

  async handleLaunchAbort(event) {
    const { missionId, reason } = event.payload;
    if (typeof window !== 'undefined') {
      await this.speak(`Mission ${missionId} launch aborted. Reason: ${reason}`);
    }
  }

  // Simulate voice input for testing
  async simulateVoiceCommand(command) {
    await this.processVoiceCommand(command);
  }

  // Get voice agent state
  getState() {
    return {
      isListening: this.isListening,
      voiceQueueLength: this.voiceQueue.length,
      currentAnnouncement: this.currentAnnouncement,
      capabilities: this.capabilities,
      status: this.status
    };
  }
} 