import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { JOB_CATEGORIES } from '../../jobs/entities/job-categories.js';
import { isoDatetimeToDate } from '../../../lib/zod-validators.js';

export const CustomerProductSchema = z.object({
  productName: z.string(),
  category: JOB_CATEGORIES,
  units: z.string(),
  description: z.string().optional(),
  customerName: z.string().optional(),
  price: z.number().optional(),
  lastUsed: isoDatetimeToDate.optional(),
});
export type CustomerProduct = z.infer<typeof CustomerProductSchema>;
export class CustomerProductDto extends createZodDto(
  CustomerProductSchema.array(),
  { codec: true },
) {}
