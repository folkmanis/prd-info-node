import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { JobSchema } from '../entities/job.entity.js';

const JobCreateSchema = JobSchema.omit({ jobId: true });
export type JobCreate = z.infer<typeof JobCreateSchema>;

export class JobCreateDto extends createZodDto(JobCreateSchema, {
  codec: true,
}) {}
