import { logger } from './logger'

type MetricType = 'counter' | 'gauge' | 'histogram'

interface MetricData {
  name: string
  type: MetricType
  value: number
  labels?: Record<string, string>
  timestamp: Date
}

/**
 * Simple metrics collection system
 * In production, this could send to Prometheus, DataDog, etc.
 */
class Metrics {
  private metrics: MetricData[] = []
  private readonly maxMetrics = 1000

  /**
   * Record a counter metric (monotonically increasing)
   */
  counter(name: string, value: number = 1, labels?: Record<string, string>): void {
    this.record({
      name,
      type: 'counter',
      value,
      labels,
      timestamp: new Date()
    })

    logger.debug('Metric recorded', { name, type: 'counter', value, labels })
  }

  /**
   * Record a gauge metric (can go up or down)
   */
  gauge(name: string, value: number, labels?: Record<string, string>): void {
    this.record({
      name,
      type: 'gauge',
      value,
      labels,
      timestamp: new Date()
    })

    logger.debug('Metric recorded', { name, type: 'gauge', value, labels })
  }

  /**
   * Record a histogram metric (for distributions)
   */
  histogram(name: string, value: number, labels?: Record<string, string>): void {
    this.record({
      name,
      type: 'histogram',
      value,
      labels,
      timestamp: new Date()
    })

    logger.debug('Metric recorded', { name, type: 'histogram', value, labels })
  }

  /**
   * Record API request
   */
  apiRequest(method: string, path: string, status: number, duration: number): void {
    this.counter('api_requests_total', 1, { method, path, status: status.toString() })
    this.histogram('api_request_duration_ms', duration, { method, path })
  }

  /**
   * Record database query
   */
  dbQuery(operation: string, model: string, duration: number): void {
    this.counter('db_queries_total', 1, { operation, model })
    this.histogram('db_query_duration_ms', duration, { operation, model })
  }

  /**
   * Record business event
   */
  businessEvent(event: string, labels?: Record<string, string>): void {
    this.counter('business_events_total', 1, { event, ...labels })
  }

  /**
   * Get all recorded metrics
   */
  getMetrics(): MetricData[] {
    return [...this.metrics]
  }

  /**
   * Get metrics by name
   */
  getMetricsByName(name: string): MetricData[] {
    return this.metrics.filter(m => m.name === name)
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = []
  }

  /**
   * Get aggregated statistics
   */
  getStats(): Record<string, any> {
    const stats: Record<string, any> = {}

    for (const metric of this.metrics) {
      if (!stats[metric.name]) {
        stats[metric.name] = {
          count: 0,
          sum: 0,
          min: Infinity,
          max: -Infinity,
          avg: 0
        }
      }

      const stat = stats[metric.name]
      stat.count++
      stat.sum += metric.value
      stat.min = Math.min(stat.min, metric.value)
      stat.max = Math.max(stat.max, metric.value)
      stat.avg = stat.sum / stat.count
    }

    return stats
  }

  private record(metric: MetricData): void {
    this.metrics.push(metric)

    // Keep only recent metrics to prevent memory issues
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics)
    }
  }
}

export const metrics = new Metrics()

/**
 * Middleware helper to track request duration
 */
export function withMetrics<T>(
  name: string,
  fn: () => Promise<T>,
  labels?: Record<string, string>
): Promise<T> {
  const start = Date.now()

  return fn().then(
    (result) => {
      const duration = Date.now() - start
      metrics.histogram(`${name}_duration_ms`, duration, { ...labels, status: 'success' })
      return result
    },
    (error) => {
      const duration = Date.now() - start
      metrics.histogram(`${name}_duration_ms`, duration, { ...labels, status: 'error' })
      metrics.counter(`${name}_errors_total`, 1, labels)
      throw error
    }
  )
}
