import bcrypt from 'bcryptjs';
import type { AppConfig } from '../config/env.js';
import type { UserRepository } from '../repositories/userRepository.js';
import type { PublicUser } from '../types/models.js';
import { conflict, unauthorized } from '../utils/errors.js';
import { signToken } from '../utils/jwt.js';
import { toPublicUser } from '../utils/mappers.js';

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly config: AppConfig,
  ) {}

  signup(username: string, password: string): { user: PublicUser; token: string } {
    if (this.users.findByUsername(username)) {
      throw conflict('Username already exists');
    }
    const passwordHash = bcrypt.hashSync(password, 10);
    const user = this.users.create(username, passwordHash, 'user');
    return this.issueSession(user.id);
  }

  login(username: string, password: string): { user: PublicUser; token: string } {
    const user = this.users.findByUsername(username);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      throw unauthorized('Invalid credentials');
    }
    return this.issueSession(user.id);
  }

  me(userId: number): PublicUser {
    const user = this.users.findById(userId);
    if (!user) {
      throw unauthorized('Invalid token');
    }
    return toPublicUser(user);
  }

  private issueSession(userId: number): { user: PublicUser; token: string } {
    const user = this.users.findById(userId);
    if (!user) {
      throw unauthorized('Invalid credentials');
    }
    const publicUser = toPublicUser(user);
    const token = signToken(
      { id: publicUser.id, username: publicUser.username, role: publicUser.role },
      this.config.jwtSecret,
      this.config.jwtExpiresIn,
    );
    return { user: publicUser, token };
  }
}
