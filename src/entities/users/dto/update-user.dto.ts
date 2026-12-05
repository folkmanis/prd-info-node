import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { optionalToNullable } from '../../../lib/optional-nullable.transform.js';
import { updateOperatorsTransform } from '../../../lib/update-operators.transform.js';
import { UserSchema } from '../entities/user.interface.js';

export const UpdateUserSchema = optionalToNullable(UserSchema)
  .omit({ username: true })
  .partial()
  .pipe(updateOperatorsTransform);
export type UpdateUser = z.infer<typeof UpdateUserSchema>;

export class UpdateUserDto extends createZodDto(UpdateUserSchema, {
  codec: true,
}) {}
