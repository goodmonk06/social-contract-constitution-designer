# Integration Guide

Guide for integrating the Social Contract Constitution Designer with external systems and the broader governance ecosystem.

## Overview

The Constitution Designer is designed to integrate seamlessly with:
- **AI Council Governance Engine** - Enforcement and execution engine
- **Notification Systems** - Email, Slack, Discord
- **Storage Services** - S3, Google Cloud Storage
- **Analytics Platforms** - Custom analytics, metrics dashboards
- **Search Engines** - Elasticsearch, Algolia
- **Authentication Providers** - OAuth, SAML, JWT

## Integration Patterns

### 1. Adapter Pattern

The system uses adapters for external services. All adapters implement standard interfaces.

```typescript
import { adapters } from '@/lib/adapters'

// Get adapter instance
const notificationAdapter = adapters.getNotification()
const storageAdapter = adapters.getStorage()

// Use adapter
await notificationAdapter.send({
  recipient: 'user@example.com',
  subject: 'New Proposal',
  body: 'A new constitution proposal has been created',
  type: NotificationType.PROPOSAL_CREATED
})
```

### 2. Event-Driven Integration

The system emits business events that can be consumed by external systems.

```typescript
import { metrics } from '@/lib/metrics'

// Events are automatically tracked
metrics.businessEvent('constitution_activated', {
  constitutionId: 'doc-123',
  communityId: 'community-1',
  version: 2
})

// Subscribe to events (implement your own event bus)
eventBus.on('constitution_activated', async (event) => {
  // Notify governance engine
  await governanceEngine.updateConstitution(event)

  // Send notifications
  await notificationAdapter.sendBulk(/* ... */)
})
```

### 3. REST API Integration

External systems can consume the REST API.

```typescript
// Example: Governance engine fetching active constitution
const response = await fetch(
  'http://constitution-designer:3000/api/constitutions?communityId=community-1'
)
const constitutions = await response.json()
const active = constitutions.find(c => c.status === 'ACTIVE')
```

## Integration Scenarios

### Scenario 1: Integrate with AI Council Governance Engine

**Goal:** Use constitutions as governance rules for AI council decisions.

**Architecture:**

```
Constitution Designer (Source of Truth)
           ↓
    [Constitution Events]
           ↓
  Governance Engine (Executor)
           ↓
    [Decision Execution]
```

**Implementation:**

1. **Setup Webhook in Governance Engine:**

```typescript
// governance-engine/src/integrations/constitution-webhook.ts
app.post('/webhooks/constitution-changed', async (req, res) => {
  const { event, constitutionId, version } = req.body

  if (event === 'constitution.activated') {
    // Fetch new constitution
    const constitution = await constitutionClient.getConstitution(constitutionId)

    // Parse and update rules
    await ruleEngine.updateRules(constitution)

    // Log update
    logger.info('Constitution rules updated', { constitutionId, version })
  }

  res.json({ received: true })
})
```

2. **Configure Webhook in Constitution Designer:**

```typescript
// constitution-designer/src/services/constitution.service.ts
async activateConstitution(id: string) {
  // ... existing activation logic

  // Trigger webhook
  await fetch(process.env.GOVERNANCE_ENGINE_WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event: 'constitution.activated',
      constitutionId: id,
      version: newDocument.version,
      timestamp: new Date()
    })
  })
}
```

3. **Sync Members:**

```typescript
// Shared member data
interface Member {
  id: string
  communityId: string
  name: string
  email: string
  role: string
}

// Governance engine queries members from constitution designer
const members = await constitutionClient.getMembers(communityId)
```

### Scenario 2: Email Notifications on Proposal Events

**Goal:** Send email notifications when proposals are created or reviewed.

**Implementation:**

1. **Configure Email Adapter:**

```typescript
// src/lib/adapters/email-config.ts
import { EmailNotificationAdapter } from '@/lib/adapters'
import { adapters } from '@/lib/adapters'

const emailAdapter = new EmailNotificationAdapter({
  apiKey: process.env.SENDGRID_API_KEY,
  from: 'notifications@your-community.org',
  provider: 'sendgrid'
})

adapters.register('notification', emailAdapter)
```

