import { createZodDto } from 'nestjs-zod';
import { ProductSchema } from '../entities/product.entity.js';
import { withIdSchema } from '../../../lib/zod-validators.js';

export class ProductDto extends createZodDto(withIdSchema(ProductSchema), {
  codec: true,
}) {}
