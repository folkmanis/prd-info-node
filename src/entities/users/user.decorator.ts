import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { SessionUser } from './dto/session-user.js';

export const Usr = createParamDecorator<keyof SessionUser>(
  (key, ctx: ExecutionContext) => {
    const request: Request = ctx.switchToHttp().getRequest();
    const user = request.session.user;
    return key && user ? user[key] : user;
  },
);
