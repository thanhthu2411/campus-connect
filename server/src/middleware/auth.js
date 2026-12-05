import jwt from 'jsonwebtoken';

export function requireAuth(request, response, next) {
  const token = request.cookies?.token;

  if (!token) {
    return response.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    request.userId = payload.userId;
    return next();
  } catch {
    return response.status(401).json({ error: 'Authentication required' });
  }
}

export function optionalAuth(request, _response, next) {
  const token = request.cookies?.token;
  if (!token) return next();

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    request.userId = payload.userId;
  } catch {
    // Public event pages remain available when a cookie is expired or invalid.
  }

  return next();
}
