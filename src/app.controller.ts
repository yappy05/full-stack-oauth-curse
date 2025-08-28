import {
  Controller,
  Delete,
  Get,
  InternalServerErrorException,
  Post,
  Req,
  Put,
} from '@nestjs/common';
import { Request } from 'express';

@Controller()
export class AppController {
  @Post()
  setCookie(@Req() req: Request) {
    req.session.userId = '1234';
    req.session.save((err) => {
      if (err) throw new InternalServerErrorException('no connect');
    });
  }

  @Get()
  getCookie(@Req() req: Request) {
    return req.session;
  }

  @Delete()
  deleteCookie(@Req() req: Request) {
    req.session.destroy((err) => {
      if (err) throw new InternalServerErrorException('no connect');
    });
    return true;
  }

  @Put()
  async updateCookie(@Req() req: Request) {
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) reject(new InternalServerErrorException('no connect'));
        else resolve();
      });
    });
    return req.session;
  }
}
