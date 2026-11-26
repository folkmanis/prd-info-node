import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { optionalToNullable } from '../../../lib/optional-nullable.transform.js';
import { updateOperatorsTransform } from '../../../lib/update-operators.transform.js';
import { JobSchema } from '../entities/job.entity.js';

const JobBulkUpdateSchema = z
  .object({
    jobId: z.number(),
    ...optionalToNullable(JobSchema).omit({ jobId: true }).partial().shape,
  })
  .transform(({ jobId, ...update }, ctx) => {
    const result = updateOperatorsTransform.safeParse(update);
    if (result.success) {
      return {
        jobId,
        update: result.data,
      };
    } else {
      result.error.issues.forEach((issue) => ctx.addIssue(issue.message));
      return z.NEVER;
    }
  });

export type JobBulkUpdate = z.infer<typeof JobBulkUpdateSchema>;

export class JobBulkUpdateDto extends createZodDto(
  JobBulkUpdateSchema.array(),
  {
    codec: true,
  },
) {}

const JobBulkUpdateResponse = z.object({
  count: z.number().int().nonnegative(),
});
export class JobBulkUpdateResponseDto extends createZodDto(
  JobBulkUpdateResponse,
  { codec: true },
) {}
