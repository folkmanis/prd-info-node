import { Body, Controller, Get, Patch } from '@nestjs/common';
import { Modules } from '../../login/index.js';
import { Usr } from '../../session/index.js';
import { UsersService } from '../users/index.js';
import { ZodResponse } from 'nestjs-zod';
import { KastesUserPreferencesDto } from './dto/kastes-user-preferences.dto.js';

@Controller('kastes/preferences')
@Modules('kastes')
export class KastesPreferencesController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ZodResponse({ type: KastesUserPreferencesDto })
  async getPreferences(@Usr('username') username: string) {
    return this.usersService.getModulePreferences(username, 'kastes');
  }

  @Patch()
  @ZodResponse({ type: KastesUserPreferencesDto })
  async setPreferences(
    @Usr('username') username: string,
    @Body() preferences: KastesUserPreferencesDto,
  ) {
    return this.usersService.setModulePreferences(
      username,
      'kastes',
      preferences,
    );
  }
}
