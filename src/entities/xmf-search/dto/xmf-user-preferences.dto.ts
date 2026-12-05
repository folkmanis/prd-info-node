import { createZodDto } from 'nestjs-zod';
import { XmfUserPreferencesSchema } from '../entities/xmf-user-preferences.js';

export class XmfUserPreferencesDto extends createZodDto(
  XmfUserPreferencesSchema,
  { codec: true },
) {}
