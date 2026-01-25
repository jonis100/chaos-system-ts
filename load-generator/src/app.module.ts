import { Module } from '@nestjs/common';
import { LoadModule } from './load/load.module';

@Module({
  imports: [LoadModule],
})
export class AppModule {}
