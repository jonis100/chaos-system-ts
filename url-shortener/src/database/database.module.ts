import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShortenedUrl } from './shortened-url.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL || 'postgresql://urlshortener:urlshortener@postgres:5432/urlshortener',
      entities: [ShortenedUrl],
      synchronize: false, // Use migrations in production
      logging: false,
    }),
    TypeOrmModule.forFeature([ShortenedUrl]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
