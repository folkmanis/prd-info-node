import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { z } from 'zod';

export const JobId = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const paramName = data ?? 'jobId';
    const value = ctx.switchToHttp().getRequest().params[paramName];
    return z.coerce.number().int().nonnegative().parse(value);
  },
);
