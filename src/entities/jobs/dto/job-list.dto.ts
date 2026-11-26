import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { JOB_CATEGORIES } from '../entities/job-categories.js';
import { JobSchema } from '../entities/job.entity.js';

export const JobListSchema = JobSchema.pick({
  jobId: true,
  customer: true,
  name: true,
  customerJobId: true,
  receivedDate: true,
  dueDate: true,
  products: true,
  invoiceId: true,
  jobStatus: true,
  comment: true,
}).extend({
  production: z.object({ category: JOB_CATEGORIES }),
  custCode: z.string().min(2).max(3).default('NUL'),
});
export type JobList = z.infer<typeof JobListSchema>;

export class JobListDto extends createZodDto(JobListSchema.array(), {
  codec: true,
}) {}
