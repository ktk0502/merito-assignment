"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HeartbeatMonitor = void 0;
class HeartbeatMonitor {
    constructor(config) {
        this.config = config;
    }
    /**
     * Processes heartbeat events and returns alerts for services that missed too many heartbeats
     */
    processHeartbeats(events) {
        // Filter out malformed events and parse timestamps
        const validHeartbeats = this.parseAndValidateEvents(events);
        // Group heartbeats by service
        const serviceGroups = this.groupByService(validHeartbeats);
        // Process each service and generate alerts
        const alerts = [];
        for (const [service, heartbeats] of serviceGroups) {
            const serviceAlerts = this.processServiceHeartbeats(service, heartbeats);
            alerts.push(...serviceAlerts);
        }
        return alerts;
    }
    /**
     * Parses and validates heartbeat events, filtering out malformed ones
     */
    parseAndValidateEvents(events) {
        const validHeartbeats = [];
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
    groupByService(heartbeats) {
        const groups = new Map();
        for (const heartbeat of heartbeats) {
            if (!groups.has(heartbeat.service)) {
                groups.set(heartbeat.service, []);
            }
            groups.get(heartbeat.service).push(heartbeat);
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
    processServiceHeartbeats(service, heartbeats) {
        if (heartbeats.length === 0) {
            return [];
        }
        const alerts = [];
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
            }
            else {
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
exports.HeartbeatMonitor = HeartbeatMonitor;
//# sourceMappingURL=heartbeat-monitor.js.map