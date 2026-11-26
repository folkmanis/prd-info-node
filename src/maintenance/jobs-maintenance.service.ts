import { Inject, Injectable, Logger } from '@nestjs/common';
import { Collection, MongoClient } from 'mongodb';
import { MONGO_CLIENT } from '../database/mongo-connection.provider.js';
import { JOBS_COLLECTION } from '../entities/jobs/dao/jobs-collection.provider.js';
import { JobSchema } from '../entities/jobs/entities/job.entity.js';
import {
  deleteEmptyDescription,
  deleteNullFields,
  testAgainstSchema,
} from './maintenance-tools.js';

const JOBS_COLLECTION_NAME = 'jobs';
const DEFAULT_UNIT = 'gab.';

const JOBS_SCHEMA: Record<string, any> = {
  bsonType: 'object',
  required: ['jobId', 'customer', 'receivedDate', 'name', 'jobStatus'],
  properties: {
    jobId: {
      bsonType: 'number',
    },
    receivedDate: {
      bsonType: 'date',
    },
    customer: {
      bsonType: 'string',
    },
    name: {
      bsonType: 'string',
    },
    invoiceId: {
      bsonType: 'string',
    },
    jobStatus: {
      bsonType: 'object',
      properties: {
        generalStatus: {
          bsonType: 'int',
        },
      },
    },
  },
};

@Injectable()
export class JobsMaintenanceService {
  private logger = new Logger('Jobs Maintenance');

  constructor(
    @Inject(JOBS_COLLECTION) private collection: Collection,
    @Inject(MONGO_CLIENT) private client: MongoClient,
  ) {}

  async performTasks() {
    await this.removeVersionField();
    await deleteNullFields(this.collection, this.logger);
    await deleteEmptyDescription(this.collection, this.logger, 'comment');
    await this.removeEmptyCommentFromProducts();
    await this.addJobStatus();
    await this.setJobStatusForCompletedJobs();
    await this.setDefaultUnit();
    await this.removeEmptyDropFolderFromProductionStages();
    await this.removeEmptyProductionStage();
    await this.setDefaultProductionStageMaterialCost();
    await this.removeEmptyFilenames();
    await this.removeEmptyFiles();
    await this.addEmptyProductArray();

    await testAgainstSchema(JobSchema, this.collection, this.logger);

    await this.createCollection();
    await this.createJobIndexes();
  }

  private async createCollection(): Promise<void> {
    try {
      await this.client.db().createCollection(JOBS_COLLECTION_NAME, {
        validator: {
          $jsonSchema: JOBS_SCHEMA,
        },
      });
    } catch (err) {
      return;
    }
  }

  private async addJobStatus() {
    this.logger.log('Adding missing jobStatus');
    const result = await this.collection.updateMany(
      {
        jobStatus: { $exists: false },
        invoiceId: { $exists: false },
      },
      {
        $set: { 'jobStatus.generalStatus': 20 },
      },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async setJobStatusForCompletedJobs() {
    this.logger.log('Set status for completed jobs');
    const result = await this.collection.updateMany(
      {
        invoiceId: { $exists: true },
      },
      {
        $set: { 'jobStatus.generalStatus': 50 },
      },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async removeVersionField() {
    this.logger.log('Removing _v field');
    const indexes = await this.collection.indexes();

    this.logger.log('Dropping index on _v field');
    for (const index of indexes) {
      if (index.key._v !== undefined && index.name) {
        this.logger.log(`Found index ${index.name}`);
        await this.collection.dropIndex(index.name);
        this.logger.log(`Index ${index.name} dropped`);
      }
    }
    const result = await this.collection.updateMany({}, { $unset: { _v: '' } });
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async setDefaultUnit() {
    this.logger.log('Setting default unit for products');
    const result = await this.collection.updateMany(
      {
        products: {
          $elemMatch: {
            name: { $exists: true },
            units: { $exists: false },
          },
        },
      },
      {
        $set: { 'products.$[].units': DEFAULT_UNIT },
      },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async setDefaultProductionStageMaterialCost() {
    this.logger.log('Setting default production stage material cost');
    const result = await this.collection.updateMany(
      { 'productionStages.0': { $exists: true } },
      {
        $set: {
          'productionStages.$[].materials.$[material].cost': 0,
        },
      },
      {
        arrayFilters: [{ 'material.cost': { $exists: false } }],
      },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async removeEmptyProductionStage() {
    this.logger.log('Removing emty production stages');
    const result = await this.collection.updateMany(
      {
        productionStages: { $exists: true },
        'productionStages.0': { $exists: false },
      },
      {
        $unset: { productionStages: '' },
      },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async addEmptyProductArray() {
    this.logger.log('Ensuring products field');
    const result = await this.collection.updateMany(
      { products: null },
      { $set: { products: [] } },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async removeEmptyCommentFromProducts() {
    this.logger.log('Removing emty comment from products');
    const result = await this.collection.updateMany({}, [
      {
        $set: {
          products: {
            $map: {
              input: '$products',
              as: 'product',
              in: {
                $cond: [
                  {
                    $in: ['$$product.comment', [null, '']],
                  },
                  {
                    $unsetField: {
                      field: 'comment',
                      input: '$$product',
                    },
                  },
                  '$$product',
                ],
              },
            },
          },
        },
      },
    ]);
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async removeEmptyFilenames() {
    this.logger.log('Removing empty fileNames from files');
    const result = await this.collection.updateMany(
      { 'files.fileNames': null },
      { $unset: { 'files.fileNames': true } },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async removeEmptyFiles() {
    this.logger.log('Removing empty files');
    const result = await this.collection.updateMany(
      { 'files.path': null, files: { $exists: true } },
      { $unset: { files: true } },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async removeEmptyDropFolderFromProductionStages() {
    this.logger.log('Removing empty dropFolder from production stages');
    const result = await this.collection.updateMany(
      { 'productionStages.0': { $exists: true } },
      [
        {
          $set: {
            productionStages: {
              $map: {
                input: '$productionStages',
                as: 'productionStage',
                in: {
                  $cond: [
                    {
                      $in: ['$$productionStage.dropFolder', [null]],
                    },
                    {
                      $unsetField: {
                        field: 'dropFolder',
                        input: '$$productionStage',
                      },
                    },
                    '$$productionStage',
                  ],
                },
              },
            },
          },
        },
      ],
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  async createJobIndexes(): Promise<string[]> {
    const resp = await this.collection.createIndexes([
      {
        key: { jobId: 1 },
        unique: true,
      },
      {
        key: { customer: 1 },
      },
      {
        key: { receivedDate: -1 },
      },
      {
        key: { invoiceId: 1 },
      },
      {
        key: { 'jobStatus.generalStatus': 1 },
      },
      {
        key: { 'productionStages.productionStatus': 1 },
      },
      {
        key: { 'production.category': 1 },
      },
    ]);

    this.logger.log('Jobs collection indexes created');

    return resp;
  }
}
