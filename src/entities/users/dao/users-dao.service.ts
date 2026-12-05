import { Inject, Injectable } from '@nestjs/common';
import {
  ChangeStreamUpdateDocument,
  Collection,
  Filter,
  MongoClient,
  WithId,
} from 'mongodb';
import { MONGO_CLIENT } from '../../../database/mongo-connection.provider.js';
import { UpdateUser } from '../dto/update-user.dto.js';
import {
  getModuleOptionSchema,
  ModuleOption,
  UserPreferencesModuleKey,
} from '../entities/user-preferences.js';
import { User, UserList } from '../entities/user.interface.js';
import { USER_COLLECTION } from './users.provider.js';
import { ClientSession as MongoClientSession } from 'mongodb';
import { watchCollectionChanges } from '../../../lib/watch-collection.js';
import { filter, map, Observable, tap } from 'rxjs';
import { CreateUser } from '../dto/create-user.dto.js';
import { SessionUser } from '../dto/session-user.js';

export type LoginCredentials = Partial<
  Record<'username' | 'password' | 'googleId', string>
>;

@Injectable()
export class UsersDaoService {
  constructor(
    @Inject(USER_COLLECTION) private collection: Collection<User>,
    @Inject(MONGO_CLIENT) private connection: MongoClient,
  ) {}

  async getOne(filter: Filter<User>): Promise<User | null> {
    return this.collection.findOne(filter, {
      projection: {
        _id: 0,
        password: 0,
      },
    });
  }

  async findAllUsers(
    filter: Filter<User>,
    start = 0,
    limit?: number,
  ): Promise<UserList[]> {
    const projection = {
      _id: 0,
      username: 1,
      name: 1,
      last_login: 1,
      modules: 1,
      userDisabled: 1,
    };
    return this.collection
      .find(filter, {
        projection,
        skip: start,
        limit,
        sort: { username: 1 },
      })
      .toArray();
  }

  async validationData<K extends keyof User>(key: K): Promise<User[K][]> {
    return this.collection
      .find(
        {},
        {
          projection: {
            [key]: 1,
            _id: 0,
          },
        },
      )
      .map((val) => val[key])
      .toArray();
  }

  async addOne(user: CreateUser): Promise<User | null> {
    return this.collection.findOneAndReplace(
      { username: user.username },
      user,
      {
        writeConcern: { w: 'majority' },
        returnDocument: 'after',
        upsert: true,
        projection: {
          _id: 0,
          password: 0,
        },
      },
    );
  }

  async updateOne(
    username: string,
    userUpdate: UpdateUser,
  ): Promise<User | null> {
    return this.collection.findOneAndUpdate({ username }, userUpdate, {
      writeConcern: { w: 'majority' },
      returnDocument: 'after',
      projection: {
        _id: 0,
        password: 0,
      },
    });
  }

  async deleteUser(
    username: string,
    dbSession?: MongoClientSession,
  ): Promise<number> {
    const { deletedCount } = await this.collection.deleteOne(
      { username },
      {
        writeConcern: { w: 'majority' },
        session: dbSession,
      },
    );
    return deletedCount;
  }

  async login({
    username,
    password,
    googleId,
  }: LoginCredentials): Promise<SessionUser | null> {
    const filter: Filter<User> = {
      userDisabled: { $not: { $eq: true } },
    };

    if (username && password) {
      filter.username = username;
      filter.password = password;
    }

    if (googleId) {
      filter['google.id'] = googleId;
    }

    const projection = {
      _id: 0,
      password: 0,
      userPreferences: 0,
      avatar: 0,
      tokens: 0,
    };

    return this.collection.findOneAndUpdate(
      filter,
      { $set: { last_login: new Date() } },
      {
        projection,
        returnDocument: 'after',
      },
    );
  }

  async getOneSessionUser(username: string): Promise<SessionUser | null> {
    const projection = {
      _id: 0,
      password: 0,
      userPreferences: 0,
      avatar: 0,
      tokens: 0,
    };
    return this.collection.findOne({ username }, { projection });
  }

  async getModuleUserPreferences<T extends UserPreferencesModuleKey>(
    username: string,
    moduleKey: T,
  ): Promise<ModuleOption<T>> {
    const pipeline = [
      {
        $match: { username },
      },
      {
        $unwind: { path: '$userPreferences' },
      },
      {
        $match: { 'userPreferences.module': moduleKey },
      },
      {
        $replaceRoot: { newRoot: '$userPreferences.options' },
      },
    ];
    const result = await this.collection.aggregate(pipeline).toArray();
    return getModuleOptionSchema(moduleKey).parse(result[0]) as ModuleOption<T>;
  }

  async updateModuleUserPreferences<T extends UserPreferencesModuleKey>(
    username: string,
    moduleKey: T,
    options: ModuleOption<T>,
  ): Promise<number> {
    const result = await this.collection.updateOne(
      { username, 'userPreferences.module': moduleKey },
      {
        $set: { 'products.$.options': options },
      },
    );

    return result.modifiedCount;
  }

  async validate(filter: Filter<User>): Promise<1 | 0> {
    return this.collection.countDocuments(filter, { limit: 1 }) as Promise<
      1 | 0
    >;
  }

  createClientSession(): MongoClientSession {
    return this.connection.startSession();
  }

  watchUserUpdates(): Observable<WithId<User>> {
    const pipeline = [
      {
        $match: {
          operationType: {
            $in: ['update'],
          },
        },
      },
    ];
    return watchCollectionChanges(this.collection, pipeline).pipe(
      filter((doc) => doc.operationType === 'update'),
      map(
        (doc: ChangeStreamUpdateDocument) => doc.fullDocument as WithId<User>,
      ),
    );
  }
}
