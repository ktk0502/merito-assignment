import { HeartbeatEvent, Alert, MonitoringConfig, ServiceHeartbeat } from './types';

export class HeartbeatMonitor {
  private config: MonitoringConfig;

  constructor(config: MonitoringConfig) {
    this.config = config;
  }

  /**
   * Processes heartbeat events and returns alerts for services that missed too many heartbeats
   */
  public processHeartbeats(events: HeartbeatEvent[]): Alert[] {
    // Filter out malformed events and parse timestamps
    const validHeartbeats = this.parseAndValidateEvents(events);
    
    // Group heartbeats by service
    const serviceGroups = this.groupByService(validHeartbeats);
    
    // Process each service and generate alerts
    const alerts: Alert[] = [];
    
    for (const [service, heartbeats] of serviceGroups) {
      const serviceAlerts = this.processServiceHeartbeats(service, heartbeats);
      alerts.push(...serviceAlerts);
    }
    
    return alerts;
  }

  /**
   * Parses and validates heartbeat events, filtering out malformed ones
   */
  private parseAndValidateEvents(events: HeartbeatEvent[]): ServiceHeartbeat[] {
    const validHeartbeats: ServiceHeartbeat[] = [];
    
    for (const event of events) {
      // Check if event has required fields
      if (!event.service || !event.timestamp) {
        continue;
      }
      
      // Try to parse timestamp
      const timestamp = new Date(event.timestamp);
      if (isNaN(timestamp.getTime())) {
        continue;
      }
      
      validHeartbeats.push({
        service: event.service,
        timestamp: timestamp
      });
    }
    
    return validHeartbeats;
  }

  /**
   * Groups heartbeats by service and sorts them chronologically
   */
  private groupByService(heartbeats: ServiceHeartbeat[]): Map<string, ServiceHeartbeat[]> {
    const groups = new Map<string, ServiceHeartbeat[]>();
    
    for (const heartbeat of heartbeats) {
      if (!groups.has(heartbeat.service)) {
        groups.set(heartbeat.service, []);
      }
      groups.get(heartbeat.service)!.push(heartbeat);
    }
    
    // Sort each service's heartbeats chronologically
    for (const [service, serviceHeartbeats] of groups) {
      serviceHeartbeats.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    }
    
    return groups;
  }

  /**
   * Processes heartbeats for a single service and returns alerts if needed
   */
  private processServiceHeartbeats(service: string, heartbeats: ServiceHeartbeat[]): Alert[] {
    if (heartbeats.length === 0) {
      return [];
    }
    
    const alerts: Alert[] = [];
    const intervalMs = this.config.expected_interval_seconds * 1000;
    
    // Start from the first heartbeat time
    let expectedTime = new Date(heartbeats[0].timestamp);
    let heartbeatIndex = 0;
    let consecutiveMisses = 0;
    
    // Process each heartbeat
    while (heartbeatIndex < heartbeats.length) {
      const currentHeartbeat = heartbeats[heartbeatIndex];
      
      // If the current heartbeat is at or before the expected time, it's on time
      if (currentHeartbeat.timestamp <= expectedTime) {
        consecutiveMisses = 0;
        heartbeatIndex++;
        // Move to next expected time
        expectedTime = new Date(expectedTime.getTime() + intervalMs);
      } else {
        // We missed a heartbeat
        consecutiveMisses++;
        
        // If we've missed enough consecutive heartbeats, trigger an alert
        if (consecutiveMisses >= this.config.allowed_misses) {
          alerts.push({
            service: service,
            alert_at: expectedTime.toISOString()
          });
          // Reset consecutive misses after alerting
          consecutiveMisses = 0;
        }
        
        // Move to next expected time
        expectedTime = new Date(expectedTime.getTime() + intervalMs);
      }
    }
    
    return alerts;
  }
} 