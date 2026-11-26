import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { idToObjectId } from '../../../lib/zod-validators.js';

export const JobsProductsTotalsSchema = z.object({
  _id: idToObjectId,
  name: z.string(),
  category: z.string(),
  description: z.string().optional(),
  inactive: z.boolean(),
  units: z.string(),
  sum: z.number(),
  count: z.number(),
  total: z.number(),
});
export type JobsProductsTotals = z.infer<typeof JobsProductsTotalsSchema>;

export class JobsProductsTotalsDto extends createZodDto(
  JobsProductsTotalsSchema.array(),
  { codec: true },
) {}
