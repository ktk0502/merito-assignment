"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.main = main;
const heartbeat_monitor_1 = require("./heartbeat-monitor");
// Sample heartbeat data from the assignment
const sampleHeartbeatData = [
    {
        "service": "email",
        "timestamp": "2025-08-04T10:00:00Z"
    },
    {
        "service": "email",
        "timestamp": "2025-08-04T10:01:00Z"
    },
    {
        "service": "sms",
        "timestamp": "2025-08-04T10:00:00Z"
    },
    {
        "service": "email",
        "timestamp": "2025-08-04T10:02:00Z"
    },
    {
        "service": "push",
        "timestamp": "2025-08-04T10:00:00Z"
    },
    {
        "service": "push",
        "timestamp": "2025-08-04T10:01:00Z"
    },
    {
        "service": "push",
        "timestamp": "2025-08-04T10:02:00Z"
    },
    {
        "service": "push",
        "timestamp": "2025-08-04T10:06:00Z"
    },
    {
        "service": "email",
        "timestamp": "2025-08-04T10:06:00Z"
    },
    {
        "service": "sms",
        "timestamp": "2025-08-04T10:03:00Z"
    },
    {
        "service": "sms",
        "timestamp": "2025-08-04T10:02:00Z"
    },
    {
        "service": "email"
    },
    {
        "service": "sms",
        "timestamp": "not-a-real-timestamp"
    },
    {
        "timestamp": "2025-08-04T10:04:00Z"
    },
    {
        "service": "sms",
        "timestamp": "2025-08-04T10:04:00Z"
    },
    {
        "service": "email",
        "timestamp": "2025-08-04T10:07:00Z"
    },
    {
        "service": "email",
        "timestamp": "2025-08-04T10:10:00Z"
    },
    {
        "service": "email",
        "timestamp": "2025-08-04T10:13:00Z"
    },
    {
        "service": "email",
        "timestamp": "2025-08-04T10:16:00Z"
    },
    {
        "service": "sms",
        "timestamp": "2025-08-04T10:06:00Z"
    },
    {
        "service": "sms",
        "timestamp": "2025-08-04T10:07:00Z"
    },
    {
        "service": "sms",
        "timestamp": "2025-08-04T10:08:00Z"
    },
    {
        "service": "sms",
        "timestamp": "2025-08-04T10:12:00Z"
    },
    {
        "service": "sms",
        "timestamp": "2025-08-04T10:16:00Z"
    },
    {
        "service": "push",
        "timestamp": "2025-08-04T10:12:00Z"
    },
    {
        "service": "push",
        "timestamp": "2025-08-04T10:13:00Z"
    },
    {
        "service": "push",
        "timestamp": "2025-08-04T10:14:00Z"
    },
    {
        "service": "push",
        "timestamp": "2025-08-04T10:20:00Z"
    },
    {
        "service": "email",
        "timestamp": "2025-08-04T10:22:00Z"
    }
];
function main() {
    // Configuration from the assignment
    const config = {
        expected_interval_seconds: 60,
        allowed_misses: 3
    };
    // Create heartbeat monitor
    const monitor = new heartbeat_monitor_1.HeartbeatMonitor(config);
    // Process heartbeats
    const alerts = monitor.processHeartbeats(sampleHeartbeatData);
    // Output results
    console.log('Heartbeat Monitoring Results:');
    console.log('=============================');
    console.log(`Expected interval: ${config.expected_interval_seconds} seconds`);
    console.log(`Allowed misses: ${config.allowed_misses}`);
    console.log(`Total events processed: ${sampleHeartbeatData.length}`);
    console.log(`Valid events processed: ${sampleHeartbeatData.filter(e => e.service && e.timestamp).length}`);
    console.log(`Malformed events skipped: ${sampleHeartbeatData.length - sampleHeartbeatData.filter(e => e.service && e.timestamp).length}`);
    console.log('');
    if (alerts.length === 0) {
        console.log('No alerts triggered.');
    }
    else {
        console.log('Alerts triggered:');
        console.log(JSON.stringify(alerts, null, 2));
    }
}
// Run the main function if this file is executed directly
if (require.main === module) {
    main();
}
//# sourceMappingURL=main.js.map