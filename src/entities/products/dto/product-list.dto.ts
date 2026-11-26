import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ProductSchema } from '../entities/product.entity.js';
import { withIdSchema } from '../../../lib/zod-validators.js';

export const ProductListSchema = ProductSchema.pick({
  category: true,
  name: true,
  inactive: true,
});

export type ProductList = z.infer<typeof ProductListSchema>;

export class ProductListDto extends createZodDto(
  withIdSchema(ProductListSchema).array(),
  { codec: true },
) {}
