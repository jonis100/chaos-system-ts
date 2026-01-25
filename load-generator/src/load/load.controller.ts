import { Controller, Get, Post, Put, Body, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LoadService } from './load.service';
import { LoadConfigDto, StartLoadDto } from './dto/load-config.dto';
import { LoadStatsDto } from './dto/load-stats.dto';

@ApiTags('load-generator')
@Controller()
export class LoadController {
  constructor(private readonly loadService: LoadService) {}

  @Post('start')
  @ApiOperation({ summary: 'Start load generation' })
  @ApiResponse({ status: 200, description: 'Load generation started successfully' })
  @ApiResponse({ status: 400, description: 'Load generator already running' })
  async start(@Body(ValidationPipe) startLoadDto?: StartLoadDto) {
    return this.loadService.start(startLoadDto);
  }

  @Post('stop')
  @ApiOperation({ summary: 'Stop load generation' })
  @ApiResponse({ status: 200, description: 'Load generation stopped successfully' })
  stop() {
    return this.loadService.stop();
  }

  @Get('status')
  @ApiOperation({ summary: 'Get current load generation status and statistics' })
  @ApiResponse({ status: 200, description: 'Current status', type: LoadStatsDto })
  getStatus() {
    return this.loadService.getStats();
  }

  @Put('config')
  @ApiOperation({ summary: 'Update load generation configuration' })
  @ApiResponse({ status: 200, description: 'Configuration updated successfully' })
  updateConfig(@Body(ValidationPipe) config: LoadConfigDto) {
    return this.loadService.updateConfig(config);
  }

  @Post('reset')
  @ApiOperation({ summary: 'Reset statistics' })
  @ApiResponse({ status: 200, description: 'Statistics reset successfully' })
  reset() {
    return this.loadService.reset();
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  health() {
    return { status: 'healthy' };
  }
}
