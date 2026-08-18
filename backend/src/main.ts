import 'reflect-metadata';
import { BadRequestException, Logger, ValidationError, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: false });
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: config.get<string>('CORS_ORIGIN', 'http://localhost:3000').split(','),
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      // Key failures by property so the client can attach each message to its input.
      exceptionFactory: (errors: ValidationError[]) => {
        const fieldErrors: Record<string, string> = {};
        const collect = (list: ValidationError[], prefix = '') => {
          for (const error of list) {
            const path = prefix ? `${prefix}.${error.property}` : error.property;
            const first = Object.values(error.constraints ?? {})[0];
            if (first && !fieldErrors[path]) fieldErrors[path] = first;
            if (error.children?.length) collect(error.children, path);
          }
        };
        collect(errors);
        const [firstMessage] = Object.values(fieldErrors);
        return new BadRequestException({
          message: firstMessage ?? 'Please check the highlighted fields before submitting.',
          fieldErrors,
        });
      },
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  const port = Number(config.get('PORT', 4000));
  await app.listen(port);
  new Logger('Bootstrap').log(`API listening on http://localhost:${port}/api`);
}

bootstrap();
