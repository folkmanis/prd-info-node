import { Binary } from 'mongodb';
import { z } from 'zod';
import { isoDatetimeToDate } from '../../../lib/zod-validators.js';
import { UserPreferencesSchema } from './user-preferences.js';
import { SYSTEM_MODULES } from '../../../preferences/index.js';

export const withPasswordSchema = <T extends Record<string, any>>(
  schema: z.ZodObject<T>,
) =>
  schema.extend({
    password: z.string(),
  });

export const AvatarSchema = z.object({
  image: z.instanceof(Binary),
  type: z.string(),
});
export const GoogleUserSchema = z.object({
  id: z.string(),
  email: z.email(),
  verified_email: z.boolean().optional(),
  name: z.string(),
  given_name: z.string().optional(),
  family_name: z.string(),
  picture: z.url(),
  hd: z.string().optional(),
});
export const GmailUserTokensSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  scope: z.string(),
  token_type: z.string(),
  id_token: z.string(),
  expiry_date: z.number(),
});

export const UserSchema = z.object({
  username: z.string(),
  last_login: isoDatetimeToDate.optional(),
  name: z.string(),
  modules: SYSTEM_MODULES.array(),
  prefersDarkMode: z.boolean(),
  userDisabled: z.boolean(),
  eMail: z.email({ pattern: z.regexes.html5Email }).optional(),
  avatar: AvatarSchema.optional(),
  google: GoogleUserSchema.optional(),
  tokens: GmailUserTokensSchema.optional(),
  userPreferences: z.array(UserPreferencesSchema),
});
export type User = z.infer<typeof UserSchema>;

export const UserListSchema = UserSchema.pick({
  username: true,
  name: true,
  last_login: true,
  modules: true,
  userDisabled: true,
});
export type UserList = z.infer<typeof UserListSchema>;
