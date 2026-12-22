// Общие ошибки и инфраструктура предоставлены. Тексты ошибок могут отличаться.
export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  // Express декодирует :id до вызова маршрута.
  const invalidUri = error instanceof URIError;
  const known = error instanceof ApiError;
  const invalidJson = error.type === 'entity.parse.failed';
  const tooLarge = error.type === 'entity.too.large';
  const status = invalidUri || invalidJson ? 400 : tooLarge ? 413 : known ? error.status : 500;
  const payload = {
    code: invalidUri ? 'INVALID_ID' : invalidJson ? 'INVALID_JSON' : tooLarge ? 'PAYLOAD_TOO_LARGE' : known ? error.code : 'INTERNAL_ERROR',
    message: invalidUri ? 'Некорректное кодирование id.' : invalidJson ? 'Некорректный JSON.' : tooLarge ? 'Слишком большой запрос.' : known ? error.message : 'Внутренняя ошибка API.',
  };
  if (known && error.details !== undefined) payload.details = error.details;
  res.status(status).json({ error: payload });
}

