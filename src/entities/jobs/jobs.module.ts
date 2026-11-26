import { Module } from '@nestjs/common';
import { FilesystemModule } from '../../filesystem/filesystem.module.js';
import { NotificationsModule } from '../../notifications/index.js';
import { PreferencesModule } from '../../preferences/preferences.module.js';
import { CountersModule } from '../counters/counters.module.js';
import { CustomersModule } from '../customers/customers.module.js';
import { ProductsModule } from '../products/products.module.js';
import { UsersModule } from '../users/index.js';
import {
  JOBS_COLLECTION,
  provideJobsCollection,
} from './dao/jobs-collection.provider.js';
import { JobsDao } from './dao/jobs-dao.service.js';
import { JobsInvoicesDao } from './dao/jobs-invoices-dao.service.js';
import { JobsProductsDaoService } from './dao/jobs-products-dao.service.js';
import { KastesJobsDao } from './dao/kastes-jobs-dao.js';
import { JobFilesController } from './job-files/job-files.controller.js';
import { JobFilesService } from './job-files/job-files.service.js';
import { JobsPreferencesController } from './jobs-preferences.controller.js';
import { JobsController } from './jobs.controller.js';
import { JobsService } from './jobs.service.js';
import { JobsProductsController } from './jobs-products.controller.js';
import { JobsInvoicesService } from './jobs-invoices.service.js';

@Module({
  imports: [
    FilesystemModule,
    CustomersModule,
    ProductsModule,
    NotificationsModule,
    UsersModule,
    PreferencesModule,
    CountersModule,
  ],
  controllers: [
    JobFilesController,
    JobsPreferencesController,
    JobsProductsController,
    JobsController,
  ],
  providers: [
    provideJobsCollection,
    JobsService,
    JobsInvoicesService,
    JobFilesService,
    JobsDao,
    JobsInvoicesDao,
    KastesJobsDao,
    JobsProductsDaoService,
  ],
  exports: [JobsService, JobsInvoicesService],
})
export class JobsModule {}
