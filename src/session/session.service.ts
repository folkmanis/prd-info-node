import { Injectable } from '@nestjs/common';
import { ClientSession as MongoClientSession } from 'mongodb';
import { from, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SessionDaoService } from './session-dao.service.js';
import { UserSession } from './session.entity.js';

@Injectable()
export class SessionService {
  constructor(private readonly sessionDao: SessionDaoService) {}

  validateSession(id: string): Observable<boolean> {
    return from(this.sessionDao.findSession(id)).pipe(map((sess) => !!sess));
  }

  getUserSessions(username: string): Promise<UserSession[]> {
    return this.sessionDao.userSessions(username);
  }

  deleteUserSessions(username: string, sessionIds: string[]): Promise<number> {
    return this.sessionDao.deleteSessions(username, sessionIds);
  }

  deleteAllUserSessions(
    username: string,
    dbSession?: MongoClientSession,
  ): Promise<number> {
    return this.sessionDao.deleteAllUserSessions(username, dbSession);
  }
}
