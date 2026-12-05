import { z } from 'zod';

export const KastesUserPreferencesSchema = z.object({
  pasutijums: z.number().optional(),
});
export type KastesUserPreferences = z.infer<typeof KastesUserPreferencesSchema>;
