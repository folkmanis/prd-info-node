import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { UserSchema, withPasswordSchema } from '../entities/user.interface.js';

const CreateUserSchema = withPasswordSchema(UserSchema);

export type CreateUser = z.infer<typeof CreateUserSchema>;

export class CreateUserDto extends createZodDto(CreateUserSchema, {
  codec: true,
}) {}