2. **Send Notifications in Service Layer:**

```typescript
// src/services/change-proposal.service.ts
async createProposal(data: CreateChangeProposalInput) {
  const proposal = await prisma.changeProposal.create(/* ... */)

  // Send notification
  const notification = adapters.getNotification()
  await notification.send({
    recipient: proposal.proposer.email,
    subject: 'Your proposal has been submitted',
    body: `Your proposal "${proposal.title}" has been submitted for review.`,
    type: NotificationType.PROPOSAL_CREATED
  })

  return proposal
}
```

### Scenario 3: Export Constitutions to S3

**Goal:** Export constitutions as PDF to S3 for archival.

**Implementation:**

1. **Configure S3 Adapter:**

```typescript
// src/lib/adapters/s3-config.ts
import { S3StorageAdapter } from '@/lib/adapters'
import { adapters } from '@/lib/adapters'

const s3Adapter = new S3StorageAdapter({
  bucket: process.env.S3_BUCKET,
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
})

adapters.register('storage', s3Adapter)
```

2. **Create Export Endpoint:**

```typescript
// src/app/api/constitutions/[id]/export/route.ts
import { adapters } from '@/lib/adapters'
import { generatePDF } from '@/lib/pdf-generator'

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const constitution = await constitutionService.getConstitutionById(params.id)

  // Generate PDF
  const pdfBuffer = await generatePDF(constitution)

  // Upload to S3
  const storage = adapters.getStorage()
  const key = `constitutions/${constitution.communityId}/${constitution.id}.pdf`
  const url = await storage.upload(key, pdfBuffer, {
    contentType: 'application/pdf'
  })

  return NextResponse.json({ url })
}
```

### Scenario 4: Full-Text Search with Elasticsearch

**Goal:** Enable full-text search across all constitutions.

**Implementation:**

1. **Create Elasticsearch Adapter:**

```typescript
// src/lib/adapters/elasticsearch.adapter.ts
import { Client } from '@elastic/elasticsearch'
import { ISearchAdapter, SearchDocument, SearchOptions, SearchResult } from './search.adapter'

export class ElasticsearchAdapter implements ISearchAdapter {
  private client: Client

  constructor(config: { node: string; auth?: any }) {
    this.client = new Client(config)
  }

  async index(document: SearchDocument): Promise<void> {
    await this.client.index({
      index: 'constitutions',
      id: document.id,
      document: {
        type: document.type,
        title: document.title,
        content: document.content,
        metadata: document.metadata,
        tags: document.tags
      }
    })
  }

  async search(query: string, options: SearchOptions = {}): Promise<SearchResult[]> {
    const response = await this.client.search({
      index: 'constitutions',
      body: {
        query: {
          multi_match: {
            query,
            fields: ['title^3', 'content', 'tags^2']
          }
        },
        size: options.limit || 20,
        from: options.offset || 0
      }
    })

    return response.hits.hits.map(hit => ({
      id: hit._id!,
      type: hit._source!.type,
      title: hit._source!.title,
      excerpt: this.getExcerpt(hit._source!.content, query),
      score: hit._score || 0,
      highlights: hit.highlight ? Object.values(hit.highlight).flat() : []
    }))
  }

  // ... other methods
}
```

2. **Index Constitutions on Save:**

```typescript
// src/services/constitution.service.ts
import { adapters } from '@/lib/adapters'

async createConstitution(data: CreateConstitutionInput) {
  const constitution = await prisma.constitutionDocument.create(/* ... */)

  // Index for search
  const search = adapters.getSearch()
  await search.index({
    id: constitution.id,
    type: 'constitution',
    title: constitution.title,
    content: constitution.bodyMarkdown,
    metadata: {
      communityId: constitution.communityId,
      version: constitution.version,
      status: constitution.status
    }
  })

  return constitution
}
```

### Scenario 5: OAuth Authentication

