import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { JobSchema } from '../entities/job.entity.js';

const KastesJobListSchema = JobSchema.pick({
  jobId: true,
  name: true,
  receivedDate: true,
  dueDate: true,
}).extend({
  veikaliCount: z.number(),
});
export type KastesJobList = z.infer<typeof KastesJobListSchema>;

export class KastesJobListDto extends createZodDto(
  KastesJobListSchema.array(),
  { codec: true },
) {}
