import { createZodDto } from 'nestjs-zod';
import { UserSchema, withPasswordSchema } from '../entities/user.interface.js';

export class PasswordDto extends createZodDto(
  withPasswordSchema(UserSchema).pick({ password: true }),
) {}
