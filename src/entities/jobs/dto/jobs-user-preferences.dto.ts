import { createZodDto } from 'nestjs-zod';
import { JobsUserPreferencesSchema } from '../entities/jobs-user-preferences.js';

export class JobsUserPreferencesDto extends createZodDto(
  JobsUserPreferencesSchema,
  { codec: true },
) {}
