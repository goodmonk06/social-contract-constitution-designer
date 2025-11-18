/**
 * Notification adapter interface for sending notifications through various channels
 */
export interface INotificationAdapter {
  /**
   * Send a notification to a recipient
   */
  send(notification: Notification): Promise<void>

  /**
   * Send bulk notifications
   */
  sendBulk(notifications: Notification[]): Promise<void>

  /**
   * Check if the adapter is available
   */
  isAvailable(): Promise<boolean>
}

export interface Notification {
  recipient: string // email, user ID, etc.
  subject: string
  body: string
  type: NotificationType
  metadata?: Record<string, any>
}

export enum NotificationType {
  PROPOSAL_CREATED = 'proposal_created',
  PROPOSAL_REVIEWED = 'proposal_reviewed',
  PROPOSAL_ACCEPTED = 'proposal_accepted',
  PROPOSAL_REJECTED = 'proposal_rejected',
  CONSTITUTION_ACTIVATED = 'constitution_activated',
  MEMBER_ADDED = 'member_added',
  COMMENT_ADDED = 'comment_added'
}

/**
 * Console notification adapter (for development)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  async send(notification: Notification): Promise<void> {
    console.log('📧 Notification:', {
      to: notification.recipient,
      subject: notification.subject,
      type: notification.type
    })
  }

  async sendBulk(notifications: Notification[]): Promise<void> {
    for (const notification of notifications) {
      await this.send(notification)
    }
  }

  async isAvailable(): Promise<boolean> {
    return true
  }
}

/**
 * Email notification adapter (stub for future implementation)
 */
export class EmailNotificationAdapter implements INotificationAdapter {
  constructor(
    private config: {
      apiKey?: string
      from: string
      provider: 'sendgrid' | 'ses' | 'smtp'
    }
  ) {}

  async send(notification: Notification): Promise<void> {
    // TODO: Implement actual email sending
    console.log('Email would be sent:', notification)
  }

  async sendBulk(notifications: Notification[]): Promise<void> {
    for (const notification of notifications) {
      await this.send(notification)
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.config.apiKey
  }
}

/**
 * Slack notification adapter (stub for future implementation)
 */
export class SlackNotificationAdapter implements INotificationAdapter {
  constructor(
    private config: {
      webhookUrl: string
      channel?: string
    }
  ) {}

  async send(notification: Notification): Promise<void> {
    // TODO: Implement Slack webhook
    console.log('Slack message would be sent:', notification)
  }

  async sendBulk(notifications: Notification[]): Promise<void> {
    for (const notification of notifications) {
      await this.send(notification)
    }
  }

  async isAvailable(): Promise<boolean> {
    return !!this.config.webhookUrl
  }
}
