export * from './notification.adapter'
export * from './storage.adapter'
export * from './search.adapter'
export * from './analytics.adapter'

import { ConsoleNotificationAdapter, INotificationAdapter } from './notification.adapter'
import { LocalStorageAdapter, IStorageAdapter } from './storage.adapter'
import { InMemorySearchAdapter, ISearchAdapter } from './search.adapter'
import { InMemoryAnalyticsAdapter, IAnalyticsAdapter } from './analytics.adapter'

/**
 * Adapter registry for dependency injection
 */
export class AdapterRegistry {
  private static instance: AdapterRegistry
  private adapters: Map<string, any> = new Map()

  private constructor() {
    // Register default adapters
    this.register('notification', new ConsoleNotificationAdapter())
    this.register('storage', new LocalStorageAdapter())
    this.register('search', new InMemorySearchAdapter())
    this.register('analytics', new InMemoryAnalyticsAdapter())
  }

  static getInstance(): AdapterRegistry {
    if (!AdapterRegistry.instance) {
      AdapterRegistry.instance = new AdapterRegistry()
    }
    return AdapterRegistry.instance
  }

  register<T>(name: string, adapter: T): void {
    this.adapters.set(name, adapter)
  }

  get<T>(name: string): T {
    const adapter = this.adapters.get(name)
    if (!adapter) {
      throw new Error(`Adapter not found: ${name}`)
    }
    return adapter as T
  }

  getNotification(): INotificationAdapter {
    return this.get<INotificationAdapter>('notification')
  }

  getStorage(): IStorageAdapter {
    return this.get<IStorageAdapter>('storage')
  }

  getSearch(): ISearchAdapter {
    return this.get<ISearchAdapter>('search')
  }

  getAnalytics(): IAnalyticsAdapter {
    return this.get<IAnalyticsAdapter>('analytics')
  }
}

// Export singleton instance
export const adapters = AdapterRegistry.getInstance()
