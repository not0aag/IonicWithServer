import jwt from 'jsonwebtoken';
import type { AuthTokenPayload, UserRole } from '../types/models.js';
import { unauthorized } from './errors.js';

export function signToken(
  payload: { id: number; username: string; role: UserRole },
  secret: string,
  expiresIn: string,
): string {
  return jwt.sign(
    { username: payload.username, role: payload.role },
    secret,
    { subject: String(payload.id), expiresIn } as jwt.SignOptions,
  );
}

export function verifyToken(token: string, secret: string): AuthTokenPayload {
  try {
    const decoded = jwt.verify(token, secret);
    if (typeof decoded === 'string' || !decoded.sub) {
      throw unauthorized('Invalid token');
    }
    const role = decoded['role'];
    const username = decoded['username'];
    if ((role !== 'user' && role !== 'admin') || typeof username !== 'string') {
      throw unauthorized('Invalid token');
    }
    return {
      sub: Number(decoded.sub),
      username,
      role,
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AppError') {
      throw error;
    }
    throw unauthorized('Invalid or expired token');
  }
}
