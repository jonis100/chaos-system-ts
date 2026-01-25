import { ApiProperty } from '@nestjs/swagger';

export class UrlStatsDto {
  @ApiProperty({ description: 'The short code', example: 'aBc123' })
  short_code: string;

  @ApiProperty({ description: 'The original URL', example: 'https://github.com/nestjs/nest' })
  original_url: string;

  @ApiProperty({ description: 'Creation timestamp', example: '2025-01-06T10:30:00.000Z' })
  created_at: string;

  @ApiProperty({ description: 'Number of times accessed', example: 42 })
  access_count: number;
}
