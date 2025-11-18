# Architecture Documentation

## System Overview

The Social Contract Constitution Designer is built as a modern full-stack TypeScript application using Next.js 14 with the App Router pattern.

## Architecture Layers

```
┌─────────────────────────────────────────┐
│          Presentation Layer             │
│  (React Components, Next.js Pages)      │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│           API Layer                     │
│  (Next.js API Routes)                   │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│         Service Layer                   │
│  (Business Logic)                       │
└─────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│          Data Layer                     │
│  (Prisma ORM, PostgreSQL)               │
└─────────────────────────────────────────┘
```

## Key Design Patterns

### 1. Service Layer Pattern

Business logic is encapsulated in service classes:

- `ConstitutionService`: Manages constitution CRUD and versioning
- `ChangeProposalService`: Handles proposal lifecycle
- `AIAssistanceService`: Interfaces with OpenAI

Benefits:
- Separation of concerns
- Testability
- Reusability across API routes

### 2. Repository Pattern (via Prisma)

Database access is abstracted through Prisma ORM:

```typescript
// Clean, type-safe queries
const document = await prisma.constitutionDocument.findUnique({
  where: { id },
  include: { sections: true }
})
```

### 3. Error Handling Pattern

Custom error classes provide consistent error handling:

```typescript
throw new NotFoundError('Constitution', id)
// → { statusCode: 404, code: 'NOT_FOUND' }
```

## Data Flow

### Creating a Constitution

```
User Input (UI)
    ↓
ConstitutionEditor Component
    ↓
API: POST /api/constitutions
    ↓
ConstitutionService.createConstitution()
    ↓
Prisma Transaction
    ↓
Database (PostgreSQL)
    ↓
Response to UI
```

### Change Proposal Workflow

```
1. User creates proposal
   ↓
2. ChangeProposalService validates
   ↓
3. Stores proposal (status: OPEN)
   ↓
4. Reviewers submit reviews
   ↓
5. Admin accepts/rejects
   ↓
6. If accepted:
   - Create new constitution version
   - Apply diff
   - Update proposal status
```

## Database Schema Design

### Normalization

The schema is normalized to 3NF:

1. **Communities** - Top-level container
2. **Members** - Users scoped to communities
3. **ConstitutionDocuments** - Versioned documents
4. **ConstitutionSections** - Ordered sections within documents
5. **ChangeProposals** - Proposed amendments
6. **ChangeReviews** - Reviews of proposals

### Versioning Strategy

Each constitution has:
- `version`: Integer, auto-incremented
- `status`: Enum (DRAFT, ACTIVE, DEPRECATED)
- `activatedAt`: Timestamp when activated
- `deprecatedAt`: Timestamp when superseded

Only one ACTIVE constitution per community at a time.

### Cascading Deletes

- Deleting a community cascades to all related data
- Deleting a document cascades to sections and proposals
- Ensures referential integrity

## API Design

### RESTful Conventions

- `GET` - Retrieve resources
- `POST` - Create resources
- `PATCH` - Update resources
- `DELETE` - Remove resources

### Resource-Oriented URLs

```
/api/constitutions
/api/constitutions/{id}
/api/constitutions/{id}/activate
/api/proposals
/api/proposals/{id}
/api/proposals/{id}/accept
/api/proposals/{id}/reviews
```

### Error Responses

Consistent error format:

```json
{
  "error": "Human-readable message",
  "code": "MACHINE_READABLE_CODE",
  "statusCode": 404
}
```

## Security Considerations

### Input Validation

- All API inputs are validated
- TypeScript provides compile-time type safety
- Zod schemas for runtime validation (future enhancement)

### SQL Injection Prevention

- Prisma ORM parameterizes all queries
- No raw SQL without proper escaping

### XSS Prevention

- React automatically escapes output
- Markdown rendering uses `react-markdown` with sanitization

### CSRF Protection

- Next.js provides built-in CSRF protection
- API routes use proper HTTP methods

## Performance Optimizations

### Database Queries

- Selective field inclusion with Prisma
- Proper indexing on frequently queried fields
- Transaction batching for related operations

### Caching Strategy

- Next.js automatic page caching
- API responses cacheable with proper headers
- Consider Redis for production (future)

### Code Splitting

- Next.js automatic code splitting
- Dynamic imports for heavy components
- Route-based chunking

## AI Integration Architecture

### OpenAI Service Layer

```typescript
AIAssistanceService
  ↓
OpenAI API (GPT-4)
  ↓
Process and validate response
  ↓
Return to caller
```

### Prompt Engineering

System prompts are tailored per use case:
- `draft`: Constitutional drafting expert
- `suggest`: Editorial expert
- `improve`: Improvement specialist

### Error Handling

- Graceful degradation if API unavailable
- User-friendly error messages
- Logging for debugging

## Testing Strategy

### Unit Tests

Test service layer in isolation:
- Mock Prisma client
- Test business logic
- Verify error handling

### Integration Tests

Test API routes:
- Real database (test instance)
- End-to-end workflows
- Error scenarios

### E2E Tests (Future)

- Cypress or Playwright
- Full user workflows
- Cross-browser testing

## Deployment Architecture

### Production Setup

```
┌─────────────────┐
│   Vercel/       │
│   Next.js       │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│   PostgreSQL    │
│   (Supabase/    │
│    Neon)        │
└─────────────────┘
```

### Environment Variables

- `DATABASE_URL`: Connection string
- `OPENAI_API_KEY`: AI features
- `NEXT_PUBLIC_APP_URL`: Public URL

### Scaling Considerations

- Stateless API design (horizontal scaling)
- Database connection pooling
- CDN for static assets
- Consider read replicas for high traffic

## Integration Points

### With AI Council Governance Engine

```
Constitution Designer
        ↓
    Webhooks/Events
        ↓
Governance Engine
        ↓
    Policy Updates
```

Data synchronized:
- Communities
- Members
- Active constitutions
- Amendment events

## Future Architecture Enhancements

### Real-time Features

- WebSocket integration
- Collaborative editing (CRDT)
- Live preview updates

### Event Sourcing

- Track all state changes
- Audit trail
- Time-travel debugging

### Microservices

Potential service extraction:
- AI Service (separate deployment)
- Webhook Service (event distribution)
- Export Service (PDF/Word generation)

### Observability

- Structured logging (Winston/Pino)
- Metrics (Prometheus)
- Tracing (OpenTelemetry)
- Error tracking (Sentry)

## Conclusion

This architecture balances:
- **Simplicity**: Easy to understand and maintain
- **Scalability**: Can grow with demand
- **Maintainability**: Clear separation of concerns
- **Extensibility**: Easy to add new features

The modular design allows for incremental improvements while maintaining stability.
