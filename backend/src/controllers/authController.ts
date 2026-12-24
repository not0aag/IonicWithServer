import type { Request, Response } from 'express';
import type { AuthService } from '../services/authService.js';
import type { CredentialsInput } from '../schemas/auth.js';
import { unauthorized } from '../utils/errors.js';

export class AuthController {
  constructor(private readonly auth: AuthService) {}

  signup = (req: Request, res: Response): void => {
    const { username, password } = req.body as CredentialsInput;
    const session = this.auth.signup(username, password);
    res.status(201).json({
      message: 'User created successfully',
      token: session.token,
      user: session.user,
    });
  };

  login = (req: Request, res: Response): void => {
    const { username, password } = req.body as CredentialsInput;
    const session = this.auth.login(username, password);
    res.json({
      message: 'Login successful',
      token: session.token,
      user: session.user,
    });
  };

  me = (req: Request, res: Response): void => {
    if (!req.user) {
      throw unauthorized();
    }
    res.json({ user: this.auth.me(req.user.id) });
  };
}
