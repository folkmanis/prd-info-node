import { z } from 'zod';

export const XmfUserPreferencesSchema = z.object({
  customers: z.array(z.string()),
});
export type XmfUserPreferences = z.infer<typeof XmfUserPreferencesSchema>;
