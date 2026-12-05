import { z } from 'zod';
import { isoDatetimeToDate } from '../../../lib/zod-validators.js';
import { JOB_CATEGORIES } from './job-categories.js';

export const JobsProductionFilterSchema = z
  .object({
    sort: z.string(),
    fromDate: isoDatetimeToDate,
    toDate: isoDatetimeToDate,
    jobStatus: z.array(z.number()),
    category: z.array(z.string()),
    customer: z.string(),
  })
  .partial();

export const QuickCreateJobSchema = z
  .object({
    customerName: z.string(),
    productName: z.string(),
  })
  .default({
    customerName: '',
    productName: '',
  });

export const GmailUserSettingsSchema = z.object({
  activeLabelId: z.array(z.string()).default(['CATEGORY_PERSONAL']),
});
export type GmailUserSettings = z.infer<typeof GmailUserSettingsSchema>;

export const SavedJobFilterSchema = z
  .object({
    fromDate: isoDatetimeToDate,
    toDate: isoDatetimeToDate,
    customer: z.string(),
    name: z.string(),
    productsName: z.string(),
    category: JOB_CATEGORIES,
    invoice: z.boolean(),
    jobStatus: z.array(z.number()),
    jobsId: z.array(z.number()),
    unwindProducts: z.boolean(),
    start: z.number().int().nonnegative(),
    limit: z.number().int().nonnegative(),
  })
  .partial();
export type SavedJobFilter = z.output<typeof SavedJobFilterSchema>;

export const JobsUserPreferencesSchema = z.object({
  jobsProductionQuery: JobsProductionFilterSchema,
  quickCreateJob: QuickCreateJobSchema,
  gmail: GmailUserSettingsSchema,
  jobListFilter: SavedJobFilterSchema,
});
export type JobsUserPreferences = z.infer<typeof JobsUserPreferencesSchema>;
