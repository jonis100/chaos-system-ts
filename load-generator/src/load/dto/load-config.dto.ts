import { IsNumber, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoadConfigDto {
  @ApiProperty({ description: 'Requests per second', example: 20, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  rps?: number;

  @ApiProperty({ description: 'Ratio of create vs redirect requests (0.0-1.0)', example: 0.4, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  create_ratio?: number;

  @ApiProperty({ description: 'Rate of intentional errors (0.0-1.0)', example: 0.1, required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  error_injection_rate?: number;
}

export class StartLoadDto {
  @ApiProperty({ description: 'Requests per second', example: 50, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  rps?: number;

  @ApiProperty({ description: 'Duration in seconds', example: 60, required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  duration?: number;
}
