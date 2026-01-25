import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Res,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { UrlService } from './url.service';
import { UrlCreateDto } from './dto/url-create.dto';
import { UrlResponseDto } from './dto/url-response.dto';
import { UrlStatsDto } from './dto/url-stats.dto';
import { MetricsService } from '../observability/metrics.service';

@ApiTags('url-shortener')
@Controller()
export class UrlController {
  constructor(
    private readonly urlService: UrlService,
    private readonly metricsService: MetricsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get service information' })
  @ApiResponse({ status: 200, description: 'Service information' })
  getInfo() {
    return {
      service: 'URL Shortener',
      version: '1.0.0',
      description: 'TypeScript/NestJS implementation of chaosSystem',
    };
  }

  @Post('shorten')
  @ApiOperation({ summary: 'Create a shortened URL' })
  @ApiResponse({ status: 200, description: 'URL successfully shortened', type: UrlResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid URL' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async shortenUrl(@Body(ValidationPipe) urlCreateDto: UrlCreateDto) {
    const startTime = Date.now();
    try {
      const result = await this.urlService.createShortUrl(urlCreateDto);
      this.metricsService.recordRequestDuration('POST', '/shorten', Date.now() - startTime);
      return result;
    } catch (error) {
      this.metricsService.recordRequestDuration('POST', '/shorten', Date.now() - startTime);
      throw error;
    }
  }

  @Get('stats/:shortCode')
  @ApiOperation({ summary: 'Get statistics for a shortened URL' })
  @ApiParam({ name: 'shortCode', description: 'The short code of the URL', example: 'aBc123' })
  @ApiResponse({ status: 200, description: 'URL statistics', type: UrlStatsDto })
  @ApiResponse({ status: 404, description: 'URL not found' })
  async getStats(@Param('shortCode') shortCode: string) {
    const startTime = Date.now();
    try {
      const result = await this.urlService.getStats(shortCode);
      this.metricsService.recordRequestDuration('GET', '/stats/:shortCode', Date.now() - startTime);
      return result;
    } catch (error) {
      this.metricsService.recordRequestDuration('GET', '/stats/:shortCode', Date.now() - startTime);
      throw error;
    }
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  @ApiResponse({ status: 503, description: 'Service is unhealthy' })
  async healthCheck() {
    try {
      // Check database connectivity by getting count
      await this.urlService.getActiveUrlsCount();
      return {
        status: 'healthy',
        database: 'connected',
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        database: 'disconnected',
      };
    }
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Get Prometheus metrics' })
  @ApiResponse({ status: 200, description: 'Prometheus metrics in text format' })
  async getMetrics(@Res() res: Response) {
    // Update active URLs gauge before returning metrics
    const activeUrls = await this.urlService.getActiveUrlsCount();
    this.metricsService.setActiveUrls(activeUrls);

    const metrics = await this.metricsService.getMetrics();
    res.set('Content-Type', 'text/plain');
    res.send(metrics);
  }

  @Get(':shortCode')
  @ApiOperation({ summary: 'Redirect to original URL' })
  @ApiParam({ name: 'shortCode', description: 'The short code to redirect', example: 'aBc123' })
  @ApiResponse({ status: 307, description: 'Redirect to original URL' })
  @ApiResponse({ status: 404, description: 'Short code not found' })
  async redirect(@Param('shortCode') shortCode: string, @Res() res: Response) {
    const startTime = Date.now();
    try {
      const originalUrl = await this.urlService.redirectToUrl(shortCode);
      this.metricsService.recordRequestDuration('GET', '/:shortCode', Date.now() - startTime);
      return res.redirect(HttpStatus.TEMPORARY_REDIRECT, originalUrl);
    } catch (error) {
      this.metricsService.recordRequestDuration('GET', '/:shortCode', Date.now() - startTime);
      throw error;
    }
  }
}
