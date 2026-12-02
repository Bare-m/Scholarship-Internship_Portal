function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  const statusCode =
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
      ? error.statusCode
      : 500;

  if (statusCode >= 500) {
    console.error("Unhandled API error:", error.name || "Error");
  }
  return response.status(statusCode).json({
    message: statusCode === 500 ? "Internal server error" : error.message,
    ...(error.publicCode ? { code: error.publicCode } : {}),
  });
}

export default errorHandler;
