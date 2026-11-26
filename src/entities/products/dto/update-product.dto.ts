import { createZodDto } from 'nestjs-zod';
import { ProductSchema } from '../entities/product.entity.js';
import { z } from 'zod';
import { optionalToNullable } from '../../../lib/optional-nullable.transform.js';
import { updateOperatorsTransform } from '../../../lib/update-operators.transform.js';

export const UpdateProductSchema = optionalToNullable(ProductSchema)
  .omit({ name: true })
  .partial()
  .pipe(updateOperatorsTransform);

export type UpdateProduct = z.infer<typeof UpdateProductSchema>;

export class UpdateProductDto extends createZodDto(UpdateProductSchema, {
  codec: true,
}) {}
