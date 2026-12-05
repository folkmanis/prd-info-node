import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UsePipes,
} from '@nestjs/common';
import { ZodResponse, createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { DeletedCountDto } from '../../lib/delete-result.dto.js';
import { ValidateObjectKeyPipe } from '../../lib/validate-object-key.pipe.js';
import { ValidationResultDto } from '../../lib/validation-result.dto.js';
import { stringToArray } from '../../lib/zod-validators.js';
import { Modules } from '../../login/index.js';
import { UserSessionDto } from '../../session/session.entity.js';
import { SessionService } from '../../session/session.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { PasswordDto } from './dto/password-dto.class.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserQueryDto } from './dto/user-filter-query.js';
import { UserListDto } from './dto/user-list.dto.js';
import { UserDto } from './dto/user.dto.js';
import { User } from './entities/user.interface.js';
import { PasswordPipe } from './password.pipe.js';
import { UsersService } from './users.service.js';

class SessionIdsDto extends createZodDto(stringToArray(z.string()), {
  codec: true,
}) {}

@Controller('users')
@Modules('admin')
@UsePipes(PasswordPipe)
export class UsersController {
  constructor(
    private usersService: UsersService,
    private sessionService: SessionService,
  ) {}

  @ZodResponse({ type: ValidationResultDto })
  @Get('validate/:property')
  async getProperty(
    @Param('property', new ValidateObjectKeyPipe<User>('username', 'name'))
    key: keyof Pick<User, 'name' | 'username'>,
    @Query('value') value: string,
  ) {
    return this.usersService.validateProperty(key, value);
  }

  @Get(':id/sessions')
  @ZodResponse({ type: [UserSessionDto] })
  async getSessions(@Param('id') username: string) {
    return this.sessionService.getUserSessions(username);
  }

  @Get(':id')
  @ZodResponse({ type: UserDto })
  async getOne(@Param('id') username: string) {
    return this.usersService.getOneByUsername(username);
  }

  @Get()
  @ZodResponse({ type: UserListDto })
  async getAll(@Query() { filter, start, limit }: UserQueryDto) {
    return this.usersService.getAll(filter, start, limit);
  }

  @Put()
  @ZodResponse({ type: UserDto })
  async addUser(@Body() user: CreateUserDto) {
    return this.usersService.createUser(user);
  }

  @Post(':id/firestore/upload')
  @ZodResponse({ type: createZodDto(z.object({ updatedCount: z.number() })) })
  async copyToFirestore(@Param('id') username: string) {
    return this.usersService.createFirestoreUser(username);
  }

  @Patch(':id/password')
  @ZodResponse({ type: UserDto })
  async updatePassword(
    @Param('id') username: string,
    @Body() { password }: PasswordDto,
  ) {
    return this.usersService.updatePassword(username, password);
  }

  @Patch(':id')
  @ZodResponse({ type: UserDto })
  async updateUser(@Param('id') username: string, @Body() user: UpdateUserDto) {
    return this.usersService.updateUser(username, user);
  }

  @Delete(':id/session')
  @ZodResponse({ type: DeletedCountDto })
  async deleteSession(
    @Param('id') username: string,
    @Query('ids') sessionIds: SessionIdsDto,
  ) {
    return this.sessionService.deleteUserSessions(username, sessionIds);
  }

  @Delete(':id')
  @ZodResponse({ type: DeletedCountDto })
  async deleteUser(@Param('id') username: string) {
    return this.usersService.deleteUser(username);
  }
}
