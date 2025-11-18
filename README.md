# Social Contract Constitution Designer

**コミュニティ憲章・行動規範・合意事項をAIと共に設計する「ソーシャルコントラクト・デザイナー」**

A comprehensive system for designing, managing, and evolving community constitutions and social contracts with AI-assisted drafting and a robust change management workflow.

## Overview

The Social Contract Constitution Designer is a specialized governance tool that enables communities to:

- **Create and manage constitutional documents** with full version control
- **Structure constitutions** into logical sections with markdown support
- **Propose and review changes** through a formal workflow with diff tracking
- **Leverage AI assistance** for drafting, improving, and suggesting alternative wording
- **Track complete history** of all amendments and versions
- **Integrate with governance systems** like the ai-council-governance-engine

## Key Features

### 📜 Document Management
- Create constitutional documents with structured sections
- Full markdown support for rich text formatting
- Version control with activation and deprecation tracking
- Multi-version support (draft, active, deprecated states)

### 🔄 Change Workflow
- Formal change proposal system
- Diff-based change tracking
- Review and approval process
- Automatic version creation on accepted changes

### 🤖 AI Assistance
- Generate initial constitution drafts from descriptions
- Suggest improvements to existing content
- Provide alternative wording suggestions
- Powered by OpenAI GPT-4

### 📊 Governance Integration
- Designed to integrate with ai-council-governance-engine
- Member-based access control
- Community-scoped constitutions
- Audit trail for all changes

## Architecture

### Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **AI**: OpenAI API (GPT-4)
- **Styling**: Tailwind CSS
- **Testing**: Jest

### Domain Model

```
Community
├── Members (proposers, reviewers)
└── ConstitutionDocuments
    ├── Sections (ordered, markdown)
    └── ChangeProposals
        └── ChangeReviews (approve/reject/request changes)
```

#### Core Entities

**ConstitutionDocument**
- `id`, `communityId`, `title`, `version`, `status`, `bodyMarkdown`
- `createdAt`, `activatedAt`, `deprecatedAt`
- Status: `DRAFT` | `ACTIVE` | `DEPRECATED`

**ConstitutionSection**
- `id`, `documentId`, `orderIndex`, `heading`, `bodyMarkdown`

**ChangeProposal**
- `id`, `documentId`, `proposerMemberId`, `title`
- `proposedDiffMarkdown`, `rationaleMarkdown`
- `status`: `OPEN` | `ACCEPTED` | `REJECTED`

