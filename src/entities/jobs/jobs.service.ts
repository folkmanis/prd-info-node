import { Injectable } from '@nestjs/common';
import { Filter, SortDirection } from 'mongodb';
import { TCreatedPdf } from 'pdfmake';
import { isFound } from '../../lib/assertions.js';
import { JobsSettings } from '../../preferences/interfaces/module-settings/job-settings.js';
import { PreferencesService } from '../../preferences/preferences.service.js';
import { CountersService } from '../counters/counters.service.js';
import { JobsDao } from './dao/jobs-dao.service.js';
import { JobsProductsDaoService } from './dao/jobs-products-dao.service.js';
import { JobCreate } from './dto/create-job.dto.js';
import { JobBulkUpdate } from './dto/job-bulk-update.dto.js';
import { JobListUnwinded } from './dto/job-list-unwinded.dto.js';
import { JobList } from './dto/job-list.dto.js';
import {
  JobProductsQuery,
  JobProductsSortOrder,
} from './dto/job-products-query.js';
import { JobQuery, JobSortOrder } from './dto/job-query.js';
import { JobUpdate } from './dto/update-job.dto.js';
import { Job } from './entities/job.entity.js';
import { jobProductsReport } from './job-products-report/job-products-report.js';
import { jobsReport } from './jobs-report/jobs-report.js';
import { KastesJobList } from './dto/kastes-job-list.js';
import { KastesJobsDao } from './dao/kastes-jobs-dao.js';
import { JobsProductsTotals } from './dto/jobs-products-totals.dto.js';
import { SortOrder } from '../../lib/zod-validators.js';

@Injectable()
export class JobsService {
  constructor(
    private readonly jobsDao: JobsDao,
    private readonly jobsProductsDao: JobsProductsDaoService,
    private readonly counters: CountersService,
    private readonly preferencesService: PreferencesService,
    private readonly kastesJobsDao: KastesJobsDao,
  ) {}

  getAll(
    filter: Filter<Job>,
    start?: number,
    limit?: number,
    sort?: JobSortOrder,
  ): Promise<JobList[]> {
    return this.jobsDao.getAll(filter, start, limit, sort);
  }

  getAllUnwinded(
    filter: Filter<Job>,
    start?: number,
    limit?: number,
    sort?: JobSortOrder,
  ): Promise<JobListUnwinded[]> {
    return this.jobsDao.getAllUnwinded(filter, start, limit, sort);
  }

  getKastesJobs(veikali = false): Promise<KastesJobList[]> {
    return this.kastesJobsDao.getKastesJobs(veikali);
  }

  async getJobsReport(query: JobQuery): Promise<TCreatedPdf> {
    const { filter } = query.filter;

    const totals = await this.jobsProductsDao.getProductsTotals({ filter });
    const jobs = await this.getAllUnwinded(filter, 0, undefined, {
      jobId: 1,
    });

    const preferences = await this.getPreferences();

    return jobsReport(query, jobs, totals, preferences);
  }

  async getCount(filter: Filter<Job>): Promise<number> {
    const result = await this.jobsDao.getCount(filter);
    return result[0]?.count ?? 0;
  }

  async getCountUnwinded(filter: Filter<Job>): Promise<number> {
    const result = await this.jobsDao.getCountUnwinded(filter);
    return result[0]?.count ?? 0;
  }

  getOne(jobId: number): Promise<Job> {
    return isFound(this.jobsDao.getOne(jobId), `Job ${jobId} not found`);
  }

  async createJob(job: JobCreate): Promise<Job> {
    const jobId = await this.counters.getNextId('lastJobId');
    return isFound(this.jobsDao.insertOne({ jobId, ...job }));
  }

  updateJob(jobId: number, update: JobUpdate): Promise<Job> {
    return isFound(this.jobsDao.updateJob(jobId, update));
  }

  updateJobs(updates: JobBulkUpdate[]): Promise<number> {
    return this.jobsDao.updateJobs(updates);
  }

  /*   async getJobsTotals(jobIds: number[]) {
    return this.jobsInvoicesDao.getJobsTotals(jobIds);
  }
 */
  /*   async getMaterialsTotals(filter: Filter<Job>) {
    return this.jobsMaterialsDao.getMaterialsTotals(filter);
  }
 */

  async getJobProductsTotals(
    filter: Filter<Job>,
    sort?: JobProductsSortOrder,
  ): Promise<JobsProductsTotals[]> {
    return this.jobsProductsDao.getProductsTotals(filter, sort);
  }

  async getJobProductsReport(
    filter: Filter<Job>,
    query: JobProductsQuery['query'],
    sort?: JobProductsSortOrder,
  ) {
    const data = await this.jobsProductsDao.getProductsTotals(filter, sort);
    return jobProductsReport(query, data);
  }

  private async getPreferences(): Promise<JobsSettings> {
    return this.preferencesService.getModulePreferences('jobs');
  }
}
