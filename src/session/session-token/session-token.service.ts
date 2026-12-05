import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Session } from 'express-session';
import { SessionUser } from '../../entities/users/index.js';
import { SessionTokenEntity } from './session-token.entity.js';

@Injectable()
export class SessionTokenService {
  constructor(private readonly jwtService: JwtService) {}

  token(session: Session, instanceId: string, user: SessionUser): string {
    const token: SessionTokenEntity = {
      sessionId: session.id,
      inst: instanceId,
      userId: user.username,
      modules: user.modules,
    };
    return this.jwtService.sign(token);
  }

  verify(token: string): SessionTokenEntity {
    return this.jwtService.verify(token);
  }
}
