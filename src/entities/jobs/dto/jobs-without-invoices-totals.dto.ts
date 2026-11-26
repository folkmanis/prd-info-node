import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

const JobsWithoutInvoicesTotalsSchema = z.object({
  _id: z.string(),
  jobs: z.number(),
  totals: z.number(),
  noPrice: z.number(),
});
export type JobsWithoutInvoicesTotals = z.infer<
  typeof JobsWithoutInvoicesTotalsSchema
>;

export class JobsWithoutInvoicesTotalsDto extends createZodDto(
  JobsWithoutInvoicesTotalsSchema.array(),
  { codec: true },
) {}
