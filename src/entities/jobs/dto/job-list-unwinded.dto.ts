import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { JobProductSchema } from '../entities/job-product.entity.js';
import { JobListSchema } from './job-list.dto.js';

const JobListUnwindedSchema = z
  .object({
    ...JobListSchema.shape,
    productsIdx: z.number().int(),
    products: JobProductSchema,
  })
  .extend({});
export type JobListUnwinded = z.infer<typeof JobListUnwindedSchema>;

export class JobListUnwindedDto extends createZodDto(
  JobListUnwindedSchema.array(),
  { codec: true },
) {}
