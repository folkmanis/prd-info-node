import { createZodDto } from 'nestjs-zod';
import { optionalToNullable } from '../../../lib/optional-nullable.transform.js';
import { updateOperatorsTransform } from '../../../lib/update-operators.transform.js';
import { UserSchema, withPasswordSchema } from '../entities/user.interface.js';

export const UserSelfChangeableSchema = optionalToNullable(
  withPasswordSchema(UserSchema),
)
  .pick({
    eMail: true,
    name: true,
    google: true,
    prefersDarkMode: true,
  })
  .partial()
  .pipe(updateOperatorsTransform);

export class UserSelfChangeableDto extends createZodDto(
  UserSelfChangeableSchema,
  {
    codec: true,
  },
) {}
