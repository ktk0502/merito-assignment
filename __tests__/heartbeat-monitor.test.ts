import { HeartbeatMonitor } from '../src/heartbeat-monitor';
import { HeartbeatEvent, MonitoringConfig } from '../src/types';

describe('HeartbeatMonitor', () => {
  const baseConfig: MonitoringConfig = {
    expected_interval_seconds: 60,
    allowed_misses: 3
  };

  describe('Working Alert Case', () => {
    it('should trigger an alert when a service misses 3 heartbeats in a row', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const events: HeartbeatEvent[] = [
        { service: 'email', timestamp: '2025-08-04T10:00:00Z' },
        { service: 'email', timestamp: '2025-08-04T10:01:00Z' },
        { service: 'email', timestamp: '2025-08-04T10:02:00Z' },
        // Missing heartbeats at 10:03, 10:04, 10:05 (3 consecutive misses)
        { service: 'email', timestamp: '2025-08-04T10:06:00Z' }
      ];

      const alerts = monitor.processHeartbeats(events);

      expect(alerts).toHaveLength(1);
      expect(alerts[0]).toEqual({
        service: 'email',
        alert_at: '2025-08-04T10:06:00.000Z'
      });
    });
  });

  describe('Near-Miss Case', () => {
    it('should not trigger an alert when a service only misses 2 heartbeats', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const events: HeartbeatEvent[] = [
        { service: 'email', timestamp: '2025-08-04T10:00:00Z' },
        { service: 'email', timestamp: '2025-08-04T10:01:00Z' },
        { service: 'email', timestamp: '2025-08-04T10:02:00Z' },
        // Missing heartbeats at 10:03, 10:04 (only 2 misses)
        { service: 'email', timestamp: '2025-08-04T10:05:00Z' }
      ];

      const alerts = monitor.processHeartbeats(events);

      expect(alerts).toHaveLength(0);
    });
  });

  describe('Unordered Input', () => {
    it('should handle heartbeat events that arrive out of chronological order', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const events: HeartbeatEvent[] = [
        { service: 'email', timestamp: '2025-08-04T10:02:00Z' },
        { service: 'email', timestamp: '2025-08-04T10:00:00Z' },
        { service: 'email', timestamp: '2025-08-04T10:01:00Z' },
        { service: 'email', timestamp: '2025-08-04T10:06:00Z' }
      ];

      const alerts = monitor.processHeartbeats(events);

      expect(alerts).toHaveLength(1);
      expect(alerts[0]).toEqual({
        service: 'email',
        alert_at: '2025-08-04T10:06:00.000Z'
      });
    });
  });

  describe('Malformed Events', () => {
    it('should skip events with missing service field', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const events: HeartbeatEvent[] = [
        { service: 'email', timestamp: '2025-08-04T10:00:00Z' },
        { timestamp: '2025-08-04T10:01:00Z' } as any, // Missing service
        { service: 'email', timestamp: '2025-08-04T10:02:00Z' }
      ];

      const alerts = monitor.processHeartbeats(events);

      // Should still process the valid events and not crash
      expect(alerts).toHaveLength(0);
    });

    it('should skip events with missing timestamp field', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const events: HeartbeatEvent[] = [
        { service: 'email', timestamp: '2025-08-04T10:00:00Z' },
        { service: 'email' } as any, // Missing timestamp
        { service: 'email', timestamp: '2025-08-04T10:02:00Z' }
      ];

      const alerts = monitor.processHeartbeats(events);

      // Should still process the valid events and not crash
      expect(alerts).toHaveLength(0);
    });

    it('should skip events with invalid timestamp format', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const events: HeartbeatEvent[] = [
        { service: 'email', timestamp: '2025-08-04T10:00:00Z' },
        { service: 'email', timestamp: 'not-a-real-timestamp' },
        { service: 'email', timestamp: '2025-08-04T10:02:00Z' }
      ];

      const alerts = monitor.processHeartbeats(events);

      // Should still process the valid events and not crash
      expect(alerts).toHaveLength(0);
    });
  });

  describe('Multiple Services', () => {
    it('should handle multiple services independently', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const events: HeartbeatEvent[] = [
        { service: 'email', timestamp: '2025-08-04T10:00:00Z' },
        { service: 'email', timestamp: '2025-08-04T10:06:00Z' }, // Email misses 3
        { service: 'sms', timestamp: '2025-08-04T10:00:00Z' },
        { service: 'sms', timestamp: '2025-08-04T10:01:00Z' },
        { service: 'sms', timestamp: '2025-08-04T10:02:00Z' },
        { service: 'sms', timestamp: '2025-08-04T10:03:00Z' } // SMS is healthy
      ];

      const alerts = monitor.processHeartbeats(events);

      expect(alerts).toHaveLength(1);
      expect(alerts[0].service).toBe('email');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty input', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const alerts = monitor.processHeartbeats([]);

      expect(alerts).toHaveLength(0);
    });

    it('should handle single heartbeat', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const events: HeartbeatEvent[] = [
        { service: 'email', timestamp: '2025-08-04T10:00:00Z' }
      ];

      const alerts = monitor.processHeartbeats(events);

      expect(alerts).toHaveLength(0);
    });

    it('should handle all malformed events', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
      const events: HeartbeatEvent[] = [
        { service: 'email' } as any,
        { timestamp: '2025-08-04T10:00:00Z' } as any,
        { service: 'email', timestamp: 'invalid-timestamp' }
      ];

      const alerts = monitor.processHeartbeats(events);

      expect(alerts).toHaveLength(0);
    });
  });

  describe('Sample Data from Assignment', () => {
    it('should process the provided sample data correctly', () => {
      const monitor = new HeartbeatMonitor(baseConfig);
      
             const sampleData: HeartbeatEvent[] = [
         { "service": "email", "timestamp": "2025-08-04T10:00:00Z" },
         { "service": "email", "timestamp": "2025-08-04T10:01:00Z" },
         { "service": "sms", "timestamp": "2025-08-04T10:00:00Z" },
         { "service": "email", "timestamp": "2025-08-04T10:02:00Z" },
         { "service": "push", "timestamp": "2025-08-04T10:00:00Z" },
         { "service": "push", "timestamp": "2025-08-04T10:01:00Z" },
         { "service": "push", "timestamp": "2025-08-04T10:02:00Z" },
         { "service": "push", "timestamp": "2025-08-04T10:06:00Z" },
         { "service": "email", "timestamp": "2025-08-04T10:06:00Z" },
         { "service": "sms", "timestamp": "2025-08-04T10:03:00Z" },
         { "service": "sms", "timestamp": "2025-08-04T10:02:00Z" },
         { "service": "email" } as any,
         { "service": "sms", "timestamp": "not-a-real-timestamp" },
         { "timestamp": "2025-08-04T10:04:00Z" } as any,
         { "service": "sms", "timestamp": "2025-08-04T10:04:00Z" },
         { "service": "email", "timestamp": "2025-08-04T10:07:00Z" },
         { "service": "email", "timestamp": "2025-08-04T10:10:00Z" },
         { "service": "email", "timestamp": "2025-08-04T10:13:00Z" },
         { "service": "email", "timestamp": "2025-08-04T10:16:00Z" },
         { "service": "sms", "timestamp": "2025-08-04T10:06:00Z" },
         { "service": "sms", "timestamp": "2025-08-04T10:07:00Z" },
         { "service": "sms", "timestamp": "2025-08-04T10:08:00Z" },
         { "service": "sms", "timestamp": "2025-08-04T10:12:00Z" },
         { "service": "sms", "timestamp": "2025-08-04T10:16:00Z" },
         { "service": "push", "timestamp": "2025-08-04T10:12:00Z" },
         { "service": "push", "timestamp": "2025-08-04T10:13:00Z" },
         { "service": "push", "timestamp": "2025-08-04T10:14:00Z" },
         { "service": "push", "timestamp": "2025-08-04T10:20:00Z" },
         { "service": "email", "timestamp": "2025-08-04T10:22:00Z" }
       ];

      const alerts = monitor.processHeartbeats(sampleData);

      // Based on the data, we expect alerts for services that missed 3 consecutive heartbeats
      expect(alerts.length).toBeGreaterThan(0);
      
      // Verify all alerts have the correct structure
      alerts.forEach(alert => {
        expect(alert).toHaveProperty('service');
        expect(alert).toHaveProperty('alert_at');
        expect(typeof alert.service).toBe('string');
        expect(typeof alert.alert_at).toBe('string');
      });
    });
  });
}); 