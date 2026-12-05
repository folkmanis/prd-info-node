import { Injectable } from '@nestjs/common';
import crypto from 'crypto';
import { SessionUser, UsersService } from '../entities/users/index.js';

@Injectable()
export class LoginService {
  constructor(private usersService: UsersService) {}

  async validateUser(username: string, password: string): Promise<SessionUser> {
    return this.usersService.login({
      username,
      password: crypto.createHash('sha256').update(password).digest('hex'),
    });
  }

  async validateGoogleId(googleId: string): Promise<SessionUser> {
    return this.usersService.login({ googleId });
  }
}
