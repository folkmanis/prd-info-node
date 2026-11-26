import { z } from 'zod';
import { isoDatetimeToDate } from '../../../lib/zod-validators.js';
import { JOB_CATEGORIES } from '../../jobs/entities/job-categories.js';
import { ProductProductionStageSchema } from './product-production-stage.entity.js';

export const ProductPriceSchema = z.object({
  customerName: z.string(),
  price: z.number(),
  lastUsed: isoDatetimeToDate.optional(),
});

export const ProductSchema = z.object({
  name: z.string(),
  inactive: z.boolean(),
  category: JOB_CATEGORIES,
  description: z.string().optional(),
  units: z.string(),
  prices: ProductPriceSchema.array(),
  productionStages: ProductProductionStageSchema.array().optional(),
  paytraqId: z.number().optional(),
});
export type Product = z.infer<typeof ProductSchema>;
