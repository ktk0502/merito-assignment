export interface HeartbeatEvent {
    service: string;
    timestamp: string;
}
export interface Alert {
    service: string;
    alert_at: string;
}
export interface MonitoringConfig {
    expected_interval_seconds: number;
    allowed_misses: number;
}
export interface ServiceHeartbeat {
    service: string;
    timestamp: Date;
}
//# sourceMappingURL=types.d.ts.map