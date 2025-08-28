import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { RegisterDto } from '../auth/dto/register.dto';
import { Authorization } from '../decorators/authorized.decorator';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Authorization('ADMIN')
  @Get('by-id/:id')
  findById(@Param('id') id: string) {
    return this.userService.findById(id);
  }

  @Get('by-email/:id')
  findByEmail(@Param('email') email: string) {
    return this.userService.findById(email);
  }

  @Post()
  create(@Body() dto: RegisterDto) {
    return this.userService.create(dto);
  }
}
