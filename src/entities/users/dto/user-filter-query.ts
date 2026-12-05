import { Filter } from 'mongodb';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { regexSearch, stringToInt } from '../../../lib/zod-validators.js';
import { User } from '../entities/user.interface.js';

export const UserQuerySchema = z
  .object({
    name: regexSearch,
    start: stringToInt,
    limit: stringToInt,
  })
  .partial()
  .transform(({ start, limit, name }) => {
    const filter: Filter<User> = {};

    if (name) {
      filter.$or = [{ username: name }, { name: name }, { eMail: name }];
    }

    return {
      filter,
      start,
      limit,
    };
  });
export type UserQuery = z.infer<typeof UserQuerySchema>;

export class UserQueryDto extends createZodDto(UserQuerySchema, {
  codec: true,
}) {}
