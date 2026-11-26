import { ProductionSchema } from './job-categories.js';
import { JobProductSchema } from './job-product.entity.js';
import { JobProductionStageSchema } from './job-production-stage.entity.js';
import { z } from 'zod';
import { isoDatetimeToDate } from '../../../lib/zod-validators.js';

const JobStatusSchema = z.object({
  generalStatus: z.number().int(),
  timestamp: isoDatetimeToDate,
});

export const FilesSchema = z.object({
  path: z.array(z.string()),
  fileNames: z.array(z.string()).optional(),
});

export const JobSchema = z.object({
  jobId: z.number().int(),
  customer: z.string(),
  name: z.string(),
  receivedDate: isoDatetimeToDate,
  dueDate: isoDatetimeToDate,
  production: ProductionSchema,
  comment: z.string().optional(),
  customerJobId: z.string().optional(),
  jobStatus: JobStatusSchema,
  products: z.array(JobProductSchema),
  files: FilesSchema.optional(),
  productionStages: z.array(JobProductionStageSchema).optional(),
  invoiceId: z.string().optional(),
});
export type Job = z.infer<typeof JobSchema>;

export const KastesJobSchema = JobSchema.extend({
  production: z.getDiscriminatedOption(ProductionSchema, 'perforated paper'),
});
export type KastesJob = z.infer<typeof KastesJobSchema>;

const ReproJobSchema = JobSchema.extend({
  production: z.getDiscriminatedOption(ProductionSchema, 'repro'),
});
export type ReproJob = z.infer<typeof ReproJobSchema>;

const PrintJobSchema = JobSchema.extend({
  production: z.getDiscriminatedOption(ProductionSchema, 'print'),
});
export type PrintJob = z.infer<typeof PrintJobSchema>;

/* export const CURRENT_VERSION = 4;

export class JobStatus {
  @IsNumber()
  generalStatus: number;

  @Type(() => Date)
  @IsDate()
  timestamp: Date;
}

export class Files {
  @IsString({ each: true })
  path: string[];

  @IsString({ each: true })
  @IsOptional()
  fileNames?: string[];
}

export class Job {
  @Transform(({ value }) => new ObjectId(value), { toClassOnly: true })
  @IsObject()
  _id: ObjectId;

  @Equals(CURRENT_VERSION)
  _v: number = CURRENT_VERSION;

  @IsNumber()
  jobId: number;

  @IsString()
  customer: string;

  @IsString()
  name: string;

  @IsString()
  customerJobId?: string;

  @Type(() => Date)
  @IsDate()
  receivedDate: Date;

  @Type(() => Date)
  @IsDate()
  dueDate: Date;

  @IsString()
  @IsOptional()
  comment?: string;

  @IsString()
  @IsOptional()
  invoiceId?: string;

  @Type(() => JobProduct)
  @ValidateNested({ each: true })
  products: JobProduct[];

  @Type(() => JobStatus)
  @ValidateNested()
  jobStatus: JobStatus;

  @Type(() => Files)
  @ValidateNested()
  @IsOptional()
  files?: Files;

  @Type(() => JobProductionStage)
  @ValidateNested()
  @IsOptional()
  productionStages?: JobProductionStage[];

  @Type(() => ProductionCategory, {
    discriminator: {
      property: 'category',
      subTypes: [
        { value: ReproProduction, name: 'repro' },
        { value: KastesProduction, name: 'perforated paper' },
        { value: PrintProduction, name: 'print' },
      ],
    },
    keepDiscriminatorProperty: true,
  })
  // @IsOptional()
  @ValidateNested()
  production: ReproProduction | KastesProduction | PrintProduction;
}
 */
