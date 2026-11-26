import {
  Controller,
  Get,
  Query,
  Res,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Response } from 'express';
import { Modules } from '../../login/index.js';
import { JobsService } from './jobs.service.js';
import { AllowNullResponse } from '../../lib/null-response.interceptor.js';
import { JobProductsQueryDto } from './dto/job-products-query.js';
import { ZodResponse } from 'nestjs-zod';
import { JobsProductsTotalsDto } from './dto/jobs-products-totals.dto.js';

@Controller('jobs/products')
@Modules('jobs')
export class JobsProductsController {
  constructor(private readonly service: JobsService) {}

  @Get('report')
  @AllowNullResponse()
  async jobProductsReport(
    @Query() query: JobProductsQueryDto,
    @Res() res: Response,
  ) {
    const pdf = await this.service.getJobProductsReport(
      query.filter,
      query.query,
      query.sort,
    );
    const stream = await pdf.getStream();
    res.contentType('application/pdf');
    stream.pipe(res);
    stream.end();
  }

  @Get('')
  @ZodResponse({ type: JobsProductsTotalsDto })
  async jobProducts(@Query() query: JobProductsQueryDto) {
    return this.service.getJobProductsTotals(query.filter, query.sort);
  }
}
