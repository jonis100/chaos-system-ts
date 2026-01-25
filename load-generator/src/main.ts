import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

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
    .setTitle('Load Generator API')
    .setDescription('ChaosSystem - Load Generator Service for testing and chaos engineering')
    .setVersion('1.0.0')
    .addTag('load-generator')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('doc', app, document);

  const port = process.env.LOAD_GENERATOR_PORT || 8001;
  await app.listen(port);

  console.log(`Load Generator service is running on: http://localhost:${port}`);
  console.log(`Swagger documentation available at: http://localhost:${port}/doc`);
}

bootstrap();
