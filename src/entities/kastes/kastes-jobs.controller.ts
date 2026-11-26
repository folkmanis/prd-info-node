import { Controller, Get, Query } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import { Modules } from '../../login/index.js';
import { JobQueryDto } from '../jobs/dto/job-query.js';
import { KastesJobDto } from '../jobs/dto/job.dto.js';
import {
  KastesJobList,
  KastesJobListDto,
} from '../jobs/dto/kastes-job-list.js';
import { KastesJob } from '../jobs/entities/job.entity.js';
import { JobId } from '../jobs/job-id.decorator.js';
import { JobsService } from '../jobs/jobs.service.js';

@Controller('kastes/jobs')
@Modules('kastes')
export class KastesJobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Get()
  @ZodResponse({ type: KastesJobListDto })
  async getKastesJobs(@Query() query: JobQueryDto): Promise<KastesJobList[]> {
    return this.jobsService.getKastesJobs();
  }

  @Get(':jobId')
  @ZodResponse({ type: KastesJobDto })
  async getKastesJob(@JobId() jobId: number): Promise<KastesJob> {
    return this.jobsService.getOne(jobId) as Promise<KastesJob>;
  }
}
