import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { optionalToNullable } from '../../../lib/optional-nullable.transform.js';
import { updateOperatorsTransform } from '../../../lib/update-operators.transform.js';
import { JobSchema } from '../entities/job.entity.js';

export const JobUpdateSchema = optionalToNullable(JobSchema)
  .omit({ jobId: true })
  .partial()
  .pipe(updateOperatorsTransform);
export type JobUpdate = z.infer<typeof JobUpdateSchema>;

export class JobUpdateDto extends createZodDto(JobUpdateSchema, {
  codec: true,
}) {}
