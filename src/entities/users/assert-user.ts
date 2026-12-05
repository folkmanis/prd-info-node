import { User, UserSchema } from './entities/user.interface.js';

export function assertUser(
  user: User | undefined | null,
  message = 'Invalid user',
): asserts user is User {
  if (!user) {
    throw new Error('Invalid user');
  }
  // UserSchema.encode(user, { error: () => message });
}
