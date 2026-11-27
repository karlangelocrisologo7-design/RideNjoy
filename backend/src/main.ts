import { BadRequestException, Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationError } from 'class-validator';
import helmet from 'helmet';
import { AppModule } from './app.module';

/** Turns nested class-validator errors into a flat list of messages. */
function flatten(errors: ValidationError[]): string[] {
  return errors.flatMap((e) => [...Object.values(e.constraints ?? {}), ...flatten(e.children ?? [])]);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.use(helmet()); // secure HTTP headers
  app.enableCors(); // allow the mobile app / browser clients from Lab 03
  app.setGlobalPrefix('api/v1'); // versioned base path from Lab 05

  // Input validation for every request body / query string, using the DTO classes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove properties that are not in the DTO
      forbidNonWhitelisted: true, // ...and reject the request if any were sent
      transform: true, // convert payloads to DTO instances and proper types
      exceptionFactory: (errors) => new BadRequestException({ message: 'Validation failed.', errors: flatten(errors) }),
    }),
  );

  const swagger = new DocumentBuilder()
    .setTitle('RideNJoy API')
    .setDescription('Transportation Route and Vehicle Tracking System - REST API v1')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger));

  const port = config.get<number>('PORT', 3000);
  await app.listen(port);
  Logger.log(`RideNJoy API running on http://localhost:${port}/api/v1`, 'Bootstrap');
  Logger.log(`Swagger docs at http://localhost:${port}/api/docs`, 'Bootstrap');
}
bootstrap();
