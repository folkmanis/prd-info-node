import { z } from 'zod';

export const SYSTEM_MODULES = z.enum([
  'kastes',
  'system',
  'jobs',
  'paytraq',
  'calculations',
  'admin',
  'xmf-search',
  'xmf-upload',
  'jobs-admin',
  'transportation',
]);
export const SYSTEM_MODULES_KEYS = SYSTEM_MODULES.options;

export type SystemModules = z.infer<typeof SYSTEM_MODULES>;