**Goal:** Integrate with OAuth providers (Google, GitHub, etc.)

**Implementation:**

1. **Install NextAuth.js:**

```bash
npm install next-auth
```

2. **Configure NextAuth:**

```typescript
// src/app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import GithubProvider from 'next-auth/providers/github'

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET
    }),
    GithubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET
    })
  ],
  callbacks: {
    async session({ session, token }) {
      // Add user ID to session
      session.user.id = token.sub
      return session
    }
  }
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

3. **Protect API Routes:**

```typescript
// src/middleware.ts
import { withAuth } from 'next-auth/middleware'

export default withAuth({
  callbacks: {
    authorized: ({ token }) => !!token
  }
})

export const config = {
  matcher: ['/api/constitutions/:path*', '/api/proposals/:path*']
}
```

## Configuration

### Environment Variables

```env
# Constitution Designer
DATABASE_URL="postgresql://..."
OPENAI_API_KEY="sk-..."

# External Integrations
GOVERNANCE_ENGINE_URL="http://governance-engine:4000"
GOVERNANCE_ENGINE_WEBHOOK="http://governance-engine:4000/webhooks/constitution"

# Notifications
SENDGRID_API_KEY="SG...."
NOTIFICATION_FROM_EMAIL="notifications@community.org"
SLACK_WEBHOOK_URL="https://hooks.slack.com/..."

# Storage
AWS_S3_BUCKET="constitutions"
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."

# Search
ELASTICSEARCH_NODE="http://elasticsearch:9200"
ELASTICSEARCH_USERNAME="elastic"
ELASTICSEARCH_PASSWORD="..."

# Auth
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"
```

## Testing Integrations

### 1. Mock Adapters for Testing

```typescript
// test/mocks/adapters.ts
export class MockNotificationAdapter implements INotificationAdapter {
  public sentNotifications: Notification[] = []

  async send(notification: Notification): Promise<void> {
    this.sentNotifications.push(notification)
  }

  async sendBulk(notifications: Notification[]): Promise<void> {
    this.sentNotifications.push(...notifications)
  }

  async isAvailable(): Promise<boolean> {
    return true
  }
}
```

### 2. Integration Tests

```typescript
// test/integration/constitution-activation.test.ts
describe('Constitution Activation Integration', () => {
  let mockNotification: MockNotificationAdapter

  beforeEach(() => {
    mockNotification = new MockNotificationAdapter()
    adapters.register('notification', mockNotification)
  })

  it('should send notification when constitution is activated', async () => {
    const constitution = await constitutionService.activateConstitution('doc-1')

    expect(mockNotification.sentNotifications).toHaveLength(1)
    expect(mockNotification.sentNotifications[0].type).toBe(
      NotificationType.CONSTITUTION_ACTIVATED
    )
  })
})
```

## Best Practices

1. **Use Adapters for All External Dependencies**
   - Makes testing easier
   - Allows swapping implementations
   - Keeps business logic decoupled

2. **Implement Retry Logic for External Calls**
   - Network failures happen
   - Use exponential backoff
   - Log failures for monitoring

3. **Version Your Webhooks**
   - Include API version in webhook payloads
   - Support multiple versions during transitions
   - Document breaking changes

4. **Monitor Integration Health**
   - Track success/failure rates
   - Alert on integration failures
   - Maintain integration dashboards

5. **Secure Webhooks**
   - Use HMAC signatures
   - Validate payload integrity
   - Rate limit webhook endpoints

## Troubleshooting

### Integration Not Receiving Events

1. Check webhook URL configuration
2. Verify network connectivity
3. Check logs for errors
4. Validate payload format

### Adapter Failing

1. Check adapter configuration (API keys, URLs)
2. Verify external service is available
3. Check for rate limiting
4. Review adapter implementation

### Data Sync Issues

1. Verify data model compatibility
2. Check for version mismatches
3. Validate data transformations
4. Review transaction boundaries

## Support

For integration support:
- GitHub Issues: Report integration problems
- Documentation: Check API reference
- Community: Join discussions
