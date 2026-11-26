import { Filter } from 'mongodb';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { pickNotNull } from '../../../lib/pick-not-null.js';
import {
  inArraySchema,
  isoDatetimeToDate,
  regexSearch,
  SortOrder,
  sortOrderSchema,
  stringToInt,
} from '../../../lib/zod-validators.js';
import { JOB_CATEGORIES } from '../entities/job-categories.js';
import { Job } from '../entities/job.entity.js';

const invoiceSchema = z
  .stringbool({ truthy: ['1'], falsy: ['0'] })
  .transform((value) => ({ $exists: value }));

const SORT_COLUMNS = z.enum(['name', 'jobId']);
export type JobSortOrder = SortOrder<typeof SORT_COLUMNS>;

export const JobQuerySchema = z
  .object({
    fromDate: isoDatetimeToDate,
    toDate: isoDatetimeToDate,
    customer: z.string(),
    name: regexSearch,
    invoice: invoiceSchema,
    jobStatus: inArraySchema(stringToInt),
    jobsId: inArraySchema(stringToInt),
    productsName: regexSearch,
    category: JOB_CATEGORIES,
    start: stringToInt,
    limit: stringToInt,
    sort: sortOrderSchema(SORT_COLUMNS),
  })
  .partial()
  .transform((query) => {
    const {
      start,
      limit,
      sort,
      toDate,
      fromDate,
      invoice,
      jobsId,
      jobStatus,
      category,
      productsName,
      ...params
    } = query;
    const filter: Filter<Job> = pickNotNull({
      ...params,
      invoiceId: invoice,
      jobId: jobsId,
      'jobStatus.generalStatus': jobStatus,
      'production.category': category,
      'products.name': productsName,
    });

    if (fromDate || toDate) {
      filter.receivedDate = pickNotNull({
        $gte: fromDate,
        $lte: toDate,
      });
    }

    return {
      start,
      limit,
      filter,
      query,
      sort,
    };
  });
export type JobQuery = z.infer<typeof JobQuerySchema>;

export class JobQueryDto extends createZodDto(JobQuerySchema, {
  codec: true,
}) {}
