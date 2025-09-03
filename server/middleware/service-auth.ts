import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Service-to-service authentication token
const SERVICE_SECRET = process.env.SERVICE_SECRET || 'service-secret-change-in-production';

export function generateServiceToken(): string {
  return jwt.sign(
    { type: 'service', service: 'agent-orchestrator' },
    SERVICE_SECRET,
    { expiresIn: '1h' }
  );
}

export function verifyServiceToken(token: string): boolean {
  try {
    const decoded = jwt.verify(token, SERVICE_SECRET) as any;
    return decoded.type === 'service';
  } catch (error) {
    return false;
  }
}

export function serviceAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Service token required' });
  }

  if (!verifyServiceToken(token)) {
    return res.status(403).json({ error: 'Invalid service token' });
  }

  next();
}

// Allow either user auth or service auth
export function userOrServiceAuth(req: Request, res: Response, next: NextFunction) {
  // Check for service token first
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  
  if (token && verifyServiceToken(token)) {
    return next();
  }
  
  // Fall back to user authentication
  const { authenticateJWT } = require('./auth');
  return authenticateJWT(req, res, next);
}