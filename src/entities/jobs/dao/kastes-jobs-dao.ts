import { Inject, Injectable } from '@nestjs/common';
import { Collection } from 'mongodb';
import { KastesJobList } from '../dto/kastes-job-list.js';
import { Job } from '../entities/job.entity.js';
import { JOBS_COLLECTION } from './jobs-collection.provider.js';

@Injectable()
export class KastesJobsDao {
  constructor(
    @Inject(JOBS_COLLECTION) private readonly collection: Collection<Job>,
  ) {}

  async getKastesJobs(veikali: boolean): Promise<KastesJobList[]> {
    const pipeline = [
      { $match: { category: 'perforated paper' } },
      {
        $lookup: {
          from: 'kastes-kastes',
          localField: 'jobId',
          foreignField: 'pasutijums',
          as: 'kastes-kastes',
        },
      },
      {
        $addFields: { veikaliCount: { $size: '$kastes-kastes' } },
      },
      {
        $match: {
          veikaliCount: veikali ? { $gt: 0 } : { $eq: 0 },
        },
      },
      {
        $project: {
          _id: 0,
          jobId: 1,
          name: 1,
          receivedDate: 1,
          dueDate: 1,
          veikaliCount: 1,
        },
      },
    ];

    return this.collection.aggregate(pipeline).toArray() as Promise<
      KastesJobList[]
    >;
  }
}
