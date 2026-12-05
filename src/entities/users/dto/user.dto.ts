import { createZodDto } from 'nestjs-zod';
import { UserSchema } from '../entities/user.interface.js';

const UserDtoSchema = UserSchema.omit({
  avatar: true,
  tokens: true,
  userPreferences: true,
});

export class UserDto extends createZodDto(UserDtoSchema, {
  codec: true,
}) {}
