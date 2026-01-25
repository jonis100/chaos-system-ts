import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { UrlModule } from './url/url.module';
import { DatabaseModule } from './database/database.module';
import { ObservabilityModule } from './observability/observability.module';
import { LoggerMiddleware } from './common/middleware/logger.middleware';

@Module({
  imports: [ObservabilityModule, DatabaseModule, UrlModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
