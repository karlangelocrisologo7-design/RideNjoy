import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { QueryFailedError } from 'typeorm';

/**
 * Every error uses the Standard Error Response format from Laboratory 05:
 * { "success": false, "statusCode", "message", "errors": [...], "timestamp" }
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Something went wrong. Please try again later.';
    let errors: string[] = [];

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body = exception.getResponse() as string | { message?: string | string[]; errors?: string[] };
      if (typeof body === 'string') {
        message = body;
      } else {
        if (Array.isArray(body.message)) {
          message = 'Validation failed.';
          errors = body.message;
        } else {
          message = body.message ?? exception.message;
        }
        if (body.errors) errors = body.errors;
      }
      if (statusCode === HttpStatus.TOO_MANY_REQUESTS && message.startsWith('ThrottlerException')) {
        message = 'Too many requests. Please wait a minute and try again.';
      }
    } else if (exception instanceof QueryFailedError) {
      const code = (exception as QueryFailedError & { code?: string }).code;
      if (code === 'ER_DUP_ENTRY') {
        statusCode = HttpStatus.CONFLICT;
        message = 'A record with the same unique value already exists.';
      } else if (code?.startsWith('ER_ROW_IS_REFERENCED')) {
        statusCode = HttpStatus.CONFLICT;
        message = 'This record is still used by other records.';
      } else {
        this.logger.error(exception.message);
      }
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    }

    if (errors.length === 0) errors = [message];
    res.status(statusCode).json({ success: false, statusCode, message, errors, timestamp: new Date().toISOString() });
  }
}
