/**
 * Analytics adapter interface for tracking events and metrics
 */
export interface IAnalyticsAdapter {
  /**
   * Track an event
   */
  track(event: AnalyticsEvent): Promise<void>

  /**
   * Track multiple events
   */
  trackBulk(events: AnalyticsEvent[]): Promise<void>

  /**
   * Get analytics data
   */
  query(query: AnalyticsQuery): Promise<AnalyticsResult>

  /**
   * Check if the adapter is available
   */
  isAvailable(): Promise<boolean>
}

export interface AnalyticsEvent {
  name: string
  userId?: string
  properties?: Record<string, any>
  timestamp?: Date
}

export interface AnalyticsQuery {
  metric: string
  startDate: Date
  endDate: Date
  groupBy?: string
  filters?: Record<string, any>
}

export interface AnalyticsResult {
  data: Array<{
    date: Date
    value: number
    [key: string]: any
  }>
  total: number
  average: number
}

/**
 * In-memory analytics adapter
 */
export class InMemoryAnalyticsAdapter implements IAnalyticsAdapter {
  private events: AnalyticsEvent[] = []

  async track(event: AnalyticsEvent): Promise<void> {
    this.events.push({
      ...event,
      timestamp: event.timestamp || new Date()
    })
  }

  async trackBulk(events: AnalyticsEvent[]): Promise<void> {
    for (const event of events) {
      await this.track(event)
    }
  }

  async query(query: AnalyticsQuery): Promise<AnalyticsResult> {
    const filtered = this.events.filter(event => {
      const eventDate = event.timestamp || new Date()
      return eventDate >= query.startDate && eventDate <= query.endDate
    })

    const total = filtered.length
    const average = total > 0 ? total / this.getDaysDiff(query.startDate, query.endDate) : 0

    const data = filtered.map(event => ({
      date: event.timestamp || new Date(),
      value: 1,
      ...event.properties
    }))

    return { data, total, average }
  }

  async isAvailable(): Promise<boolean> {
    return true
  }

  private getDaysDiff(start: Date, end: Date): number {
    const diff = end.getTime() - start.getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }
}
