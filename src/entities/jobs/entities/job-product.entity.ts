import { z } from 'zod';

export const JobProductSchema = z.object({
  name: z.string(),
  units: z.string(),
  price: z.number(),
  count: z.number(),
  comment: z.string().optional(),
});
export type JobProduct = z.infer<typeof JobProductSchema>;
