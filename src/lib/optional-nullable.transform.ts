import { z } from 'zod';

type OptionalToNullableShape<S extends z.ZodRawShape> = {
  [K in keyof S]: S[K] extends z.ZodOptional<infer U> ? z.ZodNullable<U> : S[K];
};
export const optionalToNullable = <T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
) =>
  z.object(
    Object.fromEntries(
      Object.entries(schema.shape).map(([key, value]) => [
        key,
        value instanceof z.ZodOptional ? value.nullable() : value,
      ]),
    ) as OptionalToNullableShape<T>,
  );
