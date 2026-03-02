function requestLogger(req, _res, next) {
  const start = Date.now();
  resOnFinish(req, _res, start);
  next();
}

function resOnFinish(req, res, start) {
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`
    );
  });
}

module.exports = requestLogger;
