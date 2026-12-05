import { createZodDto } from 'nestjs-zod';
import { UserListSchema } from '../entities/user.interface.js';

export class UserListDto extends createZodDto(UserListSchema.array(), {
  codec: true,
}) {}
