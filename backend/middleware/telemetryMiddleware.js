const telemetryStore = require('../utils/telemetryStore');
const { performance } = require('perf_hooks');

/**
 * Middleware: Record metrics, capture logs, and inject failure simulations.
 */
const telemetryMiddleware = (req, res, next) => {
  const start = performance.now();

  // Allow bypass for management endpoints so OpsForge can call /reset or check /health during failure mode
  const isManagementRoute =
    req.path === '/health' ||
    req.path === '/api/health' ||
    req.path === '/metrics' ||
    req.path === '/api/metrics' ||
    req.path === '/logs' ||
    req.path === '/api/logs' ||
    req.path === '/simulate' ||
    req.path === '/api/simulate' ||
    req.path === '/reset' ||
    req.path === '/api/reset';

  // Function to execute remaining request handling after simulation delays
  const proceedWithSimulations = () => {
    if (!isManagementRoute) {
      // 1. Force HTTP 500 Simulation
      if (telemetryStore.simulations.http500) {
        telemetryStore.addLog('error', `[Simulation] Intercepted ${req.method} ${req.originalUrl} - Forced HTTP 500 Internal Server Error`);
        return res.status(500).json({
          success: false,
          status: 'Internal Server Error',
          message: 'Simulated 500 Internal Server Error injected by OpsForge Test Agent',
        });
      }

      // 2. CPU Spike Simulation
      if (telemetryStore.simulations.cpuSpike) {
        const cpuBurnUntil = performance.now() + 150; // Busy loop for 150ms per request
        while (performance.now() < cpuBurnUntil) {
          Math.sqrt(Math.random() * 1000000);
        }
      }

      // 3. Memory Leak Simulation
      if (telemetryStore.simulations.memoryLeak) {
        try {
          telemetryStore.leakBuffer.push(Buffer.alloc(5 * 1024 * 1024, 0xff)); // Allocate 5MB per request
        } catch (e) {
          console.error('[Telemetry Memory Leak Simulation Error]', e.message);
        }
      }
    }

    next();
  };

  // Record metrics on response finish
  res.on('finish', () => {
    const duration = parseFloat((performance.now() - start).toFixed(2));
    telemetryStore.recordRequest(res.statusCode, duration);
  });

  // 4. High Latency Simulation
  if (!isManagementRoute && telemetryStore.simulations.highLatency) {
    const delay = telemetryStore.simulations.latencyMs || 2000;
    setTimeout(proceedWithSimulations, delay);
  } else {
    proceedWithSimulations();
  }
};

module.exports = telemetryMiddleware;
