import {
  Body,
  Controller,
  Get,
  Patch,
  Put,
  Query,
  Res,
  UseInterceptors,
} from '@nestjs/common';
import { Response } from 'express';
import { ZodResponse } from 'nestjs-zod';
import { AllowNullResponse } from '../../lib/null-response.interceptor.js';
import { ResponseWrapperInterceptor } from '../../lib/response-wrapper.interceptor.js';
import { Modules } from '../../login/index.js';
import { TouchProductInterceptor } from '../products/touch-product.interceptor.js';
import {
  JobBulkUpdateDto,
  JobBulkUpdateResponseDto,
} from './dto/job-bulk-update.dto.js';
import { JobQueryDto } from './dto/job-query.js';
import { JobDto } from './dto/job.dto.js';
import { JobFilesService } from './job-files/job-files.service.js';
import { JobId } from './job-id.decorator.js';
import { JobNotifyInterceptor } from './job-notify.interceptor.js';
import { JobsService } from './jobs.service.js';
import { JobCreateDto } from './dto/create-job.dto.js';
import { JobUpdateDto } from './dto/update-job.dto.js';
import { JobsInvoicesService } from './jobs-invoices.service.js';
import { JobsWithoutInvoicesTotalsDto } from './dto/jobs-without-invoices-totals.dto.js';
import { JobCountDto } from './dto/job-count.dto.js';
import { JobListDto } from './dto/job-list.dto.js';
import { JobListUnwindedDto } from './dto/job-list-unwinded.dto.js';

@Controller('jobs')
@Modules('jobs')
@UseInterceptors(JobNotifyInterceptor)
export class JobsController {
  constructor(
    private readonly jobsService: JobsService,
    private readonly jobFilesService: JobFilesService,
    private readonly jobsInvoicesService: JobsInvoicesService,
  ) {}

  @Patch(':jobId/createFolder')
  async createFolder(@JobId() jobId: number) {
    await this.jobFilesService.addFolderPathToJob(jobId);
    return this.jobsService.getOne(jobId);
  }

  @Patch(':jobId')
  @UseInterceptors(TouchProductInterceptor)
  @ZodResponse({ type: JobDto })
  async updateOne(@JobId() jobId: number, @Body() update: JobUpdateDto) {
    return this.jobsService.updateJob(jobId, update);
  }

  @Patch('')
  @ZodResponse({ type: JobBulkUpdateResponseDto })
  async updateMany(@Body() updates: JobBulkUpdateDto) {
    const count = await this.jobsService.updateJobs(updates);
    return { count };
  }

  @Put('')
  @UseInterceptors(TouchProductInterceptor)
  @ZodResponse({ type: JobDto })
  async insertOne(@Body() job: JobCreateDto) {
    return this.jobsService.createJob(job);
  }

  @Get('jobs-without-invoices-totals')
  @ZodResponse({ type: JobsWithoutInvoicesTotalsDto })
  async getInvoicesTotals() {
    return this.jobsInvoicesService.jobsWithoutInvoiceTotals();
  }

  @Get('count')
  @ZodResponse({ type: JobCountDto })
  async getJobsCount(@Query() query: JobQueryDto) {
    const count = await this.jobsService.getCount(query);
    return { count };
  }

  @Get('unwinded/count')
  @ZodResponse({ type: JobCountDto })
  async getJobsCountUnwinded(@Query() query: JobQueryDto) {
    const count = await this.jobsService.getCountUnwinded(query);
    return { count };
  }

  @Get('unwinded')
  @ZodResponse({ type: JobListUnwindedDto })
  async getJobsUnwinded(@Query() { filter, start, limit, sort }: JobQueryDto) {
    return this.jobsService.getAllUnwinded(filter, start, limit, sort);
  }

  @Get('report')
  @AllowNullResponse()
  async jobProductsReport(@Query() query: JobQueryDto, @Res() res: Response) {
    const pdf = await this.jobsService.getJobsReport(query);
    const stream = await pdf.getStream();
    res.contentType('application/pdf');
    stream.pipe(res);
    stream.end();
  }

  @Get(':jobId')
  @ZodResponse({ type: JobDto })
  async getJob(@JobId() jobId: number) {
    return this.jobsService.getOne(jobId);
  }

  @Get('')
  @ZodResponse({ type: JobListDto })
  async getJobs(@Query() { filter, start, limit, sort }: JobQueryDto) {
    return this.jobsService.getAll(filter, start, limit, sort);
  }
}
