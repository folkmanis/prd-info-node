import { Inject, Injectable, Logger } from '@nestjs/common';
import { COUNTERS_COLLECTION } from '../entities/counters/counters-collection.provider.js';
import { Collection } from 'mongodb';
import { COUNTER_TYPES } from '../entities/counters/counter.entity.js';

@Injectable()
export class CountersMaintenanceService {
  private logger = new Logger('Counters Maintenance');

  constructor(@Inject(COUNTERS_COLLECTION) private collection: Collection) {}

  async performTasks() {
    await this.createIndexes();
    await this.ensureKeys();
  }

  private async createIndexes() {
    this.logger.log('Ensuring indexes');

    if (await this.collection.indexExists('counter_1')) {
      this.logger.log('Index already existed');
      return;
    }

    const resp = await this.collection.createIndex('counter', {
      unique: true,
      name: 'counter_1',
    });

    this.logger.log(`Collection index ${resp} created`);

    return;
  }

  private async ensureKeys() {
    this.logger.log('Ensuring all keys');

    const keys = COUNTER_TYPES.options;

    const documents = await this.collection
      .find({ counter: { $in: keys } }, { projection: { counter: 1 } })
      .toArray();

    const existingKeys = new Set(documents.map((doc) => doc.counter as string));
    const missingKeys = keys.filter((key) => !existingKeys.has(key));

    if (missingKeys.length === 0) {
      this.logger.log('No missing keys');
      return;
    }

    await this.collection.insertMany(
      missingKeys.map((key) => ({ counter: key, lastId: 1 })),
    );

    this.logger.log(`Added missing keys ${missingKeys.join(', ')}`);
  }
}
