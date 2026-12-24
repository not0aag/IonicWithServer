import type { NextFunction, Request, Response } from 'express';
import type { AppConfig } from '../config/env.js';
import type { UserRepository } from '../repositories/userRepository.js';
import { forbidden, unauthorized } from '../utils/errors.js';
import { verifyToken } from '../utils/jwt.js';
import { toPublicUser } from '../utils/mappers.js';

export function createAuthMiddleware(users: UserRepository, config: AppConfig) {
  const authenticate = (required: boolean) => {
    return (req: Request, _res: Response, next: NextFunction): void => {
      const header = req.header('authorization');
      if (!header) {
        if (required) {
          next(unauthorized());
          return;
        }
        next();
        return;
      }

      const [scheme, token] = header.split(' ');
      if (scheme !== 'Bearer' || !token) {
        next(unauthorized('Authorization header must be a Bearer token'));
        return;
      }

      try {
        const payload = verifyToken(token, config.jwtSecret);
        const user = users.findById(payload.sub);
        if (!user) {
          next(unauthorized('Invalid token'));
          return;
        }
        req.user = toPublicUser(user);
        next();
      } catch (error) {
        next(error);
      }
    };
  };

  return {
    requireAuth: authenticate(true),
    optionalAuth: authenticate(false),
    requireAdmin: (req: Request, _res: Response, next: NextFunction): void => {
      if (!req.user) {
        next(unauthorized());
        return;
      }
      if (req.user.role !== 'admin') {
        next(forbidden('Admin access required'));
        return;
      }
      next();
    },
  };
}
