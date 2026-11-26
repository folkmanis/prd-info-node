import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { optionalToNullable } from '../../../lib/optional-nullable.transform.js';
import { updateOperatorsTransform } from '../../../lib/update-operators.transform.js';
import { MaterialSchema } from '../entities/material.entity.js';

export const UpdateMaterialSchema = optionalToNullable(MaterialSchema)
  .partial()
  .pipe(updateOperatorsTransform);
export type UpdateMaterial = z.infer<typeof UpdateMaterialSchema>;

export class UpdateMaterialDto extends createZodDto(UpdateMaterialSchema) {}
