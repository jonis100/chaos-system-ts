import { Injectable, OnModuleDestroy } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { LoadConfigDto, StartLoadDto } from './dto/load-config.dto';
import { LoadStatsDto } from './dto/load-stats.dto';

@Injectable()
export class LoadService implements OnModuleDestroy {
  private isRunning: boolean = false;
  private rps: number = parseInt(process.env.DEFAULT_RPS || '10');
  private createRatio: number = parseFloat(process.env.CREATE_RATIO || '0.3');
  private errorInjectionRate: number = parseFloat(process.env.ERROR_INJECTION_RATE || '0.05');
  private requestsSent: number = 0;
  private errorsEncountered: number = 0;
  private createdUrlsCount: number = 0;
  private createdShortCodes: string[] = [];
  private intervalId: NodeJS.Timeout | null = null;
  private durationTimeoutId: NodeJS.Timeout | null = null;
  private httpClient: AxiosInstance;
  private readonly targetUrl: string;

  constructor() {
    this.targetUrl = process.env.TARGET_URL || 'http://url-shortener:8000';
    this.httpClient = axios.create({
      baseURL: this.targetUrl,
      timeout: 5000,
    });
  }

  onModuleDestroy() {
    this.stop();
  }

  async start(startLoadDto?: StartLoadDto): Promise<{ status: string; message: string }> {
    if (this.isRunning) {
      return { status: 'error', message: 'Load generator is already running' };
    }

    if (startLoadDto?.rps) {
      this.rps = startLoadDto.rps;
    }

    this.isRunning = true;
    const intervalMs = 1000 / this.rps;

    this.intervalId = setInterval(async () => {
      await this.sendRequest();
    }, intervalMs);

    // Handle duration if specified
    if (startLoadDto?.duration) {
      this.durationTimeoutId = setTimeout(() => {
        this.stop();
      }, startLoadDto.duration * 1000);
    }

    return {
      status: 'success',
      message: `Load generator started with ${this.rps} RPS`,
    };
  }

  stop(): { status: string; message: string; stats: LoadStatsDto } {
    if (!this.isRunning) {
      return {
        status: 'error',
        message: 'Load generator is not running',
        stats: this.getStats(),
      };
    }

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.durationTimeoutId) {
      clearTimeout(this.durationTimeoutId);
      this.durationTimeoutId = null;
    }

    this.isRunning = false;

    return {
      status: 'success',
      message: 'Load generator stopped',
      stats: this.getStats(),
    };
  }

  updateConfig(config: LoadConfigDto): { status: string; message: string; config: LoadConfigDto } {
    const wasRunning = this.isRunning;

    // Stop if running to apply new RPS
    if (wasRunning && config.rps && config.rps !== this.rps) {
      this.stop();
    }

    if (config.rps !== undefined) {
      this.rps = config.rps;
    }

    if (config.create_ratio !== undefined) {
      this.createRatio = config.create_ratio;
    }

    if (config.error_injection_rate !== undefined) {
      this.errorInjectionRate = config.error_injection_rate;
    }

    // Restart if was running and RPS changed
    if (wasRunning && config.rps && config.rps !== this.rps) {
      this.start();
    }

    return {
      status: 'success',
      message: 'Configuration updated',
      config: {
        rps: this.rps,
        create_ratio: this.createRatio,
        error_injection_rate: this.errorInjectionRate,
      },
    };
  }

  reset(): { status: string; message: string; stats: LoadStatsDto } {
    this.requestsSent = 0;
    this.errorsEncountered = 0;
    this.createdUrlsCount = 0;
    this.createdShortCodes = [];

    return {
      status: 'success',
      message: 'Statistics reset',
      stats: this.getStats(),
    };
  }

  getStats(): LoadStatsDto {
    return {
      is_running: this.isRunning,
      rps: this.rps,
      create_ratio: this.createRatio,
      error_injection_rate: this.errorInjectionRate,
      requests_sent: this.requestsSent,
      errors_encountered: this.errorsEncountered,
      created_urls_count: this.createdUrlsCount,
    };
  }

  private async sendRequest(): Promise<void> {
    try {
      this.requestsSent++;

      // Error injection
      if (Math.random() < this.errorInjectionRate) {
        // Intentionally send bad request
        await this.httpClient.get('/nonexistent-' + Math.random());
        return;
      }

      // Decide whether to create or redirect
      if (Math.random() < this.createRatio) {
        await this.createUrl();
      } else {
        await this.redirectUrl();
      }
    } catch (error) {
      this.errorsEncountered++;
    }
  }

  private async createUrl(): Promise<void> {
    try {
      const randomUrl = this.generateRandomUrl();
      const response = await this.httpClient.post('/shorten', { url: randomUrl });

      if (response.data?.short_code) {
        this.createdShortCodes.push(response.data.short_code);
        this.createdUrlsCount++;
      }
    } catch (error) {
      this.errorsEncountered++;
    }
  }

  private async redirectUrl(): Promise<void> {
    if (this.createdShortCodes.length === 0) {
      // If no URLs created yet, create one
      await this.createUrl();
      return;
    }

    try {
      const randomIndex = Math.floor(Math.random() * this.createdShortCodes.length);
      const shortCode = this.createdShortCodes[randomIndex];
      await this.httpClient.get(`/${shortCode}`, { maxRedirects: 0, validateStatus: () => true });
    } catch (error) {
      // This is expected for redirects
    }
  }

  private generateRandomUrl(): string {
    const domains = [
      'example.com',
      'test.com',
      'demo.org',
      'sample.net',
      'placeholder.io',
    ];
    const paths = [
      '/page',
      '/article',
      '/post',
      '/content',
      '/resource',
    ];

    const domain = domains[Math.floor(Math.random() * domains.length)];
    const path = paths[Math.floor(Math.random() * paths.length)];
    const id = Math.floor(Math.random() * 10000);

    return `https://${domain}${path}/${id}`;
  }
}
