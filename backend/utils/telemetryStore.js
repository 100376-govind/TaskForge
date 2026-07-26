const { performance } = require('perf_hooks');

class TelemetryStore {
  constructor() {
    this.startTime = Date.now();
    this.lastCpuUsage = process.cpuUsage();
    this.lastCpuTime = performance.now();

    this.simulations = {
      highLatency: false,
      latencyMs: 2000,
      dbTimeout: false,
      cpuSpike: false,
      memoryLeak: false,
      redisDown: false,
      http500: false,
    };

    // Buffer to hold memory allocations for memory leak simulation
    this.leakBuffer = [];

    // Metrics counters
    this.metrics = {
      totalRequests: 0,
      totalErrors: 0,
      statusCodes: {},
      latencies: [], // Array of last 100 request durations (ms)
    };

    // Log ring buffer (max 200 entries)
    this.logBuffer = [];
    this.maxLogs = 200;

    // Attach console log capture
    this.initConsoleHook();
  }

  initConsoleHook() {
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;

    console.log = (...args) => {
      originalLog.apply(console, args);
      this.addLog('info', args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
    };

    console.warn = (...args) => {
      originalWarn.apply(console, args);
      this.addLog('warn', args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
    };

    console.error = (...args) => {
      originalError.apply(console, args);
      this.addLog('error', args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
    };
  }

  addLog(level, message) {
    if (this.logBuffer.length >= this.maxLogs) {
      this.logBuffer.shift();
    }
    this.logBuffer.push({
      timestamp: new Date().toISOString(),
      level: level.toUpperCase(),
      message,
    });
  }

  recordRequest(statusCode, latencyMs) {
    this.metrics.totalRequests += 1;
    if (statusCode >= 400) {
      this.metrics.totalErrors += 1;
    }
    this.metrics.statusCodes[statusCode] = (this.metrics.statusCodes[statusCode] || 0) + 1;

    this.metrics.latencies.push(latencyMs);
    if (this.metrics.latencies.length > 100) {
      this.metrics.latencies.shift();
    }
  }

  getCpuUsagePercent() {
    const currentCpuUsage = process.cpuUsage(this.lastCpuUsage);
    const currentTime = performance.now();
    const timeDeltaMs = currentTime - this.lastCpuTime;

    this.lastCpuUsage = process.cpuUsage();
    this.lastCpuTime = currentTime;

    if (timeDeltaMs <= 0) return 0;
    // user + system CPU microseconds converted to milliseconds divided by elapsed time
    const cpuTotalMs = (currentCpuUsage.user + currentCpuUsage.system) / 1000;
    const cpuPercent = (cpuTotalMs / timeDeltaMs) * 100;
    return parseFloat(Math.min(100, Math.max(0, cpuPercent)).toFixed(2));
  }

  async getHealthStatus() {
    const activeSimulations = { ...this.simulations };
    let dbStatus = 'Connected';
    let dbError = null;

    // Test DB connection if database module exists
    try {
      const { sequelize } = require('../config/db');
      if (this.simulations.dbTimeout) {
        dbStatus = 'Disconnected';
        dbError = 'Simulated database timeout (connection pool exhausted / host unreachable)';
      } else if (sequelize) {
        await sequelize.authenticate();
      }
    } catch (err) {
      dbStatus = 'Disconnected';
      dbError = err.message;
    }

    let isHealthy = true;
    const failureReasons = [];

    if (dbStatus !== 'Connected') {
      isHealthy = false;
      failureReasons.push(`Database: ${dbError || 'Disconnected'}`);
    }
    if (this.simulations.http500) {
      isHealthy = false;
      failureReasons.push('Simulated failure: HTTP 500 error mode active');
    }
    if (this.simulations.redisDown) {
      isHealthy = false;
      failureReasons.push('Simulated failure: Redis dependency unreachable');
    }
    if (this.simulations.cpuSpike) {
      failureReasons.push('Simulated degradation: High CPU spike active');
    }
    if (this.simulations.highLatency) {
      failureReasons.push(`Simulated degradation: High latency active (${this.simulations.latencyMs}ms delay)`);
    }

    return {
      status: isHealthy ? 'Healthy' : 'Unhealthy',
      app: 'TaskForge API',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      dbStatus,
      failureReason: failureReasons.length > 0 ? failureReasons.join('; ') : null,
      activeSimulations,
    };
  }

  getMetrics() {
    const memory = process.memoryUsage();
    const heapUsedMB = parseFloat((memory.heapUsed / 1024 / 1024).toFixed(2));
    const heapTotalMB = parseFloat((memory.heapTotal / 1024 / 1024).toFixed(2));
    const rssMB = parseFloat((memory.rss / 1024 / 1024).toFixed(2));

    const sortedLatencies = [...this.metrics.latencies].sort((a, b) => a - b);
    const avgLatency = sortedLatencies.length
      ? parseFloat((sortedLatencies.reduce((a, b) => a + b, 0) / sortedLatencies.length).toFixed(2))
      : 0;
    const p95Index = Math.floor(sortedLatencies.length * 0.95);
    const p95Latency = sortedLatencies.length ? parseFloat(sortedLatencies[p95Index].toFixed(2)) : 0;

    const errorRate = this.metrics.totalRequests > 0
      ? parseFloat(((this.metrics.totalErrors / this.metrics.totalRequests) * 100).toFixed(2))
      : 0;

    return {
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      cpu: {
        usagePercent: this.getCpuUsagePercent(),
      },
      memory: {
        heapUsedMB,
        heapTotalMB,
        rssMB,
        simulatedLeakSizeMB: parseFloat(((this.leakBuffer.length * 10 * 1024 * 1024) / 1024 / 1024).toFixed(2)),
      },
      requests: {
        total: this.metrics.totalRequests,
        errors: this.metrics.totalErrors,
        errorRatePercent: errorRate,
        statusCodes: { ...this.metrics.statusCodes },
      },
      latency: {
        avgMs: avgLatency,
        p95Ms: p95Latency,
      },
      activeSimulations: { ...this.simulations },
    };
  }

  getLogs(limit = 50, levelFilter = null) {
    let logs = [...this.logBuffer];
    if (levelFilter) {
      logs = logs.filter((log) => log.level.toLowerCase() === levelFilter.toLowerCase());
    }
    return logs.slice(-Math.min(limit, this.maxLogs));
  }

  setSimulation(type, value = true, options = {}) {
    switch (type) {
      case 'database_timeout':
      case 'dbTimeout':
        this.simulations.dbTimeout = Boolean(value);
        break;
      case 'high_latency':
      case 'highLatency':
        this.simulations.highLatency = Boolean(value);
        if (options.latencyMs && !isNaN(options.latencyMs)) {
          this.simulations.latencyMs = Number(options.latencyMs);
        }
        break;
      case 'cpu_spike':
      case 'cpuSpike':
        this.simulations.cpuSpike = Boolean(value);
        break;
      case 'memory_leak':
      case 'memoryLeak':
        this.simulations.memoryLeak = Boolean(value);
        if (value) {
          // Allocate 20MB chunk into leak buffer per trigger
          this.leakBuffer.push(Buffer.alloc(20 * 1024 * 1024, 1));
        }
        break;
      case 'redis_down':
      case 'redisDown':
        this.simulations.redisDown = Boolean(value);
        break;
      case 'http_500':
      case 'http500':
        this.simulations.http500 = Boolean(value);
        break;
      default:
        throw new Error(`Unknown simulation type: ${type}`);
    }

    console.warn(`[Telemetry] Simulation state updated: ${type} = ${value}`);
    return { ...this.simulations };
  }

  reset() {
    this.simulations = {
      highLatency: false,
      latencyMs: 2000,
      dbTimeout: false,
      cpuSpike: false,
      memoryLeak: false,
      redisDown: false,
      http500: false,
    };
    this.leakBuffer = []; // Clear memory leak allocations
    console.log('[Telemetry] All simulations cleared. Application restored to healthy state.');
    return { ...this.simulations };
  }
}

// Singleton instance
const telemetryStore = new TelemetryStore();
module.exports = telemetryStore;
