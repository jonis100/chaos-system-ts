import { ApiProperty } from '@nestjs/swagger';

export class UrlResponseDto {
  @ApiProperty({ description: 'The generated short code', example: 'aBc123' })
  short_code: string;

  @ApiProperty({ description: 'The complete short URL', example: 'http://localhost:8000/aBc123' })
  short_url: string;

  @ApiProperty({ description: 'The original URL', example: 'https://github.com/nestjs/nest' })
  original_url: string;
}
