import { Injectable } from '@nestjs/common';
import { JobsInvoicesDao } from './dao/jobs-invoices-dao.service.js';
import { InvoiceProduct } from '../invoices/entities/invoice.entity.js';
import { JobsWithoutInvoicesTotals } from './dto/jobs-without-invoices-totals.dto.js';

@Injectable()
export class JobsInvoicesService {
  constructor(private readonly jobsInvoicesDao: JobsInvoicesDao) {}

  setInvoice(jobIds: number[], invoiceId: string): Promise<number[]> {
    return this.jobsInvoicesDao.setInvoice(jobIds, invoiceId);
  }

  async getInvoiceTotals(
    invoiceId: string,
    params: { detailedJobs?: boolean } = {},
  ): Promise<InvoiceProduct[]> {
    if (params.detailedJobs) {
      return this.jobsInvoicesDao.getInvoiceTotalsForEachJob(invoiceId);
    } else {
      return this.jobsInvoicesDao.getInvoiceTotals(invoiceId);
    }
  }

  async unsetInvoices(invoiceId: string): Promise<number> {
    return this.jobsInvoicesDao.unsetInvoices(invoiceId);
  }

  async jobsWithoutInvoiceTotals(): Promise<JobsWithoutInvoicesTotals[]> {
    return this.jobsInvoicesDao.jobsWithoutInvoiceTotals();
  }
}
