const attempts = new Map();
const windowMs = 15 * 60 * 1000;
const maxAttempts = 20;

export function authRateLimit(request, response, next) {
  const key = request.ip;
  const now = Date.now();
  const current = attempts.get(key);
  const entry = current && now - current.startedAt < windowMs
    ? current
    : { startedAt: now, count: 0 };

  entry.count += 1;
  attempts.set(key, entry);

  if (entry.count > maxAttempts) {
    return response.status(429).json({ error: 'Too many attempts. Please try again later.' });
  }

  return next();
}
