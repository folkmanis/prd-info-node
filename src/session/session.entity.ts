import { SessionData } from 'express-session';
import { z } from 'zod';
import { isoDatetimeToDate } from '../lib/zod-validators.js';
import { createZodDto } from 'nestjs-zod';

export interface SessionEntity {
  _id: string;
  expires: Date;
  session: SessionData;
}

export const UserSessionSchema = z.object({
  _id: z.string(),
  lastSeen: z.object({
    date: isoDatetimeToDate,
    ip: z.string(),
  }),
});
export type UserSession = z.infer<typeof UserSessionSchema>;

export class UserSessionDto extends createZodDto(UserSessionSchema, {
  codec: true,
}) {}
