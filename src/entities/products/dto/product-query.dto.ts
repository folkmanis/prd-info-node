import { Filter } from 'mongodb';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { regexSearch, stringToInt } from '../../../lib/zod-validators.js';
import { Product } from '../entities/product.entity.js';

export const ProductQuerySchema = z
  .object({
    disabled: z.stringbool(),
    start: stringToInt,
    limit: stringToInt,
    name: regexSearch,
  })
  .partial()
  .transform(({ start, limit, ...query }) => {
    const filter: Filter<Product> = {};
    if (!query.disabled) {
      filter.$or = [{ inactive: { $exists: false } }, { inactive: false }];
    }
    if (query.name) {
      filter.name = query.name;
    }

    return {
      start,
      limit,
      filter,
    };
  });

export class ProductQueryDto extends createZodDto(ProductQuerySchema) {}
