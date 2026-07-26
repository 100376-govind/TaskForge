const telemetryStore = require('../utils/telemetryStore');

/**
 * @desc    Get service health status
 * @route   GET /health or /api/health
 * @access  Public
 */
const getHealth = async (req, res) => {
  const healthData = await telemetryStore.getHealthStatus();
  const statusCode = healthData.status === 'Healthy' ? 200 : 503;
  return res.status(statusCode).json(healthData);
};

/**
 * @desc    Get runtime metrics (CPU, Memory, Latency, Requests, Errors)
 * @route   GET /metrics or /api/metrics
 * @access  Public
 */
const getMetrics = (req, res) => {
  const metricsData = telemetryStore.getMetrics();
  return res.status(200).json(metricsData);
};

/**
 * @desc    Get recent application logs
 * @route   GET /logs or /api/logs
 * @access  Public
 */
const getLogs = (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit, 10) : 50;
  const level = req.query.level || null;
  const logs = telemetryStore.getLogs(limit, level);
  return res.status(200).json({
    count: logs.length,
    logs,
  });
};

/**
 * @desc    Inject failure simulation
 * @route   POST /simulate or /api/simulate
 * @access  Public
 */
const postSimulate = (req, res) => {
  const { type, simulation, value = true, latencyMs } = req.body;
  const targetType = type || simulation;

  if (!targetType) {
    return res.status(400).json({
      success: false,
      message: 'Missing simulation type. Supported types: database_timeout, high_latency, cpu_spike, memory_leak, redis_down, http_500',
    });
  }

  try {
    const activeSimulations = telemetryStore.setSimulation(targetType, value, { latencyMs });
    return res.status(200).json({
      success: true,
      message: `Simulation '${targetType}' configured successfully (value=${value})`,
      activeSimulations,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

/**
 * @desc    Reset application to healthy state
 * @route   POST /reset or /api/reset
 * @access  Public
 */
const postReset = (req, res) => {
  const activeSimulations = telemetryStore.reset();
  return res.status(200).json({
    success: true,
    message: 'Application restored to a healthy state. All active simulations cleared.',
    activeSimulations,
  });
};

/**
 * @desc    Root welcome and API metadata
 * @route   GET /
 * @access  Public
 */
const getRootInfo = (req, res) => {
  return res.status(200).json({
    app: 'TaskForge API',
    status: 'Online',
    message: 'OpsForge Telemetry Source Backend is live and ready for Agent 3 monitoring.',
    endpoints: {
      health: '/health',
      metrics: '/metrics',
      logs: '/logs',
      simulate: '/simulate (POST)',
      reset: '/reset (POST)',
      api_health: '/api/health',
      api_metrics: '/api/metrics',
      api_logs: '/api/logs',
    },
  });
};

module.exports = {
  getRootInfo,
  getHealth,
  getMetrics,
  getLogs,
  postSimulate,
  postReset,
};
