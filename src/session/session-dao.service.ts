import { Inject, Injectable } from '@nestjs/common';
import { Collection, ClientSession as MongoClientSession } from 'mongodb';
import { SessionEntity, UserSession } from './session.entity.js';
import { SESSION_COLLECTION } from './session.provider.js';

@Injectable()
export class SessionDaoService {
  constructor(
    @Inject(SESSION_COLLECTION)
    private readonly collection: Collection<SessionEntity>,
  ) {}

  async findSession(id: string): Promise<SessionEntity | null> {
    return this.collection.findOne({ _id: id });
  }

  async deleteSessions(
    username: string,
    sessionIds: string[],
  ): Promise<number> {
    const { deletedCount } = await this.collection.deleteMany({
      _id: { $in: sessionIds },
      'session.user.username': username,
    });
    return deletedCount || 0;
  }

  async userSessions(username: string): Promise<UserSession[]> {
    return this.collection
      .find<UserSession>(
        {
          'session.user.username': username,
        },
        {
          projection: {
            _id: 1,
            lastSeen: '$session.lastSeen',
          },
        },
      )
      .toArray();
  }

  async deleteAllUserSessions(
    userId: string,
    dbSession?: MongoClientSession,
  ): Promise<number> {
    const resp = await this.collection.deleteMany(
      {
        'session.user.username': userId,
      },
      { session: dbSession },
    );
    return resp.deletedCount || 0;
  }
}
