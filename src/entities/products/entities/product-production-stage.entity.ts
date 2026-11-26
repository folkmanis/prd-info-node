import { z } from 'zod';
import { idToObjectId } from '../../../lib/zod-validators.js';

export const ProductProductionStageMaterialSchema = z.object({
  materialId: idToObjectId,
  amount: z.number(),
  fixedAmount: z.number(),
});

export type ProductProductionStageMaterial = z.infer<
  typeof ProductProductionStageMaterialSchema
>;

export const ProductProductionStageSchema = z.object({
  productionStageId: idToObjectId,
  amount: z.number(),
  fixedAmount: z.number(),
  materials: z.array(ProductProductionStageMaterialSchema),
});

export type ProductProductionStage = z.infer<
  typeof ProductProductionStageSchema
>;
