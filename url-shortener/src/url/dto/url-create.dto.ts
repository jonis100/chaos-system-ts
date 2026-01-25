import { IsUrl, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UrlCreateDto {
  @ApiProperty({
    description: 'The URL to shorten',
    example: 'https://github.com/nestjs/nest',
  })
  @IsUrl()
  @IsNotEmpty()
  url: string;
}
