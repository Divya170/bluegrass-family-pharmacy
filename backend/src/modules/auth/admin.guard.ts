import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

/** Protects every write route. Read routes powering the public site stay open. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const header: string = request.headers?.authorization ?? '';

    if (!header.toLowerCase().startsWith('bearer ')) {
      throw new UnauthorizedException('Sign in to the admin area to make this change.');
    }

    request.user = await this.auth.verify(header.slice(7).trim());
    return true;
  }
}
