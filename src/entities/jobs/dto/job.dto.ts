import { createZodDto } from 'nestjs-zod';
import { JobSchema, KastesJobSchema } from '../entities/job.entity.js';

export class JobDto extends createZodDto(JobSchema, { codec: true }) {}

export class KastesJobDto extends createZodDto(KastesJobSchema, {
  codec: true,
}) {}
