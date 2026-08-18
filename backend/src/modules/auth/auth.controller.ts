import { Body, Controller, Get, Post, UseGuards, Request } from '@nestjs/common';
import { AdminGuard } from './admin.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  /** Lets the admin shell confirm a stored token is still valid on load. */
  @Get('me')
  @UseGuards(AdminGuard)
  me(@Request() req: any) {
    return req.user;
  }
}
