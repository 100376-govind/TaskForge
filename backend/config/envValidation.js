/**
 * Environment Variables Startup Validation Module
 */
const validateEnv = () => {
  const requiredEnvVars = ['PORT', 'JWT_SECRET'];
  const missingEnvVars = [];

  requiredEnvVars.forEach((varName) => {
    if (!process.env[varName]) {
      missingEnvVars.push(varName);
    }
  });

  if (missingEnvVars.length > 0) {
    console.error(
      `[CRITICAL CONFIG ERROR] Missing required environment variables: ${missingEnvVars.join(', ')}`
    );
    if (process.env.NODE_ENV === 'production') {
      console.error('Terminating server execution due to missing production environment variables.');
      process.exit(1);
    }
  }
};

module.exports = validateEnv;
