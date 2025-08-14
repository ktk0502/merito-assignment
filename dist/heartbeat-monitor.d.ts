import { HeartbeatEvent, Alert, MonitoringConfig } from './types';
export declare class HeartbeatMonitor {
    private config;
    constructor(config: MonitoringConfig);
    /**
     * Processes heartbeat events and returns alerts for services that missed too many heartbeats
     */
    processHeartbeats(events: HeartbeatEvent[]): Alert[];
    /**
     * Parses and validates heartbeat events, filtering out malformed ones
     */
    private parseAndValidateEvents;
    /**
     * Groups heartbeats by service and sorts them chronologically
     */
    private groupByService;
    /**
     * Processes heartbeats for a single service and returns alerts if needed
     */
    private processServiceHeartbeats;
}
//# sourceMappingURL=heartbeat-monitor.d.ts.map