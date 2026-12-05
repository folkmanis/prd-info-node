import {
  Body,
  Controller,
  Get,
  Patch,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import { ResponseWrapperInterceptor } from '../../lib/response-wrapper.interceptor.js';
import { Modules } from '../../login/index.js';
import { User, UsersService, Usr } from '../users/index.js';
import { ArchiveRecordDto } from './dto/archive-record.dto.js';
import { XmfJobsQueryDto } from './dto/xmf-jobs-filter.js';
import { XmfSearchService } from './xmf-search.service.js';
import { XmfUserPreferences } from './entities/xmf-user-preferences.js';
import { XmfUserPreferencesDto } from './dto/xmf-user-preferences.dto.js';

@Controller('xmf-search')
@Modules('xmf-search')
export class XmfSearchController {
  constructor(
    private readonly xmfSearch: XmfSearchService,
    private readonly usersService: UsersService,
  ) {}

  @Get('preferences')
  @ZodResponse({ type: XmfUserPreferencesDto })
  async getPreferences(
    @Usr('username') username: string,
  ): Promise<XmfUserPreferences> {
    return this.usersService.getModulePreferences(username, 'xmf-search');
  }

  @Get('count')
  @UseInterceptors(new ResponseWrapperInterceptor('count', { wrapZero: true }))
  async getCount(@Query() filter: XmfJobsQueryDto, @Usr() { username }: User) {
    return this.xmfSearch.getCount(filter, username);
  }

  @Get('facet')
  async getFacet(@Query() filter: XmfJobsQueryDto, @Usr() { username }: User) {
    return this.xmfSearch.findFacet(filter, username);
  }

  @Get('customers')
  async getCustomers() {
    return this.xmfSearch.findAllCustomers();
  }

  @ZodResponse({ type: [ArchiveRecordDto] })
  @Get()
  async search(@Query() filter: XmfJobsQueryDto, @Usr() { username }: User) {
    return this.xmfSearch.findJobs(filter, username);
  }

  @Patch('preferences')
  @ZodResponse({ type: XmfUserPreferencesDto })
  async setPreferences(
    @Usr('username') username: string,
    @Body() preferences: XmfUserPreferencesDto,
  ) {
    return this.usersService.setModulePreferences(
      username,
      'xmf-search',
      preferences,
    );
  }
}
