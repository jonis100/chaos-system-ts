import { ApiProperty } from '@nestjs/swagger';

export class LoadStatsDto {
  @ApiProperty({ description: 'Whether load generation is currently running', example: true })
  is_running: boolean;

  @ApiProperty({ description: 'Current requests per second', example: 10 })
  rps: number;

  @ApiProperty({ description: 'Current create/redirect ratio', example: 0.3 })
  create_ratio: number;

  @ApiProperty({ description: 'Current error injection rate', example: 0.05 })
  error_injection_rate: number;

  @ApiProperty({ description: 'Total requests sent', example: 1234 })
  requests_sent: number;

  @ApiProperty({ description: 'Total errors encountered', example: 62 })
  errors_encountered: number;

  @ApiProperty({ description: 'Total URLs created', example: 370 })
  created_urls_count: number;
}
