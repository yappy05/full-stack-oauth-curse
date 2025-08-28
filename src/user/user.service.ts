import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { User } from '../../generated/prisma';
import { RegisterDto } from '../auth/dto/register.dto';
import { Public } from 'src/decorators/public.decorator';

@Injectable()
export class UserService {
  constructor(private readonly prismaService: PrismaService) {}

  @Public()
  public async findAll(): Promise<User[]> {
    return this.prismaService.user.findMany();
  }

  public async findById(id: string) {
    const user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
    });
    if (!user) throw new NotFoundException('пользователь с таким id не найден');
    return user;
  }

  public async findByEmail(email: string) {
    const user = await this.prismaService.user.findUnique({
      where: {
        email,
      },
    });
    return user;
  }

  public async create(dto: RegisterDto) {
    const user = await this.prismaService.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: dto.password,
      },
    });
    return user;
  }
}
