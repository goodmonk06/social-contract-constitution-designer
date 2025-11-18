# Social Contract Constitution Designer

**コミュニティ憲章・行動規範・合意事項をAIと共に設計する「ソーシャルコントラクト・デザイナー」**

A production-grade system for designing, managing, and evolving community constitutions and social contracts with AI-assisted drafting, robust change management workflow, and comprehensive extensibility.

[![Phase](https://img.shields.io/badge/Phase-3-green)](docs/PHASE3_OVERVIEW.md)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748)](https://www.prisma.io/)

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Development](#development)
- [API Reference](#api-reference)
- [Integration](#integration)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)

## Overview

The Social Contract Constitution Designer is a specialized governance platform that enables communities to:

- **Create and manage constitutional documents** with full version control and structured sections
- **Propose and review changes** through formal workflows with diff tracking and multi-reviewer approval
- **Leverage AI assistance** for drafting, improving, and suggesting alternative constitutional wording
- **Track complete history** of all amendments, versions, and governance decisions
- **Integrate seamlessly** with governance execution engines and external systems via adapters
- **Monitor and analyze** governance activities with built-in logging and metrics

### Why This Tool?

Communities need **living governance documents** that can evolve democratically while maintaining:
- ✅ Historical integrity and audit trails
- ✅ Democratic change processes
- ✅ Clear version management
- ✅ AI-assisted drafting for clarity
- ✅ Integration with enforcement systems

## Key Features

### 📜 Document Management
- Create constitutional documents with structured, ordered sections
- Full markdown support for rich text formatting
- Complete version control (draft → active → deprecated lifecycle)
- Multi-version support with activation/deprecation timestamps
- Automatic version numbering

### 🔄 Change Workflow
- Formal change proposal system with diff-based tracking
- Multi-step review process (approve/request changes/reject)
- Rationale requirement for all proposals
- Automatic version creation when changes are accepted
- Complete review history and comments

### 🤖 AI Assistance (Optional)
- Generate initial constitution drafts from high-level descriptions
- Suggest improvements to existing content for clarity and inclusivity
- Provide alternative wording options
- Powered by OpenAI GPT-4
- Works offline when API key not configured

### 👥 Community & Member Management
- Multi-community support
- Member roles and permissions
- Activity tracking (proposals created, reviews submitted)
- Community statistics and health metrics

### 📊 Governance Integration
- Designed to integrate with ai-council-governance-engine
- RESTful API for all operations
- Adapter pattern for external services
- Event-driven architecture
- Webhook support for real-time updates

### 🔍 Extensibility (New in Phase 3!)
- **Adapter System**: Plug in external services without code changes
  - Notification adapters (Email, Slack, Discord, Console)
  - Storage adapters (Local, S3, Google Cloud)
  - Search adapters (In-memory, Elasticsearch, Algolia)
  - Analytics adapters (Custom metrics, external platforms)
- **Logging & Metrics**: Built-in structured logging and metrics collection
- **Plugin-ready**: Foundation for custom plugins and extensions

### 🛠️ Developer Experience
- **Interactive Demo**: `/demo` page with fully working UI
- **Type-safe**: End-to-end TypeScript with strict mode
- **Validated**: Zod schemas for all API inputs
- **Documented**: Comprehensive API reference and integration guides
- **Tested**: Jest test suite with meaningful tests
- **Containerized**: Docker and docker-compose for easy setup

## Quick Start

### Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/social-contract-constitution-designer.git
cd social-contract-constitution-designer

# Create environment file
cp .env.example .env

# Start services (PostgreSQL + App)
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma db push

# Seed demo data
docker-compose exec app npm run db:seed

# Visit the demo
open http://localhost:3000/demo
```

### Local Development Setup

```bash
# Install dependencies
npm install

# Start PostgreSQL
npm run docker:up

# Setup database
npm run db:push
npm run db:seed

# Start development server
npm run dev

# Visit the application
open http://localhost:3000
```

The demo page (`/demo`) shows:
- Active and draft constitutions
- Complete constitution content with sections
- Open change proposals
- Review comments and decisions
- Interactive navigation

## Architecture

### Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript 5 (strict mode) |
| **Database** | PostgreSQL 16 |
| **ORM** | Prisma 5 |
| **Validation** | Zod |
| **AI** | OpenAI API (GPT-4) |
| **Styling** | Tailwind CSS |
| **Testing** | Jest + ts-jest |
| **Containerization** | Docker + Docker Compose |

### System Architecture

```
┌─────────────────────────────────────────────────┐
│           Presentation Layer                    │
│   (React Components, Next.js Pages)             │
│   /demo, /constitutions, /proposals             │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│              API Layer                          │
│   (Next.js API Routes + Validation)             │
│   Zod Schemas, Error Handling                   │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│           Service Layer                         │
│   (Business Logic + Domain Rules)               │
│   ConstitutionService, ProposalService          │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│         Infrastructure Layer                    │
│   Logging, Metrics, Adapters                    │
│   (Notification, Storage, Search, Analytics)    │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│          Data Layer                             │
│   (Prisma ORM + PostgreSQL)                     │
└─────────────────────────────────────────────────┘
```

### Domain Model

```
Community (1) ────────────┬─────> (N) ConstitutionDocument
    │                     │              │
    │                     │              ├─> (N) ConstitutionSection
    │                     │              └─> (N) ChangeProposal
    │                     │                         └─> (N) ChangeReview
    └────> (N) Member <───┘
            (proposers, reviewers)
```

#### Core Entities

**Community**
- `id`, `name`, `description`
- `createdAt`, `updatedAt`
- Relations: members, constitutions

**Member**
- `id`, `communityId`, `name`, `email`, `role`
- `createdAt`
- Relations: community, proposedChanges, reviews

**ConstitutionDocument**
- `id`, `communityId`, `title`, `version`, `status`
- `bodyMarkdown`, `createdAt`, `activatedAt`, `deprecatedAt`
- Status: `DRAFT` | `ACTIVE` | `DEPRECATED`
- Relations: sections, changeProposals, community

**ConstitutionSection**
- `id`, `documentId`, `orderIndex`, `heading`, `bodyMarkdown`
- `createdAt`, `updatedAt`

**ChangeProposal**
- `id`, `documentId`, `proposerMemberId`, `title`
- `proposedDiffMarkdown`, `rationaleMarkdown`, `status`
- `createdAt`, `updatedAt`, `resolvedAt`
- Status: `OPEN` | `ACCEPTED` | `REJECTED`
- Relations: document, proposer, reviews

**ChangeReview**
- `id`, `changeProposalId`, `reviewerMemberId`
- `decision`, `commentMarkdown`, `createdAt`
- Decision: `APPROVE` | `REQUEST_CHANGES` | `REJECT`

### Project Structure

```
social-contract-constitution-designer/
├── docs/                          # Documentation
│   ├── PHASE3_OVERVIEW.md        # Phase 3 roadmap
│   ├── API_REFERENCE.md          # Complete API docs
│   ├── INTEGRATION_GUIDE.md      # Integration patterns
│   └── ARCHITECTURE.md           # Architecture deep-dive
├── prisma/                       # Database
│   ├── schema.prisma            # Schema definition
│   └── seed.ts                  # Seed data
├── scripts/                      # Utility scripts
│   └── init-db.sh               # Database initialization
├── src/
│   ├── app/                     # Next.js app router
│   │   ├── api/                # API routes
│   │   │   ├── communities/   # Community endpoints
│   │   │   ├── members/       # Member endpoints
│   │   │   ├── constitutions/ # Constitution endpoints
│   │   │   ├── proposals/     # Proposal endpoints
│   │   │   └── ai/            # AI assistance
│   │   ├── demo/              # Interactive demo page
│   │   ├── constitutions/     # Constitution pages
│   │   ├── proposals/         # Proposal pages
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/             # React components
│   │   ├── ConstitutionEditor.tsx
│   │   └── ConstitutionViewer.tsx
│   ├── lib/                   # Core utilities
│   │   ├── adapters/         # Extensibility adapters
│   │   │   ├── index.ts
│   │   │   ├── notification.adapter.ts
│   │   │   ├── storage.adapter.ts
│   │   │   ├── search.adapter.ts
│   │   │   └── analytics.adapter.ts
│   │   ├── prisma.ts         # Database client
│   │   ├── errors.ts         # Error classes
│   │   ├── validation.ts     # Zod schemas
│   │   ├── api-handler.ts    # Centralized error handling
│   │   ├── logger.ts         # Structured logging
│   │   └── metrics.ts        # Metrics collection
│   ├── services/             # Business logic
│   │   ├── constitution.service.ts
│   │   ├── change-proposal.service.ts
│   │   └── ai-assistance.service.ts
│   └── types/                # TypeScript types
│       └── index.ts
├── docker-compose.yml         # Production compose
├── docker-compose.dev.yml     # Development compose
├── Dockerfile                 # Production container
├── Dockerfile.dev             # Development container
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md
```

## Development

### Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- PostgreSQL 14+ (or use Docker)
- Docker & Docker Compose (optional but recommended)
- OpenAI API Key (optional, for AI features)

### Environment Variables

Create a `.env` file:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/constitution_designer?schema=public"

# OpenAI (optional - AI features work without it)
OPENAI_API_KEY="sk-your-api-key-here"

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
LOG_LEVEL="debug"

# Docker (optional overrides)
POSTGRES_USER="postgres"
POSTGRES_PASSWORD="postgres"
POSTGRES_DB="constitution_designer"
POSTGRES_PORT="5432"
APP_PORT="3000"
```

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm run typecheck        # Run TypeScript compiler check

# Database
npm run db:push          # Push schema to database (dev)
npm run db:migrate       # Create migration (production)
npm run db:seed          # Seed database with demo data
npm run db:studio        # Open Prisma Studio
npm run db:generate      # Generate Prisma Client

# Docker
npm run docker:up        # Start PostgreSQL
npm run docker:down      # Stop PostgreSQL

# Testing
npm test                 # Run tests
npm run test:watch       # Run tests in watch mode

# Code Quality
npm run format           # Format code with Prettier (if configured)
```

### Development Workflow

1. **Start PostgreSQL:**
   ```bash
   docker-compose up -d postgres
   # OR
   npm run docker:up
   ```

2. **Initialize Database:**
   ```bash
   npm run db:push
   npm run db:seed
   ```

3. **Start Development Server:**
   ```bash
   npm run dev
   ```

4. **Visit the Application:**
   - Home: http://localhost:3000
   - Demo: http://localhost:3000/demo
   - Prisma Studio: `npm run db:studio`

5. **Make Changes:**
   - Edit code in `src/`
   - Hot reload active
   - TypeScript checking in real-time

6. **Test Changes:**
   ```bash
   npm test
   npm run lint
   npm run typecheck
   ```

### Using Docker for Full Stack

```bash
# Development mode with hot reload
docker-compose -f docker-compose.dev.yml up

# Production mode
docker-compose up

# View logs
docker-compose logs -f app

# Execute commands in container
docker-compose exec app npm run db:seed
```

## API Reference

Complete API documentation: [docs/API_REFERENCE.md](docs/API_REFERENCE.md)

### Quick Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/communities` | GET, POST | List and create communities |
| `/api/communities/{id}` | GET, PATCH, DELETE | Manage specific community |
| `/api/members` | GET, POST | List and create members |
| `/api/members/{id}` | GET, PATCH, DELETE | Manage specific member |
| `/api/constitutions` | GET, POST | List and create constitutions |
| `/api/constitutions/{id}` | GET, PATCH, DELETE | Manage specific constitution |
| `/api/constitutions/{id}/activate` | POST | Activate a draft constitution |
| `/api/proposals` | GET, POST | List and create proposals |
| `/api/proposals/{id}` | GET | Get proposal details |
| `/api/proposals/{id}/accept` | POST | Accept a proposal |
| `/api/proposals/{id}/reject` | POST | Reject a proposal |
| `/api/proposals/{id}/reviews` | POST | Add a review |
| `/api/ai/assist` | POST | Get AI assistance |

### Example API Call

```bash
# Create a constitution
curl -X POST http://localhost:3000/api/constitutions \
  -H "Content-Type: application/json" \
  -d '{
    "communityId": "demo-community",
    "title": "My Constitution",
    "bodyMarkdown": "# Preamble\n\nWe the people...",
    "sections": [
      {
        "heading": "Article I",
        "bodyMarkdown": "## Section 1\n\nAll legislative powers...",
        "orderIndex": 0
      }
    ]
  }'
```

## Integration

The system integrates with external services via adapters. See [docs/INTEGRATION_GUIDE.md](docs/INTEGRATION_GUIDE.md) for detailed patterns.

### Adapter System

```typescript
import { adapters } from '@/lib/adapters'

// Use notification adapter
const notification = adapters.getNotification()
await notification.send({
  recipient: 'user@example.com',
  subject: 'New Proposal',
  body: 'A proposal has been created',
  type: 'proposal_created'
})

// Use storage adapter
const storage = adapters.getStorage()
const url = await storage.upload('exports/constitution.pdf', pdfBuffer)

// Use search adapter
const search = adapters.getSearch()
const results = await search.search('democracy principles')

// Use analytics adapter
const analytics = adapters.getAnalytics()
await analytics.track({
  name: 'constitution_viewed',
  userId: 'user-123',
  properties: { constitutionId: 'doc-1' }
})
```

### Custom Adapters

Implement adapter interfaces and register them:

```typescript
import { INotificationAdapter } from '@/lib/adapters'

class MyCustomAdapter implements INotificationAdapter {
  async send(notification) {
    // Your implementation
  }
  // ... other methods
}

adapters.register('notification', new MyCustomAdapter())
```

### Integration with AI Council Governance Engine

```typescript
// Constitution Designer emits events
await fetch(process.env.GOVERNANCE_ENGINE_WEBHOOK, {
  method: 'POST',
  body: JSON.stringify({
    event: 'constitution.activated',
    constitutionId: 'doc-123',
    version: 2
  })
})

// Governance Engine consumes and enforces rules
app.post('/webhooks/constitution-changed', async (req, res) => {
  const { constitutionId } = req.body
  const constitution = await fetchConstitution(constitutionId)
  await ruleEngine.updateRules(constitution)
})
```

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run in watch mode
npm run test:watch

# Run with coverage
npm test -- --coverage
```

### Test Structure

```
src/
├── services/
│   ├── __tests__/
│   │   ├── constitution.service.test.ts
│   │   └── change-proposal.service.test.ts
│   ├── constitution.service.ts
│   └── change-proposal.service.ts
```

### Example Test

```typescript
describe('ConstitutionService', () => {
  it('should create constitution with sections', async () => {
    const constitution = await constitutionService.createConstitution({
      communityId: 'community-1',
      title: 'Test Constitution',
      bodyMarkdown: 'Preamble',
      sections: [
        {
          heading: 'Article I',
          bodyMarkdown: 'Content',
          orderIndex: 0
        }
      ]
    })

    expect(constitution).toBeDefined()
    expect(constitution.sections).toHaveLength(1)
  })
})
```

## Deployment

### Production Deployment

1. **Build Application:**
   ```bash
   npm run build
   ```

2. **Set Environment Variables:**
   ```env
   DATABASE_URL="postgresql://..."
   OPENAI_API_KEY="sk-..."
   NODE_ENV="production"
   ```

3. **Run Migrations:**
   ```bash
   npm run db:migrate
   ```

4. **Start Server:**
   ```bash
   npm start
   ```

### Docker Deployment

```bash
# Build image
docker build -t constitution-designer .

# Run container
docker run -d \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  -e OPENAI_API_KEY="sk-..." \
  constitution-designer
```

### Deployment Platforms

- **Vercel**: Ideal for Next.js, automatic deployments
- **Railway**: Easy PostgreSQL + app deployment
- **AWS**: ECS + RDS for production scale
- **Digital Ocean**: App Platform + Managed Database

## Monitoring & Observability

### Logging

```typescript
import { logger } from '@/lib/logger'

logger.info('Constitution created', { constitutionId, version })
logger.error('Failed to activate', error, { constitutionId })
```

### Metrics

```typescript
import { metrics } from '@/lib/metrics'

metrics.counter('api_requests_total', 1, { method: 'POST', path: '/api/constitutions' })
metrics.histogram('api_duration_ms', duration, { endpoint: '/api/constitutions' })

// View metrics
const stats = metrics.getStats()
```

## Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Development Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests
5. Commit (`git commit -m 'feat: add amazing feature'`)
6. Push (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Code Style

- TypeScript strict mode
- ESLint + Prettier
- Conventional commits
- Tests required for new features

## Roadmap

See [docs/PHASE3_OVERVIEW.md](docs/PHASE3_OVERVIEW.md) for detailed roadmap.

### Current Status: Phase 3 (~70% Complete)

**Completed:**
- ✅ Complete vertical slice with demo UI
- ✅ Zod validation on all inputs
- ✅ Docker setup with app + database
- ✅ Logging and metrics system
- ✅ Adapter pattern for extensibility
- ✅ Communities and members API
- ✅ Comprehensive documentation

**In Progress:**
- 🚧 Enhanced test coverage
- 🚧 Template system
- 🚧 Advanced approval workflows

**Planned (Phase 4+):**
- 📋 Real-time collaboration
- 📋 Visual diff viewer
- 📋 PDF export functionality
- 📋 Governance dashboard
- 📋 Multi-language support
- 📋 Mobile app

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with Next.js and Prisma
- Powered by OpenAI for AI assistance
- Inspired by real-world governance challenges
- Part of the broader AI governance ecosystem

## Support

- **Documentation**: [docs/](docs/)
- **Issues**: [GitHub Issues](https://github.com/yourusername/social-contract-constitution-designer/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/social-contract-constitution-designer/discussions)

---

**Built with ❤️ for better community governance**

[🌟 Star on GitHub](https://github.com/yourusername/social-contract-constitution-designer) | [📖 Read the Docs](docs/) | [🚀 View Demo](http://localhost:3000/demo)
