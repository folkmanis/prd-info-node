import { Inject, Injectable } from '@nestjs/common';
import { Collection, Filter, ObjectId, WithId } from 'mongodb';
import { CreateProduct } from '../dto/create-product.dto.js';
import { ProductList } from '../dto/product-list.dto.js';
import { UpdateProduct } from '../dto/update-product.dto.js';
import { CustomerProduct } from '../entities/customer-product.schema.js';
import { ProductProductionStage } from '../entities/product-production-stage.entity.js';
import { Product } from '../entities/product.entity.js';
import { PRODUCTS_COLLECTION } from './products-collection.provider.js';

@Injectable()
export class ProductsDaoService {
  constructor(
    @Inject(PRODUCTS_COLLECTION)
    private readonly collection: Collection<Product>,
  ) {}

  async insertOne(product: CreateProduct): Promise<WithId<Product> | null> {
    return this.collection.findOneAndReplace({ name: product.name }, product, {
      upsert: true,
      returnDocument: 'after',
    });
  }

  async updateOne(
    _id: ObjectId,
    update: UpdateProduct,
  ): Promise<WithId<Product> | null> {
    return this.collection.findOneAndUpdate({ _id }, update, {
      returnDocument: 'after',
    });
  }

  async deleteOne(_id: ObjectId): Promise<number> {
    const { deletedCount } = await this.collection.deleteOne({ _id });
    return deletedCount;
  }

  async getAll(
    filter: Filter<Product>,
    start = 0,
    limit?: number,
  ): Promise<WithId<ProductList>[]> {
    const projection = {
      _id: 1,
      category: 1,
      name: 1,
      inactive: 1,
    };
    return this.collection
      .find(filter, {
        projection,
        sort: ['name'],
        skip: start,
        limit,
      })
      .toArray();
  }

  async getOne(idOrName: ObjectId | string): Promise<WithId<Product> | null> {
    if (idOrName instanceof ObjectId) {
      return this.collection.findOne({ _id: idOrName });
    } else {
      return this.collection.findOne({ name: idOrName });
    }
  }

  async getCustomerProducts(customerName: string): Promise<CustomerProduct[]> {
    const allProductsPipeline = [
      {
        $addFields: {
          idx: {
            $indexOfArray: ['$prices.customerName', customerName],
          },
        },
      },
      {
        $addFields: {
          price: {
            $cond: {
              if: { $eq: ['$idx', -1] },
              then: undefined,
              else: {
                $arrayElemAt: ['$prices', '$idx'],
              },
            },
          },
          isPrice: {
            $toBool: { $add: ['$idx', 1] },
          },
        },
      },
      {
        $sort: {
          isPrice: -1,
          'price.lastUsed': -1,
          name: 1,
        },
      },
      {
        $project: {
          _id: 0,
          productName: '$name',
          category: 1,
          description: 1,
          customerName: '$price.customerName',
          price: '$price.price',
          lastUsed: '$price.lastUsed',
          units: 1,
        },
      },
    ];
    return this.collection
      .aggregate<CustomerProduct>(allProductsPipeline)
      .toArray();
  }

  async touchProduct(
    customer: string,
    productNames: string[],
  ): Promise<number> {
    const { modifiedCount } = await this.collection.updateMany(
      {
        name: { $in: productNames },
        'prices.customerName': customer,
      },
      {
        $currentDate: {
          'prices.$.lastUsed': true,
        },
      },
      {
        writeConcern: { w: 0 },
      },
    );

    return modifiedCount;
  }

  async validate(filter: Filter<Product>): Promise<1 | 0> {
    return this.collection.countDocuments(filter, { limit: 1 }) as Promise<
      1 | 0
    >;
  }

  async getProductionStages(name: string): Promise<ProductProductionStage[]> {
    const pipeline = [
      {
        $match: {
          name,
        },
      },
      {
        $unwind: {
          path: '$productionStages',
        },
      },
      {
        $replaceRoot: {
          newRoot: '$productionStages',
        },
      },
      {
        $lookup: {
          from: 'productionStages',
          localField: 'productionStageId',
          foreignField: '_id',
          as: 'stage',
        },
      },
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: [{ $arrayElemAt: ['$stage', 0] }, '$$ROOT'],
          },
        },
      },
      {
        $project: {
          stage: 0,
          _id: 0,
        },
      },
    ];
    return this.collection
      .aggregate<ProductProductionStage>(pipeline)
      .toArray();
  }
}
