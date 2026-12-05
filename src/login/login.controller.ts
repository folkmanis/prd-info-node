import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Patch,
  Post,
  Req,
  Session,
  StreamableFile,
  UseGuards,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Request } from 'express';
import { Session as Sess } from 'express-session';
import { ZodResponse } from 'nestjs-zod';
import {
  PasswordPipe,
  SessionUser,
  SessionUserDto,
  UserDto,
  UserSelfChangeableDto,
  UsersService,
  Usr,
} from '../entities/users/index.js';
import { isFound } from '../lib/assertions.js';
import { ResponseWrapperInterceptor } from '../lib/response-wrapper.interceptor.js';
import { InstanceId } from '../preferences/instance-id.decorator.js';
import { SessionTokenService } from '../session/session-token/index.js';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { PublicRoute } from './public-route.decorator.js';
import { UpdateSessionUserInterceptor } from './update-session-user.interceptor.js';

@Controller('login')
export class LoginController {
  constructor(
    private readonly tokenService: SessionTokenService,
    private readonly usersService: UsersService,
  ) {}

  @UseGuards(LocalAuthGuard)
  @PublicRoute()
  @Post()
  @ZodResponse({ type: SessionUserDto })
  login(@Req() req: Request) {
    req.session.user = req.user as SessionUser;
    req.session.lastSeen = {
      ip: req.ip!,
      date: new Date(),
    };
    return req.session.user;
  }

  @Delete()
  @PublicRoute()
  @UseInterceptors(new ResponseWrapperInterceptor('response'))
  async logout(@Session() sess: Sess) {
    await new Promise((resolve) => sess.destroy(resolve));
    return 'logged out';
  }

  @Get('session-token')
  @UseInterceptors(
    UpdateSessionUserInterceptor,
    new ResponseWrapperInterceptor('data'),
  )
  generateToken(
    @Usr() user: SessionUser,
    @Session() session: Sess,
    @InstanceId() instanceId: string,
  ) {
    return this.tokenService.token(session, instanceId, user);
  }

  @Get('session-id')
  sessionId(@Session() session: Sess) {
    return {
      sessionId: session.id,
    };
  }

  @Get('avatar')
  async getAvatarPicture(@Usr() user: SessionUser) {
    const { avatar } = await this.usersService.getOneByUsername(user.username);
    if (!avatar) {
      throw new NotFoundException('No avatar picture for user');
    }

    return new StreamableFile(avatar.image.buffer, { type: avatar.type });
  }

  @Get()
  @UseInterceptors(UpdateSessionUserInterceptor)
  @ZodResponse({ type: SessionUserDto })
  user(@Usr() user: SessionUser | undefined) {
    return isFound(user);
  }

  @UsePipes(new ValidationPipe({ transform: true }), PasswordPipe)
  @UseInterceptors(UpdateSessionUserInterceptor)
  @ZodResponse({ type: UserDto })
  @Patch()
  async updateUser(
    @Usr() user: SessionUser,
    @Body() update: UserSelfChangeableDto,
  ) {
    return this.usersService.updateUser(user.username, update);
  }
}
