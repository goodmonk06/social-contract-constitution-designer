import { PrismaClient, DocumentStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create a demo community
  const community = await prisma.community.upsert({
    where: { id: 'demo-community' },
    update: {},
    create: {
      id: 'demo-community',
      name: 'Open Source Collaborative',
      description: 'A community dedicated to open source collaboration and innovation'
    }
  })

  console.log(`✓ Created community: ${community.name}`)

  // Create demo members
  const alice = await prisma.member.upsert({
    where: { id: 'member-alice' },
    update: {},
    create: {
      id: 'member-alice',
      communityId: community.id,
      name: 'Alice Johnson',
      email: 'alice@example.com',
      role: 'admin'
    }
  })

  const bob = await prisma.member.upsert({
    where: { id: 'member-bob' },
    update: {},
    create: {
      id: 'member-bob',
      communityId: community.id,
      name: 'Bob Smith',
      email: 'bob@example.com',
      role: 'member'
    }
  })

  console.log(`✓ Created members: ${alice.name}, ${bob.name}`)

  // Create an active constitution
  const activeConstitution = await prisma.constitutionDocument.upsert({
    where: { id: 'constitution-v1' },
    update: {},
    create: {
      id: 'constitution-v1',
      communityId: community.id,
      title: 'Open Source Collaborative Constitution',
      version: 1,
      status: DocumentStatus.ACTIVE,
      activatedAt: new Date('2024-01-01'),
      bodyMarkdown: `# Preamble

We, the members of the Open Source Collaborative, establish this constitution to:

- Foster innovation through open collaboration
- Maintain transparent and inclusive governance
- Protect the rights and responsibilities of all members
- Ensure sustainable community growth

This constitution serves as our social contract and guides all community activities.`,
      sections: {
        create: [
          {
            orderIndex: 0,
            heading: 'Core Principles',
            bodyMarkdown: `## 1.1 Openness

All community work shall be conducted in the open, with public repositories and transparent decision-making processes.

## 1.2 Collaboration

We encourage collaborative work over individual efforts. Knowledge sharing is fundamental to our success.

## 1.3 Meritocracy

Contributions are valued based on their merit, not the contributor's status or tenure.

## 1.4 Respect

All members shall treat each other with respect, fostering an inclusive and welcoming environment.`
          },
          {
            orderIndex: 1,
            heading: 'Member Rights',
            bodyMarkdown: `## 2.1 Participation Rights

Every member has the right to:

- Participate in community discussions
- Propose changes to projects and governance
- Vote on matters affecting the community
- Access all public community resources

## 2.2 Protection from Discrimination

No member shall be discriminated against based on any personal characteristic. Merit and contribution are our only criteria.

## 2.3 Right to Appeal

Members have the right to appeal any decision that affects them directly.`
          },
          {
            orderIndex: 2,
            heading: 'Member Responsibilities',
            bodyMarkdown: `## 3.1 Code of Conduct

All members must:

- Follow the community code of conduct
- Respect intellectual property rights
- Maintain professional communication
- Report violations of community standards

## 3.2 Contribution Quality

Members contributing code or documentation must:

- Follow established style guides
- Write clear commit messages
- Provide adequate test coverage
- Respond to review feedback in a timely manner

## 3.3 Collaboration

Members are expected to:

- Help newcomers
- Share knowledge freely
- Give credit where due
- Work constructively with others`
          },
          {
            orderIndex: 3,
            heading: 'Conflict Resolution',
            bodyMarkdown: `## 4.1 Resolution Process

Conflicts shall be resolved through:

1. **Direct Communication**: Parties attempt to resolve the issue directly
2. **Mediation**: A neutral community member facilitates discussion
3. **Council Review**: The governance council reviews and decides
4. **Appeal**: Parties may appeal to the full membership

## 4.2 Sanctions

Violations may result in:

- Warning
- Temporary suspension of privileges
- Permanent ban from the community

All sanctions require documentation and may be appealed.`
          },
          {
            orderIndex: 4,
            heading: 'Amendment Process',
            bodyMarkdown: `## 5.1 Proposing Amendments

Any member may propose amendments by:

1. Creating a formal change proposal
2. Providing rationale for the change
3. Allowing a 2-week comment period

## 5.2 Approval Process

Amendments require:

- Approval from 2/3 of governance council
- No major objections from the community
- Final review by founding members

## 5.3 Implementation

Approved amendments:

- Take effect 30 days after approval
- Create a new version of the constitution
- Deprecate the previous version`
          }
        ]
      }
    }
  })

  console.log(`✓ Created constitution: ${activeConstitution.title}`)

  // Create a draft constitution (next version)
  const draftConstitution = await prisma.constitutionDocument.upsert({
    where: { id: 'constitution-v2' },
    update: {},
    create: {
      id: 'constitution-v2',
      communityId: community.id,
      title: 'Open Source Collaborative Constitution',
      version: 2,
      status: DocumentStatus.DRAFT,
      bodyMarkdown: `# Preamble

We, the members of the Open Source Collaborative, establish this constitution to:

- Foster innovation through open collaboration
- Maintain transparent and inclusive governance
- Protect the rights and responsibilities of all members
- Ensure sustainable community growth
- **Promote environmental sustainability in our practices**

This constitution serves as our social contract and guides all community activities.`,
      sections: {
        create: [
          {
            orderIndex: 0,
            heading: 'Core Principles',
            bodyMarkdown: `## 1.1 Openness

All community work shall be conducted in the open, with public repositories and transparent decision-making processes.

## 1.2 Collaboration

We encourage collaborative work over individual efforts. Knowledge sharing is fundamental to our success.

## 1.3 Meritocracy

Contributions are valued based on their merit, not the contributor's status or tenure.

## 1.4 Respect

All members shall treat each other with respect, fostering an inclusive and welcoming environment.

## 1.5 Sustainability

We commit to environmentally sustainable practices in our operations and encourage green technology solutions.`
          }
        ]
      }
    }
  })

  console.log(`✓ Created draft constitution v${draftConstitution.version}`)

  // Create a change proposal
  const proposal = await prisma.changeProposal.upsert({
    where: { id: 'proposal-1' },
    update: {},
    create: {
      id: 'proposal-1',
      documentId: activeConstitution.id,
      proposerMemberId: bob.id,
      title: 'Add Environmental Sustainability Principle',
      proposedDiffMarkdown: `@@ -5,6 +5,7 @@
 - Maintain transparent and inclusive governance
 - Protect the rights and responsibilities of all members
 - Ensure sustainable community growth
+- Promote environmental sustainability in our practices

 This constitution serves as our social contract`,
      rationaleMarkdown: `# Rationale

As a forward-thinking community, we should explicitly commit to environmental sustainability. This addition:

1. **Aligns with modern values**: Environmental consciousness is increasingly important
2. **Guides future decisions**: Provides a framework for sustainable technology choices
3. **Attracts like-minded members**: Shows our commitment to responsible innovation

## Proposed Changes

Add "Promote environmental sustainability in our practices" to the preamble and create a new section 1.5 in Core Principles.

## Impact

This change requires:
- Minor update to onboarding materials
- Consideration of environmental impact in technical decisions
- No immediate operational changes`,
      status: 'OPEN'
    }
  })

  console.log(`✓ Created change proposal: ${proposal.title}`)

  // Create reviews
  const review = await prisma.changeReview.upsert({
    where: {
      changeProposalId_reviewerMemberId: {
        changeProposalId: proposal.id,
        reviewerMemberId: alice.id
      }
    },
    update: {},
    create: {
      changeProposalId: proposal.id,
      reviewerMemberId: alice.id,
      decision: 'APPROVE',
      commentMarkdown: `I strongly support this proposal. Environmental sustainability should be a core principle of our community.

The rationale is well-articulated and the impact is minimal. This positions us well for the future.

**Approved with enthusiasm!**`
    }
  })

  console.log(`✓ Created review by ${alice.name}`)

  console.log('\n✅ Seeding completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
