export function createHttpError(statusCode, publicCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.publicCode = publicCode;
  error.publicMessage = message;
  return error;
}
