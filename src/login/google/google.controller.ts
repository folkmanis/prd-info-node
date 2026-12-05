import {
  Controller,
  Get,
  Ip,
  Query,
  Redirect,
  Session,
  UseFilters,
  UseInterceptors,
} from '@nestjs/common';
import { Session as Sess, SessionData } from 'express-session';
import {
  AvatarSchema,
  GmailUserTokensSchema,
  GoogleUserSchema,
  User,
  UsersService,
  UserUpdateNotifyInterceptor,
} from '../../entities/users/index.js';
import { Oauth2Service } from '../../google/oauth2/oauth2.service.js';
import { AllowNullResponse } from '../../lib/null-response.interceptor.js';
import { LoginService } from '../../login/login.service.js';
import { PublicRoute } from '../public-route.decorator.js';
import {
  InvalidGoogleUserException,
  InvalidGoogleUserFilter,
} from './invalid-google-user.filter.js';

@Controller('login/google')
export class GoogleController {
  constructor(
    private loginService: LoginService,
    private oauth2Service: Oauth2Service,
    private usersService: UsersService,
  ) {}

  @PublicRoute()
  @Get()
  @UseFilters(InvalidGoogleUserFilter)
  @Redirect()
  async googleLogin(
    @Session() session: Sess & SessionData,
    @Query('redirect') redirect = '/',
    @Query('scope') scope?: string,
  ) {
    const scopes = scope?.split(' ') || [];

    const url = await this.oauth2Service.getAuthUrl(session.id, scopes);

    session.redirectPath = redirect;

    return {
      url,
    };
  }

  @PublicRoute()
  @Get('redirect')
  @UseFilters(InvalidGoogleUserFilter)
  @AllowNullResponse()
  @UseInterceptors(UserUpdateNotifyInterceptor)
  @Redirect('/')
  async googleRedirect(
    @Session() session: SessionData & Sess,
    @Ip() ip: string,
    @Query('state') state: string,
    @Query('code') code: string,
    @Query('error') error?: string,
  ) {
    if (error) {
      throw new InvalidGoogleUserException(error);
    }

    assertString(state);
    assertString(code, 'No response code from google received');

    const redirectPath = session.redirectPath;
    delete session.redirectPath;

    const tokens = await this.oauth2Service.getCredentials(
      code,
      state,
      session.id,
    );
    const profile = GoogleUserSchema.parse(
      await this.oauth2Service.getUserProfile(tokens),
    );
    assertString(profile.id, 'User has no id');

    if (!session.user) {
      try {
        session.user = await this.loginService.validateGoogleId(profile.id);
      } catch (error) {
        throw new InvalidGoogleUserException(error);
      }
    }

    const userUpdate: Partial<User> = {
      google: profile,
    };
    if (tokens.refresh_token) {
      userUpdate.tokens = GmailUserTokensSchema.parse(tokens);
    }

    const avatar =
      profile.picture &&
      (await this.oauth2Service.getUserPicture(profile.picture));
    if (avatar) {
      userUpdate.avatar = AvatarSchema.parse(avatar);
    }

    const user = await this.usersService.updateUser(session.user.username, [
      { $set: userUpdate },
    ]);

    if (!tokens.refresh_token) {
      tokens.refresh_token = user.tokens?.refresh_token;
    }
    session.tokens = tokens;

    session.lastSeen = {
      ip,
      date: new Date(),
    };

    if (typeof redirectPath === 'string') {
      return { url: redirectPath };
    }
  }
}

function assertString(
  value: unknown,
  message = 'Invalid params',
): asserts value is string {
  if (typeof value !== 'string') throw new InvalidGoogleUserException(message);
}
