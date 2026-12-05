import { Body, Controller, Get, Patch } from '@nestjs/common';
import { Modules } from '../../login/index.js';
import { Usr } from '../../session/index.js';
import { UsersService } from '../users/index.js';
import { ZodResponse } from 'nestjs-zod';
import { JobsUserPreferencesDto } from './dto/jobs-user-preferences.dto.js';
import { JobsUserPreferences } from './entities/jobs-user-preferences.js';

@Controller('jobs/preferences')
@Modules('jobs')
export class JobsPreferencesController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ZodResponse({ type: JobsUserPreferencesDto })
  async getPreferences(
    @Usr('username') username: string,
  ): Promise<JobsUserPreferences> {
    return this.usersService.getModulePreferences(username, 'jobs');
  }

  @Patch()
  @ZodResponse({ type: JobsUserPreferencesDto })
  async setPreferences(
    @Usr('username') username: string,
    @Body() preferences: JobsUserPreferencesDto,
  ) {
    return this.usersService.setModulePreferences(
      username,
      'jobs',
      preferences,
    );
  }
}
