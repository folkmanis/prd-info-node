import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { SessionUser } from '../entities/users/index.js';
import { LoginService } from './login.service.js';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private loginService: LoginService) {
    super();
  }

  async validate(
    username: string,
    password: string,
  ): Promise<SessionUser | null> {
    return this.loginService.validateUser(username, password);
  }
}
