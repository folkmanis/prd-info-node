import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

export class JobCountDto extends createZodDto(
  z.object({ count: z.number().nonnegative() }),
) {}
