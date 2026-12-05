import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { XmfSearchDao } from './dao/xmf-search.dao.js';
import { XmfJobsQuery } from './dto/xmf-jobs-filter.js';

@Injectable()
export class XmfSearchService {
  constructor(
    private xmfSearchDao: XmfSearchDao,
    private usersService: UsersService,
  ) {}

  async findJobs(filter: XmfJobsQuery, username: string) {
    const customers = await this.getCustomers(username);
    return this.xmfSearchDao.findJobs(filter, customers);
  }

  async getCount(filter: XmfJobsQuery, username: string) {
    const customers = await this.getCustomers(username);
    return this.xmfSearchDao.getCount(filter, customers);
  }

  async findFacet(filter: XmfJobsQuery, username: string) {
    const customers = await this.getCustomers(username);
    return this.xmfSearchDao.findFacet(filter, customers);
  }

  findAllCustomers() {
    return this.xmfSearchDao.findAllCustomers();
  }

  private async getCustomers(username: string): Promise<string[]> {
    const preferences = await this.usersService.getModulePreferences(
      username,
      'xmf-search',
    );
    return preferences.customers;
  }
}
