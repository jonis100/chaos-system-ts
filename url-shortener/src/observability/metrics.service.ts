import { Injectable } from '@nestjs/common';
import { Counter, Gauge, Histogram, Registry } from 'prom-client';
import { MetricLabelNames, RedirectStatus } from './metrics.constants';

@Injectable()
export class MetricsService {
  public readonly registry: Registry;
  private readonly urlsCreatedCounter: Counter;
  private readonly redirectsCounter: Counter;
  private readonly activeUrlsGauge: Gauge;
  private readonly requestDurationHistogram: Histogram;
  private readonly dbQueryDurationHistogram: Histogram;

  constructor() {
    this.registry = new Registry();

    this.urlsCreatedCounter = new Counter({
      name: 'url_shortener_urls_created_total',
      help: 'Total number of URLs created',
      registers: [this.registry],
    });

    this.redirectsCounter = new Counter({
      name: 'url_shortener_redirects_total',
      help: 'Total number of redirects',
      labelNames: [MetricLabelNames.STATUS],
      registers: [this.registry],
    });

    this.activeUrlsGauge = new Gauge({
      name: 'url_shortener_active_urls',
      help: 'Number of active URLs in the system',
      registers: [this.registry],
    });

    this.requestDurationHistogram = new Histogram({
      name: 'url_shortener_request_duration_seconds',
      help: 'HTTP request duration in seconds',
      labelNames: [MetricLabelNames.METHOD, MetricLabelNames.ENDPOINT],
      buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5],
      registers: [this.registry],
    });

    this.dbQueryDurationHistogram = new Histogram({
      name: 'url_shortener_db_query_duration_seconds',
      help: 'Database query duration in seconds',
      labelNames: [MetricLabelNames.OPERATION],
      buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
      registers: [this.registry],
    });
  }

  incrementUrlsCreated(): void {
    this.urlsCreatedCounter.inc();
  }

  incrementRedirects(status: RedirectStatus): void {
    this.redirectsCounter.inc({ status });
  }

  setActiveUrls(count: number): void {
    this.activeUrlsGauge.set(count);
  }

  recordRequestDuration(method: string, endpoint: string, durationMs: number): void {
    this.requestDurationHistogram.observe({ method, endpoint }, durationMs / 1000);
  }

  recordDbQueryDuration(operation: string, durationMs: number): void {
    this.dbQueryDurationHistogram.observe({ operation }, durationMs / 1000);
  }

  async getMetrics(): Promise<string> {
    return await this.registry.metrics();
  }
}
