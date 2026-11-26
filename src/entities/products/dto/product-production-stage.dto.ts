import { createZodDto } from 'nestjs-zod';
import { ProductProductionStageSchema } from '../entities/product-production-stage.entity.js';

export class ProductProductionStageDto extends createZodDto(
  ProductProductionStageSchema.array(),
  { codec: true },
) {}
