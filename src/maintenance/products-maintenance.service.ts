import { Inject, Injectable, Logger } from '@nestjs/common';
import { Collection } from 'mongodb';
import { PRODUCTS_COLLECTION } from '../entities/products/dao/products-collection.provider.js';
import {
  addDisabledField,
  deleteEmptyDescription,
  deleteNullFields,
  testAgainstSchema,
} from './maintenance-tools.js';
import { ProductSchema } from '../entities/products/entities/product.entity.js';

const DEFAULT_UNIT = 'gab.';

@Injectable()
export class ProductsMaintenanceService {
  private logger = new Logger('Products Maintenance');

  constructor(@Inject(PRODUCTS_COLLECTION) private collection: Collection) {}

  async performTasks() {
    await this.createIndexes();
    await this.ensureUnits();
    await deleteEmptyDescription(this.collection, this.logger);
    await deleteNullFields(this.collection, this.logger);
    await addDisabledField(this.collection, this.logger, 'inactive');
    await this.removeEmptyProductionStage();
    await this.unsetNullishLastUsed();
    await testAgainstSchema(ProductSchema, this.collection, this.logger);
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

  private async ensureUnits() {
    this.logger.log('Ensuring units');
    const result = await this.collection.updateMany(
      { units: { $exists: false } },
      { $set: { units: DEFAULT_UNIT } },
    );
    this.logger.log(
      `Processed ${result.matchedCount}, updated ${result.modifiedCount} records`,
    );
  }

  private async unsetNullishLastUsed() {
    this.logger.log('Removing emty lastUsed');
    const result = await this.collection.updateMany(
      { 'prices.lastUsed': null },
      [
        {
          $set: {
            prices: {
              $map: {
                input: '$prices',
                as: 'price',
                in: {
                  $cond: [
                    { $eq: ['$$price.lastUsed', null] },
                    { $unsetField: { field: 'lastUsed', input: '$$price' } },
                    '$$price',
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

  private async createIndexes() {
    this.logger.log('Creating indexes');
    await this.collection.createIndexes([
      {
        key: { category: 1 },
      },
      {
        key: { name: 1 },
        unique: true,
      },
      {
        key: {
          _id: 1,
          'prices.0': 1,
        },
        name: 'prices',
        unique: true,
      },
    ]);
  }
}
