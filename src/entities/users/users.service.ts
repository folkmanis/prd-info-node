import { Injectable } from '@nestjs/common';
import { Filter, WithId } from 'mongodb';
import { Observable } from 'rxjs';
import { isFound } from '../../lib/assertions.js';
import { ValidationResult } from '../../lib/validation-result.dto.js';
import { SessionService } from '../../session/session.service.js';
import { LoginCredentials, UsersDaoService } from './dao/users-dao.service.js';
import { CreateUser } from './dto/create-user.dto.js';
import { UpdateUser } from './dto/update-user.dto.js';
import {
  ModuleOption,
  UserPreferencesModuleKey,
} from './entities/user-preferences.js';
import { User, UserList } from './entities/user.interface.js';
import { UsersFirestoreService } from './users-firestore.service.js';
import { SessionUser } from './dto/session-user.js';

@Injectable()
export class UsersService {
  constructor(
    private usersDao: UsersDaoService,
    private usersFirestore: UsersFirestoreService,
    private sessionService: SessionService,
  ) {}

  async getOneByUsername(username: string): Promise<User> {
    const user = await this.usersDao.getOne({ username });
    return isFound(user);
  }

  async getOneByEmail(email: string): Promise<User> {
    const user = await this.usersDao.getOne({ 'preferences.eMail': email });
    return isFound(user);
  }

  async getAll(
    filter: Filter<User>,
    start = 0,
    limit?: number,
  ): Promise<UserList[]> {
    return this.usersDao.findAllUsers(filter, start, limit);
  }

  async createUser(userCreate: CreateUser): Promise<User> {
    const user = await this.usersDao.addOne(userCreate);
    return isFound(user);
  }

  async createFirestoreUser(
    username: string,
  ): Promise<{ updatedCount: number }> {
    const user = await this.getOneByUsername(username);
    const updatedCount = await this.usersFirestore.setUser(user);
    return { updatedCount };
  }

  async updateUser(username: string, update: UpdateUser): Promise<User> {
    const user = await this.usersDao.updateOne(username, update);
    return isFound(user);
  }

  async updatePassword(username: string, passwordHash: string): Promise<User> {
    const user = await this.usersDao.updateOne(username, [
      { $set: { password: passwordHash } },
    ]);
    return isFound(user);
  }

  async deleteUser(username: string): Promise<number> {
    const user = await this.getOneByUsername(username);
    await this.usersFirestore.deleteUser(user);

    const dbSession = this.usersDao.createClientSession();

    const deletedCount = await this.usersDao.deleteUser(username, dbSession);
    await this.sessionService.deleteAllUserSessions(username, dbSession);

    await dbSession.endSession();

    return deletedCount;
  }

  async getSessionUser(username: string): Promise<SessionUser | null> {
    const user = await this.usersDao.getOneSessionUser(username);
    return isFound(user);
  }

  async login(credentials: LoginCredentials): Promise<SessionUser> {
    const user = await this.usersDao.login(credentials);
    return isFound(user);
  }

  async getModulePreferences<T extends UserPreferencesModuleKey>(
    username: string,
    moduleKey: T,
  ): Promise<ModuleOption<T>> {
    return this.usersDao.getModuleUserPreferences(username, moduleKey);
  }

  async setModulePreferences<T extends UserPreferencesModuleKey>(
    username: string,
    moduleKey: T,
    preferences: ModuleOption<T>,
  ): Promise<ModuleOption<T>> {
    await this.usersDao.updateModuleUserPreferences(
      username,
      moduleKey,
      preferences,
    );
    return this.getModulePreferences(username, moduleKey);
  }

  async validateProperty<K extends keyof Pick<User, 'name' | 'username'>>(
    key: K,
    value: User[K],
  ): Promise<ValidationResult> {
    const filter = { [key]: new RegExp(`^${value}$`, 'i') };
    const result = await this.usersDao.validate(filter);
    return { valid: result === 0, property: key, value };
  }

  watchDocumentUpdates(): Observable<WithId<User>> {
    return this.usersDao.watchUserUpdates();
  }
}
