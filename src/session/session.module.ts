import { Module } from '@nestjs/common';
import { SessionDaoService } from './session-dao.service.js';
import { SessionTokenModule } from './session-token/session-token.module.js';
import { SessionService } from './session.service.js';
import { provideSessionCollection } from './session.provider.js';

@Module({
  imports: [SessionTokenModule],
  providers: [provideSessionCollection, SessionDaoService, SessionService],
  exports: [SessionService],
})
export class SessionModule {}
