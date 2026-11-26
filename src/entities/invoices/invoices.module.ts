import { Module } from '@nestjs/common';
import { CountersModule } from '../counters/counters.module.js';
import { CustomersModule } from '../customers/customers.module.js';
import { JobsModule } from '../jobs/jobs.module.js';
import { provideInvoicesCollection } from './dao/invoices-collection.provider.js';
import { InvoicesDao } from './dao/invoices-dao.service.js';
import { InvoicesController } from './invoices.controller.js';
import { InvoicesService } from './invoices.service.js';

@Module({
  controllers: [InvoicesController],
  providers: [provideInvoicesCollection, InvoicesDao, InvoicesService],
  imports: [JobsModule, CustomersModule, CountersModule],
})
export class InvoicesModule {}
