import { createEvent, validateEvent } from './eventSchema.js';

class EventBus {
  constructor() {
    this.subscribers = new Map();
    this.eventLog = [];
    this.maxLogSize = 1000;
  }

  // Subscribe to specific event types
  subscribe(eventTypes, callback, subscriberId) {
    if (!Array.isArray(eventTypes)) {
      eventTypes = [eventTypes];
    }
    
    eventTypes.forEach(eventType => {
      if (!this.subscribers.has(eventType)) {
        this.subscribers.set(eventType, new Map());
      }
      this.subscribers.get(eventType).set(subscriberId, callback);
    });
  }

  // Unsubscribe from specific event types
  unsubscribe(eventTypes, subscriberId) {
    if (!Array.isArray(eventTypes)) {
      eventTypes = [eventTypes];
    }
    
    eventTypes.forEach(eventType => {
      if (this.subscribers.has(eventType)) {
        this.subscribers.get(eventType).delete(subscriberId);
      }
    });
  }

  // Publish an event to all subscribers
  async publish(event) {
    try {
      // Validate event schema
      validateEvent(event);
      
      // Log the event
      this.logEvent(event);
      
      // Get subscribers for this event type
      const eventSubscribers = this.subscribers.get(event.type);
      if (!eventSubscribers) {
        return;
      }
      
      // Notify all subscribers
      const promises = [];
      for (const [subscriberId, callback] of eventSubscribers) {
        try {
          const result = await callback(event);
          promises.push({ subscriberId, result, success: true });
        } catch (error) {
          console.error(`Error in subscriber ${subscriberId}:`, error);
          promises.push({ subscriberId, error, success: false });
        }
      }
      
      return await Promise.allSettled(promises);
    } catch (error) {
      console.error('Error publishing event:', error);
      throw error;
    }
  }

  // Create and publish an event
  async emit(type, payload, source) {
    const event = createEvent(type, payload, source);
    return await this.publish(event);
  }

  // Log event for traceability
  logEvent(event) {
    this.eventLog.push({
      ...event,
      loggedAt: new Date().toISOString()
    });
    
    // Maintain log size
    if (this.eventLog.length > this.maxLogSize) {
      this.eventLog = this.eventLog.slice(-this.maxLogSize);
    }
  }

  // Get recent events
  getRecentEvents(limit = 50) {
    return this.eventLog.slice(-limit);
  }

  // Get events by type
  getEventsByType(eventType, limit = 50) {
    return this.eventLog
      .filter(event => event.type === eventType)
      .slice(-limit);
  }

  // Get events by source
  getEventsBySource(source, limit = 50) {
    return this.eventLog
      .filter(event => event.source === source)
      .slice(-limit);
  }

  // Clear event log
  clearLog() {
    this.eventLog = [];
  }

  // Get subscriber count for an event type
  getSubscriberCount(eventType) {
    return this.subscribers.get(eventType)?.size || 0;
  }

  // Get all event types with subscribers
  getActiveEventTypes() {
    return Array.from(this.subscribers.keys());
  }
}

// Create singleton instance
const eventBus = new EventBus();

export default eventBus; 