import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import type { User } from '../../generated/prisma';
import { Request } from 'express';
import { Session } from 'express-session';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

interface RequestWithUser extends Request {
  user?: User;
  session: Session & {
    userId?: string;
  };
}

@Injectable()
export class AuthGuard implements CanActivate {
  public constructor(
    private readonly userService: UserService,
    private readonly reflector: Reflector,
  ) {}
  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    if (typeof request.session.userId === 'undefined')
      throw new UnauthorizedException('Пользователь не авторизован');

    const user = await this.userService.findById(request.session.userId);

    request.user = user;

    return true;
  }
}
