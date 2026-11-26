import { z } from 'zod';
import { idToObjectId } from '../../../lib/zod-validators.js';

export const JobProductionStageMaterialSchema = z.object({
  materialId: idToObjectId,
  amount: z.number(),
  fixedAmount: z.number(),
  cost: z.number(),
});

export const JobProductionStageSchema = z.object({
  productionStageId: idToObjectId,
  materials: z.array(JobProductionStageMaterialSchema),
  amount: z.number(),
  fixedAmount: z.number(),
  productionStatus: z.number().int(),
  dropFolder: z.string().array().optional(),
});
