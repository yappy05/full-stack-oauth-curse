import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Request } from 'express';
import type { User } from '../../generated/prisma';
import { RegisterDto } from './dto/register.dto';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly userService: UserService,
  ) {}

  public async register(req: Request, dto: RegisterDto) {
    const isExist = await this.userService.findByEmail(dto.email);
    if (isExist)
      throw new ConflictException('Пользователь с таким email уже существует');
    const user = await this.userService.create(dto);
    await this.saveSession(req, user);
    return user;
  }

  public async login(req: Request, dto: LoginDto) {
    const { email } = dto;
    const user = await this.userService.findByEmail(email);
    if (!user)
      throw new NotFoundException('Пользователь с таким email не найден');
    await this.saveSession(req, user);
  }

  public async logout(req: Request): Promise<void> {
    return new Promise((resolve, reject) => {
      req.session.destroy((err) => {
        if (err)
          reject(
            new InternalServerErrorException(
              'не получается установить соеденение с сервером',
            ),
          );
      });
      resolve();
    });
  }

  private async saveSession(req: Request, user: User): Promise<void> {
    req.session.userId = user.id;
    return new Promise((resolve, reject) => {
      req.session.save((err) => {
        if (err)
          reject(
            new InternalServerErrorException(
              'не получается установить соеденение с сервером',
            ),
          );
      });
      resolve();
    });
  }
}
