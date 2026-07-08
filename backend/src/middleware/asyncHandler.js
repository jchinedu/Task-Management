// Wraps async route handlers so thrown/rejected errors reach errorHandler
// without a try/catch block in every controller function.
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = asyncHandler;
