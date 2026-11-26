import { endOfDay, startOfDay } from 'date-fns';
import { Filter } from 'mongodb';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { pickNotNull } from '../../../lib/pick-not-null.js';
import {
  inArraySchema,
  isoDateToDate,
  SortOrder,
  sortOrderSchema,
  stringToInt,
} from '../../../lib/zod-validators.js';
import { JOB_CATEGORIES } from '../entities/job-categories.js';
import { Job } from '../entities/job.entity.js';

const SORT_COLUMNS = z.enum([
  'name',
  'category',
  'units',
  'sum',
  'count',
  'total',
]);
export type JobProductsSortOrder = SortOrder<typeof SORT_COLUMNS>;

const JobProductsQuerySchema = z
  .object({
    fromDate: isoDateToDate,
    toDate: isoDateToDate,
    jobStatus: inArraySchema(stringToInt),
    category: inArraySchema(JOB_CATEGORIES),
    customer: z.string(),
    sort: sortOrderSchema(SORT_COLUMNS),
  })
  .partial()
  .transform((query) => {
    const { sort, fromDate, toDate, jobStatus, ...rest } = query;
    const filter = { ...rest } as Filter<Job>;
    if (fromDate || toDate) {
      filter['receivedDate'] = pickNotNull({
        $gte: fromDate && startOfDay(fromDate),
        $lte: toDate && endOfDay(toDate),
      });
    }
    if (jobStatus) {
      filter['jobStatus.generalStatus'] = jobStatus;
    }

    return {
      sort,
      filter,
      query,
    };
  });
export type JobProductsQuery = z.infer<typeof JobProductsQuerySchema>;

export class JobProductsQueryDto extends createZodDto(JobProductsQuerySchema, {
  codec: true,
}) {}
