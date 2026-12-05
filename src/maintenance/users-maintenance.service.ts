import { Inject, Injectable, Logger } from '@nestjs/common';
import { USER_COLLECTION } from '../entities/users/dao/users.provider.js';
import { Collection } from 'mongodb';
import {
  addDisabledField,
  deleteEmptyDescription,
  deleteNullFields,
  ensureField,
  testAgainstSchema,
} from './maintenance-tools.js';
import { UserSchema } from '../entities/users/index.js';

@Injectable()
export class UsersMaintenanceService {
  private logger = new Logger('Users Maintenance');
  constructor(@Inject(USER_COLLECTION) private collection: Collection) {}

  async performTasks() {
    await deleteEmptyDescription(this.collection, this.logger);
    await deleteNullFields(this.collection, this.logger);
    await addDisabledField(this.collection, this.logger, 'userDisabled');
    await ensureField(this.collection, 'prefersDarkMode', false, this.logger);
    await this.renameModules();
    await this.moveXmfPreferences();
    await this.unsetEmptyPreferences();

    await this.createIndexes();

    await testAgainstSchema(UserSchema, this.collection, this.logger);
  }

  private async renameModules() {
    this.logger.log('Moving modules record');
    const result = await this.collection.updateMany(
      { 'preferences.modules': { $exists: true } },
      {
        $rename: {
          'preferences.modules': 'modules',
        },
      },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async moveXmfPreferences() {
    this.logger.log('Moving xmf-customers settings');
    const result = await this.collection.updateMany(
      { 'preferences.customers': { $exists: true } },
      [
        {
          $set: {
            userPreferences: {
              $concatArrays: [
                { $ifNull: ['$userPreferences', []] },
                [
                  {
                    module: 'xmf-search',
                    options: {
                      customers: '$preferences.customers',
                    },
                  },
                ],
              ],
            },
          },
        },
        {
          $unset: 'preferences.customers',
        },
      ],
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async unsetEmptyPreferences() {
    this.logger.log('Removing empty preferences');
    const result = await this.collection.updateMany(
      { preferences: {} },
      { $unset: { preferences: true } },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async createIndexes() {
    this.logger.log('Ensuring indexes');
    await this.collection.createIndexes([
      {
        key: { username: 1 },
        name: 'username',
        unique: true,
      },
      {
        key: { 'google.id': 1 },
        name: 'googleId',
      },
      {
        key: { 'userPreferences.module': 1 },
        name: 'userPreferences',
      },
    ]);
  }
}
