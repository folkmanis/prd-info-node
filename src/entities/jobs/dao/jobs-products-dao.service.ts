import { Inject, Injectable } from '@nestjs/common';
import { Collection, Filter, Sort } from 'mongodb';
import { JobProductsSortOrder } from '../dto/job-products-query.js';
import { JobsProductsTotals } from '../dto/jobs-products-totals.dto.js';
import { Job } from '../entities/job.entity.js';
import { JOBS_COLLECTION } from './jobs-collection.provider.js';

@Injectable()
export class JobsProductsDaoService {
  constructor(
    @Inject(JOBS_COLLECTION) private readonly collection: Collection<Job>,
  ) {}

  async getProductsTotals(
    { category, ...filter }: Filter<Job>,
    sort?: JobProductsSortOrder,
  ): Promise<JobsProductsTotals[]> {
    const pipeline: Record<string, any>[] = [
      {
        $match: filter,
      },
      {
        $unwind: { path: '$products' },
      },
      {
        $group: {
          _id: '$products.name',
          sum: { $sum: '$products.count' },
          count: { $sum: 1 },
          total: {
            $sum: {
              $multiply: ['$products.count', '$products.price'],
            },
          },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: 'name',
          as: 'productInfo',
        },
      },
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: [
              { $arrayElemAt: ['$productInfo', 0] },
              { sum: '$sum' },
              { count: '$count' },
              { total: '$total' },
            ],
          },
        },
      },
    ];
    if (category) {
      pipeline.push({
        $match: {
          category,
        },
      });
    }
    pipeline.push({
      $project: {
        prices: 0,
        paytraqId: 0,
        productionStages: 0,
      },
    });

    const $sort: Sort = sort ?? { name: 1 };
    pipeline.push({ $sort });

    return this.collection.aggregate(pipeline).toArray() as Promise<
      JobsProductsTotals[]
    >;
  }
}
