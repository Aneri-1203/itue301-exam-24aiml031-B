/**
 * Global HTTP request logger middleware.
 * Logs: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
 */
const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    const requestPath = (req.originalUrl || req.url || '/').split('?')[0];
    console.log(`${req.method} ${requestPath} ${res.statusCode} ${elapsedMs.toFixed(2)} ms`);
  });

  next();
};

module.exports = requestLogger;
