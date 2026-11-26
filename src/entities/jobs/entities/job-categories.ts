import { z } from 'zod';

export const JOB_CATEGORIES = z.enum(['repro', 'perforated paper', 'print']);
export type JobCategories = z.infer<typeof JOB_CATEGORIES>;

const ReproProductionSchema = z.object({
  category: JOB_CATEGORIES.extract(['repro']),
});
export type ReproProduction = z.infer<typeof ReproProductionSchema>;

const KastesProductionSchema = z.object({
  category: JOB_CATEGORIES.extract(['perforated paper']),
});
export type KastesProduction = z.infer<typeof KastesProductionSchema>;

const PrintProductionSchema = z.object({
  category: JOB_CATEGORIES.extract(['print']),
});
export type PrintProduction = z.infer<typeof PrintProductionSchema>;

export const ProductionSchema = z.discriminatedUnion('category', [
  ReproProductionSchema,
  KastesProductionSchema,
  PrintProductionSchema,
]);

export type Production = z.infer<typeof ProductionSchema>;
