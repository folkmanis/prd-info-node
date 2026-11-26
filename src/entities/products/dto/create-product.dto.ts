import { createZodDto } from 'nestjs-zod';
import { ProductSchema } from '../entities/product.entity.js';
import { z } from 'zod';

export const CreateProductSchema = ProductSchema;

export type CreateProduct = z.infer<typeof ProductSchema>;
export class CreateProductDto extends createZodDto(CreateProductSchema, {
  codec: true,
}) {}
