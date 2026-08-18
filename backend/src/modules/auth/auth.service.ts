import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

export interface AuthResult {
  accessToken: string;
  user: { email: string; role: 'admin' };
  expiresIn: string;
}

/**
 * Single-operator auth. The pharmacy has one back-office login, so credentials
 * live in environment config rather than a users table.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<AuthResult> {
    const email = this.config.get<string>('ADMIN_EMAIL', 'admin@bluegrasspharmacy.test');
    const password = this.config.get<string>('ADMIN_PASSWORD', 'bluegrass-admin');

    const emailMatches = dto.email.trim().toLowerCase() === email.trim().toLowerCase();
    const passwordMatches = dto.password === password;

    if (!emailMatches || !passwordMatches) {
      throw new UnauthorizedException('That email and password combination did not match.');
    }

    const expiresIn = '12h';
    const accessToken = await this.jwt.signAsync(
      { sub: email, role: 'admin' },
      { expiresIn },
    );

    return { accessToken, user: { email, role: 'admin' }, expiresIn };
  }

  async verify(token: string): Promise<{ email: string; role: string }> {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; role: string }>(token);
      return { email: payload.sub, role: payload.role };
    } catch {
      throw new UnauthorizedException('Your session has expired. Sign in again to continue.');
    }
  }
}
