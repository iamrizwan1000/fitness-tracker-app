/** Jest stub for `@env` — leave API_BASE_URL empty so tests use localFallback / predictable defaults */
module.exports = {
  API_BASE_URL: '',
  API_PREFIX: '/api/v1',
  PRODUCTION_API_URL: 'https://example.com',
  FORCE_PRODUCTION_API: 'false',
  USE_PHYSICAL_DEVICE_LOCAL: 'false',
  LOCAL_MACHINE_IP: '',
  LOCAL_API_PORT: '8000',
  API_TIMEOUT_MS: '20000',
};
