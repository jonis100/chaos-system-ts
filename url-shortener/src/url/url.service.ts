import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShortenedUrl } from '../database/shortened-url.entity';
import { UrlCreateDto } from './dto/url-create.dto';
import { UrlResponseDto } from './dto/url-response.dto';
import { UrlStatsDto } from './dto/url-stats.dto';
import { randomBytes } from 'crypto';
import { MetricsService } from '../observability/metrics.service';

@Injectable()
export class UrlService {
  constructor(
    @InjectRepository(ShortenedUrl)
    private readonly urlRepository: Repository<ShortenedUrl>,
    private readonly metricsService: MetricsService,
  ) {}

  private generateShortCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const randomValues = randomBytes(6);

    for (let i = 0; i < 6; i++) {
      result += chars[randomValues[i] % chars.length];
    }

    return result;
  }

  async createShortUrl(urlCreateDto: UrlCreateDto): Promise<UrlResponseDto> {
    const startTime = Date.now();

    try {
      let shortCode: string;
      let attempts = 0;
      const maxAttempts = 10;

      // Generate unique short code
      do {
        shortCode = this.generateShortCode();
        const existing = await this.urlRepository.findOne({ where: { short_code: shortCode } });
        if (!existing) break;
        attempts++;
      } while (attempts < maxAttempts);

      if (attempts === maxAttempts) {
        throw new Error('Failed to generate unique short code');
      }

      const shortenedUrl = this.urlRepository.create({
        original_url: urlCreateDto.url,
        short_code: shortCode,
      });

      await this.urlRepository.save(shortenedUrl);

      // Update metrics
      this.metricsService.incrementUrlsCreated();
      this.metricsService.recordDbQueryDuration('create', Date.now() - startTime);

      const baseUrl = process.env.BASE_URL || 'http://localhost:8000';

      return {
        short_code: shortCode,
        short_url: `${baseUrl}/${shortCode}`,
        original_url: urlCreateDto.url,
      };
    } catch (error) {
      this.metricsService.recordDbQueryDuration('create', Date.now() - startTime);
      throw error;
    }
  }

  async redirectToUrl(shortCode: string): Promise<string> {
    const startTime = Date.now();

    try {
      const url = await this.urlRepository.findOne({ where: { short_code: shortCode } });

      if (!url) {
        this.metricsService.incrementRedirects('not_found');
        this.metricsService.recordDbQueryDuration('redirect', Date.now() - startTime);
        throw new NotFoundException('URL not found');
      }

      // Increment access count
      url.access_count += 1;
      await this.urlRepository.save(url);

      this.metricsService.incrementRedirects('success');
      this.metricsService.recordDbQueryDuration('redirect', Date.now() - startTime);

      return url.original_url;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.metricsService.recordDbQueryDuration('redirect', Date.now() - startTime);
      }
      throw error;
    }
  }

  async getStats(shortCode: string): Promise<UrlStatsDto> {
    const url = await this.urlRepository.findOne({ where: { short_code: shortCode } });

    if (!url) {
      throw new NotFoundException('URL not found');
    }

    return {
      short_code: url.short_code,
      original_url: url.original_url,
      created_at: url.created_at.toISOString(),
      access_count: url.access_count,
    };
  }

  async getActiveUrlsCount(): Promise<number> {
    return await this.urlRepository.count();
  }
}
