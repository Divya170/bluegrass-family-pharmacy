import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Normalises every failure into one predictable shape so the Next.js client can
 * render field-level errors and banner errors without special-casing per route.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    let message = 'Something went wrong on our end. Please try again.';
    let fieldErrors: Record<string, string> | undefined;

    if (exception instanceof HttpException) {
      const body = exception.getResponse() as any;
      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body === 'object') {
        if (body.fieldErrors) fieldErrors = body.fieldErrors;
        if (Array.isArray(body.message)) {
          message = body.message[0];
          fieldErrors = fieldErrors ?? collapseValidationMessages(body.message);
        } else if (typeof body.message === 'string') {
          message = body.message;
        }
      }
    } else {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    }

    response.status(status).json({
      statusCode: status,
      message,
      ...(fieldErrors ? { fieldErrors } : {}),
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}

/** class-validator emits "field must be …" strings; group the first one per field. */
function collapseValidationMessages(messages: string[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const raw of messages) {
    const field = raw.split(' ')[0];
    if (field && !result[field]) result[field] = raw;
  }
  return result;
}