**ChangeReview**
- `id`, `changeProposalId`, `reviewerMemberId`
- `decision`: `APPROVE` | `REQUEST_CHANGES` | `REJECT`
- `commentMarkdown`

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Docker (optional, for containerized database)

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/social-contract-constitution-designer.git
cd social-contract-constitution-designer
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
```

Edit `.env` and configure:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/constitution_designer?schema=public"
OPENAI_API_KEY="sk-your-api-key-here"  # Optional, for AI features
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. **Start PostgreSQL (using Docker)**

```bash
npm run docker:up
```

Or use your own PostgreSQL instance.

5. **Run database migrations**

```bash
npm run db:push
```

6. **Seed the database with sample data**

```bash
npm run db:seed
```

7. **Start the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Usage

### Creating a Constitution

1. Navigate to the constitutions page
2. Click "Create New Constitution"
3. Enter title and preamble
4. Add sections with headings and content
5. Save as draft
6. Review and activate when ready

### Proposing Changes

1. View an active constitution
2. Click "Propose Change"
3. Describe the change and provide a diff
4. Explain the rationale
5. Submit for review

### Reviewing Proposals

1. Navigate to change proposals
2. Select a proposal to review
3. Review the diff and rationale
4. Approve, request changes, or reject
5. Add comments explaining your decision

### AI Assistance

The system provides AI-powered assistance for:

**Generating Drafts**
```typescript
POST /api/ai/assist
{
  "type": "draft",
  "prompt": "Create a constitution for a software development community focused on open source collaboration"
}
```

**Suggesting Improvements**
```typescript
POST /api/ai/assist
{
  "type": "improve",
  "prompt": "Improve clarity and structure",
  "context": "Current section text..."
}
```

**Alternative Wording**
```typescript
POST /api/ai/assist
{
  "type": "suggest",
  "prompt": "Make this more inclusive",
  "context": "Current text..."
}
```

## API Reference

### Constitution Endpoints

- `GET /api/constitutions?communityId={id}` - List constitutions
- `POST /api/constitutions` - Create constitution
- `GET /api/constitutions/{id}` - Get constitution
- `PATCH /api/constitutions/{id}` - Update constitution
- `DELETE /api/constitutions/{id}` - Delete draft constitution
- `POST /api/constitutions/{id}/activate` - Activate constitution

### Proposal Endpoints

- `GET /api/proposals?documentId={id}` - List proposals
- `POST /api/proposals` - Create proposal
- `GET /api/proposals/{id}` - Get proposal
- `POST /api/proposals/{id}/accept` - Accept proposal
- `POST /api/proposals/{id}/reject` - Reject proposal
- `POST /api/proposals/{id}/reviews` - Add review

### AI Endpoints

- `POST /api/ai/assist` - Get AI assistance

## Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Tests cover:
- Service layer business logic
- Version control workflows
- Change proposal lifecycle
- Error handling

## Deployment

### Database Migration

For production deployment:

```bash
npm run db:migrate
```

### Build and Start

```bash
npm run build
npm start
```

### Environment Variables

Ensure all required environment variables are set in production:
- `DATABASE_URL` - Production database connection
- `OPENAI_API_KEY` - For AI features (optional)
- `NEXT_PUBLIC_APP_URL` - Public URL of your deployment

## Integration with AI Council Governance Engine

This constitution designer is designed to integrate seamlessly with the [ai-council-governance-engine](https://github.com/yourusername/ai-council-governance-engine).

### Integration Points

1. **Constitutional Authority**
   - Constitutions created here serve as the foundational governance documents
   - The governance engine enforces rules defined in the active constitution
   - Changes to the constitution trigger governance policy updates

2. **Decision Framework**
   - Constitutional principles guide AI council decisions
   - Conflict resolution processes defined here are executed by the governance engine
   - Member rights and responsibilities are enforced

3. **Amendment Process**
   - Change proposals can trigger governance workflows
   - Council votes on constitutional amendments
   - Approved changes update both systems atomically

4. **Data Synchronization**
   - Communities are shared between systems
   - Members have unified identities
   - Constitutional changes emit events consumed by the governance engine

### Workflow Example

```
1. Community creates constitution in Constitution Designer
2. Constitution defines decision-making rules and member rights
3. Governance Engine imports and enforces these rules
4. Member proposes constitutional amendment
5. Governance Engine orchestrates review and voting
6. Approved amendment creates new constitution version
7. Governance Engine updates policies based on new version
```

### API Integration

The governance engine can subscribe to constitution changes:

```typescript
// Webhook endpoint for constitution updates
POST /api/webhooks/constitution-changed
{
  "event": "constitution.activated",
  "constitutionId": "doc-123",
  "version": 2,
  "changes": [...],
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Architecture Decisions

### Why Version Control?

Constitutions are living documents that evolve with communities. Version control provides:
- Complete audit trail of all changes
- Ability to reference historical versions
- Clear understanding of what changed and why
- Rollback capability if needed

### Why Diff-Based Changes?

Using diffs (rather than free-form change descriptions):
- Provides precise, unambiguous change specifications
- Enables automatic application of approved changes
- Facilitates technical review
- Creates clear documentation

### Why AI Assistance?

Constitutional drafting is challenging:
- Requires legal precision and clarity
- Must balance multiple concerns
- Benefits from expert guidance
- AI can suggest improvements and alternatives

### Why Separate from Governance Engine?

Separation of concerns:
- Constitution design is a distinct activity from governance execution
- Different user personas (drafters vs. decision-makers)
- Allows specialized UI/UX for each domain
- Enables independent evolution of each system

## Development

### Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── api/               # API route handlers
│   ├── constitutions/     # Constitution management UI
│   ├── proposals/         # Proposal management UI
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── ConstitutionEditor.tsx
│   └── ConstitutionViewer.tsx
├── lib/                   # Utilities
│   ├── prisma.ts         # Database client
│   └── errors.ts         # Error classes
├── services/             # Business logic
│   ├── constitution.service.ts
│   ├── change-proposal.service.ts
│   └── ai-assistance.service.ts
└── types/                # TypeScript types
    └── index.ts

prisma/
├── schema.prisma         # Database schema
└── seed.ts              # Seed data
```

### Code Style

- **TypeScript**: Strict mode enabled
- **Formatting**: Prettier with default settings
- **Linting**: ESLint with Next.js config
- **Naming**: camelCase for variables, PascalCase for components

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Submit a pull request

## Roadmap

- [ ] Real-time collaboration on drafts
- [ ] Visual diff viewer
- [ ] Markdown templates for common constitution types
- [ ] Export to PDF/Word
- [ ] Multi-language support
- [ ] Advanced AI features (summary, Q&A)
- [ ] Integration webhooks
- [ ] Approval voting mechanisms
- [ ] Constitutional history visualization

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or contributions:
- GitHub Issues: [Report an issue](https://github.com/yourusername/social-contract-constitution-designer/issues)
- Documentation: This README and inline code comments
- Community: Join our discussions

## Acknowledgments

- Built with Next.js and Prisma
- Powered by OpenAI for AI assistance
- Inspired by real-world governance challenges
- Part of the broader AI governance ecosystem

---

**Built with ❤️ for better community governance**
