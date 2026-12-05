import { z } from 'zod';
import { UserSchema } from '../entities/user.interface.js';
import { createZodDto } from 'nestjs-zod';

export const SessionUserSchema = UserSchema.omit({
  userPreferences: true,
  avatar: true,
  tokens: true,
});
export type SessionUser = z.infer<typeof SessionUserSchema>;

export class SessionUserDto extends createZodDto(SessionUserSchema, {
  codec: true,
}) {}
