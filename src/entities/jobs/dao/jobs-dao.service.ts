import { Inject, Injectable } from '@nestjs/common';
import {
  AnyBulkWriteOperation,
  Collection,
  Filter,
  SortDirection,
} from 'mongodb';
import { JobBulkUpdate } from '../dto/job-bulk-update.dto.js';
import { JobListUnwinded } from '../dto/job-list-unwinded.dto.js';
import { JobList } from '../dto/job-list.dto.js';
import { JobUpdate } from '../dto/update-job.dto.js';
import { Job } from '../entities/job.entity.js';
import { JOBS_COLLECTION } from './jobs-collection.provider.js';
import { JobSortOrder } from '../dto/job-query.js';

const DEFAULT_SORT: JobSortOrder = { jobId: -1 };

@Injectable()
export class JobsDao {
  constructor(
    @Inject(JOBS_COLLECTION) private readonly collection: Collection<Job>,
  ) {}

  getAll(
    filter: Filter<Job>,
    start?: number,
    limit?: number,
    sort = DEFAULT_SORT,
  ): Promise<JobList[]> {
    const aggr = findAllPipeline(filter, false, start, limit, sort);
    return this.collection.aggregate(aggr).toArray() as any;
  }

  getAllUnwinded(
    filter: Filter<Job>,
    start?: number,
    limit?: number,
    sort = DEFAULT_SORT,
  ): Promise<JobListUnwinded[]> {
    const aggr = findAllPipeline(filter, true, start, limit, sort);
    return this.collection.aggregate(aggr).toArray() as any;
  }

  getCount(filter: Filter<Job>): Promise<[{ count: number }]> {
    const pipeline = findAllPipeline(filter, false, 0, 0);
    pipeline.push({
      $count: 'count',
    });
    return this.collection.aggregate(pipeline).toArray() as Promise<
      [{ count: number }]
    >;
  }

  getCountUnwinded(filter: Filter<Job>): Promise<[{ count: number }]> {
    const pipeline = findAllPipeline(filter, true, 0, 0);
    pipeline.push({
      $count: 'count',
    });
    return this.collection.aggregate(pipeline).toArray() as Promise<
      [{ count: number }]
    >;
  }

  async getOne(jobId: number): Promise<Job | null> {
    return this.collection.findOne({ jobId });
  }

  async insertOne(job: Job): Promise<Job | null> {
    return this.collection.findOneAndReplace({ jobId: job.jobId }, job, {
      upsert: true,
      returnDocument: 'after',
    });
  }

  async updateJob(jobId: number, update: JobUpdate): Promise<Job | null> {
    return this.collection.findOneAndUpdate(
      {
        jobId,
        invoiceId: { $exists: false },
      },
      update,
      { returnDocument: 'after' },
    );
  }

  async updateJobs(jobsUpdate: JobBulkUpdate[]): Promise<number> {
    const operations: AnyBulkWriteOperation<Job>[] = jobsUpdate.map(
      ({ jobId, update }) => ({
        updateOne: {
          filter: { jobId },
          update,
          upsert: false,
        },
      }),
    );
    const { modifiedCount } = await this.collection.bulkWrite(operations);
    return modifiedCount;
  }
}

function findAllPipeline(
  filter: Filter<Job>,
  unwindProducts: boolean,
  start?: number,
  limit?: number,
  sort?: JobSortOrder,
): any[] {
  const aggr: any[] = [];
  if (unwindProducts) {
    aggr.push({
      $unwind: {
        path: '$products',
        includeArrayIndex: 'productsIdx',
        preserveNullAndEmptyArrays: false,
      },
    });
  }
  aggr.push({
    $match: filter,
  });
  aggr.push({
    $lookup: {
      from: 'customers',
      localField: 'customer',
      foreignField: 'customerName',
      as: 'custCode',
    },
  });
  aggr.push({
    $project: {
      _id: 0,
      jobId: 1,
      customer: 1,
      name: 1,
      customerJobId: 1,
      receivedDate: 1,
      dueDate: 1,
      products: 1,
      invoiceId: 1,
      jobStatus: 1,
      comment: 1,
      productsIdx: unwindProducts ? 1 : undefined,
      'production.category': 1,
      custCode: { $arrayElemAt: ['$custCode.code', 0] },
    },
  });
  if (sort) {
    aggr.push({ $sort: sort });
  }
  if (start) {
    aggr.push({
      $skip: start,
    });
  }
  if (limit) {
    aggr.push({
      $limit: limit,
    });
  }
  return aggr;
}
