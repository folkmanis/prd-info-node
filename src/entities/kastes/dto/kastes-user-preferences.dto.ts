import { createZodDto } from 'nestjs-zod';
import { KastesUserPreferencesSchema } from '../entities/kastes-user-preferences.js';

export class KastesUserPreferencesDto extends createZodDto(
  KastesUserPreferencesSchema,
  { codec: true },
) {}
