import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Setup Swagger
  const config = new DocumentBuilder()
    .setTitle('URL Shortener API')
    .setDescription('ChaosSystem - URL Shortener Service built with NestJS and TypeScript')
    .setVersion('1.0.0')
    .addTag('url-shortener')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('doc', app, document);

  const port = process.env.URL_SHORTENER_PORT || 8000;
  await app.listen(port);

  console.log(`URL Shortener service is running on: http://localhost:${port}`);
  console.log(`Swagger documentation available at: http://localhost:${port}/doc`);
}

bootstrap();
