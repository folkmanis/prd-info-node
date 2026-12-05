import { JobsUserPreferencesSchema } from '../../jobs/entities/jobs-user-preferences.js';
import { XmfUserPreferencesSchema } from '../../xmf-search/entities/xmf-user-preferences.js';
import { KastesUserPreferencesSchema } from '../../kastes/entities/kastes-user-preferences.js';
import { z } from 'zod';

type ExtractOption<
  T extends readonly z.ZodObject[],
  K extends PropertyKey,
  V extends string,
> = Extract<T[number], { shape: Record<K, z.ZodLiteral<V>> }>;

const KastesUserPreferencesModuleSchema = z.object({
  module: z.literal('kastes'),
  options: KastesUserPreferencesSchema,
});
const JobsUserPreferencesModuleSchema = z.object({
  module: z.literal('jobs'),
  options: JobsUserPreferencesSchema,
});
const XmfUserPreferencesModuleSchema = z.object({
  module: z.literal('xmf-search'),
  options: XmfUserPreferencesSchema,
});
const MODULE_OPTIONS = [
  KastesUserPreferencesModuleSchema,
  JobsUserPreferencesModuleSchema,
  XmfUserPreferencesModuleSchema,
] as const;

export const UserPreferencesSchema = z.discriminatedUnion(
  'module',
  MODULE_OPTIONS,
);
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

export type UserPreferencesModuleKey = UserPreferences['module'];

// const settingsSchemas = Object.fromEntries(
//   MODULE_OPTIONS.map((option) => [
//     option.shape['module'].value,
//     option.shape.options,
//   ]),
// );

export type ModuleOption<K extends UserPreferencesModuleKey> = z.infer<
  ExtractOption<typeof MODULE_OPTIONS, 'module', K>
>['options'];

export const getModuleOptionSchema = <T extends UserPreferencesModuleKey>(
  key: T,
) => z.getDiscriminatedOption(UserPreferencesSchema, key).shape.options;
