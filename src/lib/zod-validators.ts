import { formatISO } from 'date-fns';
import { ObjectId } from 'mongodb';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const stringToInt = z.codec(
  z.string().regex(z.regexes.integer),
  z.int(),
  {
    decode: (str) => Number.parseInt(str, 10),
    encode: (num) => num.toString(),
  },
);

export const regexSearch = z.codec(
  z.string(),
  z.object({
    $regex: z.string(),
    $options: z.string(),
  }),
  {
    decode: (str) => ({
      $regex: str,
      $options: 'i',
    }),
    encode: (val) => val.$regex,
  },
);

export const stringToArray = <T extends z.ZodType<unknown, string>>(
  schema: T,
) =>
  z.codec(z.string(), z.array(schema), {
    decode: (str) => str.split(',') as z.input<T>[],
    encode: (arr) => arr.join(','),
  });

export const inArraySchema = <T extends z.ZodType<unknown, string>>(
  schema: T,
) =>
  z.codec(
    z.string(),
    z.object({
      $in: z.array(schema),
    }),
    {
      decode: (str) => ({
        $in: str.split(',') as z.input<T>[],
      }),
      encode: (f) => f.$in.join(','),
    },
  );

export const idToObjectId = z.codec(
  z.string().length(24),
  z.instanceof(ObjectId),
  {
    decode: (val, ctx) => {
      try {
        return new ObjectId(val);
      } catch (error) {
        ctx.issues.push({
          code: 'custom',
          message: `${val} expected to be ObjectId instance or a string of 24 hex characters. Received ${val}`,
          input: val,
        });
      }
      return z.NEVER;
    },
    encode: (id) => id.toHexString(),
  },
);
export class ObjectIdDto extends createZodDto(idToObjectId) {}

export const withIdSchema = <T extends Record<string, any>>(
  schema: z.ZodObject<T>,
) =>
  schema.extend({
    _id: idToObjectId,
  });

export const isoDateToDate = z.codec(z.iso.date(), z.date(), {
  decode: (isoString) => new Date(isoString),
  encode: (date) => formatISO(date, { representation: 'date' }),
});

export const isoDatetimeToDate = z.codec(z.iso.datetime(), z.date(), {
  decode: (isoString) => new Date(isoString),
  encode: (date) => date.toISOString(),
});

const SORT_DIRECTION = z.union([z.literal(1), z.literal(-1)]);

export const sortOrderSchema = <T extends z.ZodEnum>(sortColumnsSchema: T) =>
  z.codec(z.string(), z.partialRecord(sortColumnsSchema, SORT_DIRECTION), {
    decode: (value) => {
      const [col, dir] = value.split(',');
      return {
        [col]: +(dir ?? 1) as 1 | -1,
      } as z.core.$InferZodRecordInput<
        T & z.core.$partial,
        typeof SORT_DIRECTION
      >;
    },
    encode: (sort) => `${Object.keys(sort)[0]},${Object.values(sort)[0]}`,
  });
export type SortOrder<T extends z.ZodEnum> = z.infer<
  ReturnType<typeof sortOrderSchema<T>>
>;
