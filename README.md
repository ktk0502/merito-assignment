# Heartbeat Monitoring System

A TypeScript/Node.js implementation of a heartbeat monitoring system that tracks service heartbeats and triggers alerts when services miss consecutive heartbeats.

## Overview

This system monitors heartbeat events from various services and triggers alerts when a service misses a specified number of consecutive heartbeats. It handles:

- ✅ Chronological sorting of events per service
- ✅ Tracking expected heartbeat times based on intervals
- ✅ Alert generation for missed heartbeats
- ✅ Graceful handling of malformed events
- ✅ Support for multiple services
- ✅ Unordered input processing

## Features

- **Robust Error Handling**: Skips malformed events without crashing
- **Multi-Service Support**: Monitors multiple services independently
- **Configurable Parameters**: Adjustable interval and allowed misses
- **Comprehensive Testing**: Full test suite covering edge cases
- **Type Safety**: Full TypeScript implementation

## Project Structure

```
├── src/
│   ├── types.ts              # TypeScript type definitions
│   ├── heartbeat-monitor.ts  # Core monitoring logic
│   └── main.ts              # Main entry point
├── __tests__/
│   └── heartbeat-monitor.test.ts  # Test cases
├── package.json             # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
└── README.md              # This file
```

## Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

## Installation

1. Clone or download the project
2. Install dependencies:

```bash
npm install
```

## Usage

### Running the Main Solution

The main solution processes the sample heartbeat data provided in the assignment:

```bash
# Development mode (using ts-node)
npm run dev

### Running Tests

Run the comprehensive test suite:

```bash
npm test
```

The test suite includes:
- ✅ Working alert case (3 missed heartbeats)
- ✅ Near-miss case (2 missed heartbeats - no alert)
- ✅ Unordered input handling
- ✅ Malformed event handling
- ✅ Multiple service scenarios
- ✅ Edge cases

## Configuration

The system uses the following configuration parameters:

```typescript
{
  expected_interval_seconds: 60,  // Expected interval between heartbeats
  allowed_misses: 3              // Number of consecutive misses before alert
}
```

## Input Format

The system expects heartbeat events in the following JSON format:

```json
{
  "service": "service-name",
  "timestamp": "2025-08-04T10:00:00Z"
}
```

## Output Format

Alerts are returned in the following format:

```json
[
  {
    "service": "service-name",
    "alert_at": "2025-08-04T10:06:00Z"
  }
]
```

## Algorithm Details

1. **Event Validation**: Filters out malformed events (missing fields, invalid timestamps)
2. **Service Grouping**: Groups heartbeats by service and sorts chronologically
3. **Interval Tracking**: Calculates expected heartbeat times based on the first heartbeat
4. **Miss Detection**: Tracks consecutive missed heartbeats
5. **Alert Generation**: Triggers alerts when the allowed miss threshold is exceeded

## Test Cases

The test suite covers all required scenarios:

### Working Alert Case
- Service misses exactly 3 consecutive heartbeats
- Verifies alert is triggered at the correct time

### Near-Miss Case
- Service misses only 2 consecutive heartbeats
- Verifies no alert is triggered

### Unordered Input
- Events arrive out of chronological order
- Verifies correct sorting and processing

### Malformed Events
- Missing service field
- Missing timestamp field
- Invalid timestamp format
- Verifies graceful handling without crashes

### Additional Tests
- Multiple services
- Empty input
- Single heartbeat
- All malformed events
- Sample data from assignment

## Example Output

When running the main solution with the provided sample data:

```
Heartbeat Monitoring Results:
=============================
Expected interval: 60 seconds
Allowed misses: 3
Total events processed: 25
Valid events processed: 22
Malformed events skipped: 3

Alerts triggered:
[
  {
    "service": "email",
    "alert_at": "2025-08-04T10:06:00.000Z"
  }
]
```

## Development

### Building the Project

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory.

### Running in Development Mode

```bash
npm run dev
```

This runs the TypeScript code directly using ts-node.

## Dependencies

- **TypeScript**: For type safety and modern JavaScript features
- **Jest**: For testing framework
- **ts-jest**: For TypeScript testing support
- **ts-node**: For running TypeScript directly

## Error Handling

The system gracefully handles:
- Missing service or timestamp fields
- Invalid timestamp formats
- Empty input arrays
- Out-of-order events
- Multiple services with different patterns

## Performance Considerations

- Time complexity: O(n log n) for sorting events by service and time
- Space complexity: O(n) for storing grouped events
- Efficient processing with minimal memory overhead

## Contributing

1. Ensure all tests pass: `npm test`
2. Follow TypeScript best practices
3. Add tests for new features
4. Update documentation as needed 