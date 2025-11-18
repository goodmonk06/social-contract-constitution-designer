# API Reference

Complete API documentation for the Social Contract Constitution Designer.

## Base URL

```
http://localhost:3000/api
```

## Authentication

Currently, authentication is not implemented. All endpoints are open for development purposes. In production, implement proper authentication middleware.

## Common Response Formats

### Success Response

```json
{
  "data": { /* response data */ }
}
```

### Error Response

```json
{
  "error": "Human-readable error message",
  "code": "MACHINE_READABLE_CODE",
  "details": [ /* validation errors if applicable */ ]
}
```

## Endpoints

### Communities

#### List All Communities

```http
GET /api/communities
```

**Response:**

```json
[
  {
    "id": "community-1",
    "name": "Open Source Collaborative",
    "description": "A community for open source collaboration",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "_count": {
      "members": 10,
      "constitutions": 2
    }
  }
]
```

#### Create Community

```http
POST /api/communities
```

**Request Body:**

```json
{
  "name": "My Community",
  "description": "Optional description"
}
```

**Validation Rules:**
- `name`: 3-100 characters, required
- `description`: max 500 characters, optional

**Response:** `201 Created`

#### Get Community

```http
GET /api/communities/{id}
```

**Response:**

```json
{
  "id": "community-1",
  "name": "Open Source Collaborative",
  "description": "...",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "members": [ /* first 10 members */ ],
  "constitutions": [ /* last 5 constitutions */ ],
  "_count": {
    "members": 10,
    "constitutions": 2
  }
}
```

#### Update Community

```http
PATCH /api/communities/{id}
```

**Request Body:**

```json
{
  "name": "Updated Name",
  "description": "Updated description"
}
```

**Response:** `200 OK`

#### Delete Community

```http
DELETE /api/communities/{id}
```

**Response:**

```json
{
  "success": true
}
```

**Note:** Deletes all related members and constitutions (cascade).

---

### Members

#### List Members

```http
GET /api/members?communityId={communityId}
```

**Query Parameters:**
- `communityId` (required): Community ID

**Response:**

```json
[
  {
    "id": "member-1",
    "communityId": "community-1",
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "role": "admin",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### Create Member

```http
POST /api/members
```

**Request Body:**

```json
{
  "communityId": "community-1",
  "name": "Bob Smith",
  "email": "bob@example.com",
  "role": "member"
}
```

**Validation Rules:**
- `communityId`: required
- `name`: 2-100 characters, required
- `email`: valid email, required
- `role`: string, defaults to "member"

**Response:** `201 Created`

#### Get Member

```http
GET /api/members/{id}
```

**Response:**

```json
{
  "id": "member-1",
  "communityId": "community-1",
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "role": "admin",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "community": { /* community object */ },
  "proposedChanges": [ /* last 10 proposals */ ],
  "reviews": [ /* last 10 reviews */ ]
}
```

#### Update Member

```http
PATCH /api/members/{id}
```

**Request Body:**

```json
{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "role": "moderator"
}
```

**Response:** `200 OK`

#### Delete Member

```http
DELETE /api/members/{id}
```

**Response:**

```json
{
  "success": true
}
```

---

### Constitutions

#### List Constitutions

```http
GET /api/constitutions?communityId={communityId}
```

**Query Parameters:**
- `communityId` (required): Community ID

**Response:**

```json
[
  {
    "id": "constitution-1",
    "communityId": "community-1",
    "title": "Community Constitution v1.0",
    "version": 1,
    "status": "ACTIVE",
    "bodyMarkdown": "# Preamble\n\n...",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "activatedAt": "2024-01-01T00:00:00.000Z",
    "deprecatedAt": null,
    "sections": [
      {
        "id": "section-1",
        "documentId": "constitution-1",
        "orderIndex": 0,
        "heading": "Core Principles",
        "bodyMarkdown": "## 1.1 Openness\n\n...",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
]
```

#### Create Constitution

```http
POST /api/constitutions
```

**Request Body:**

```json
{
  "communityId": "community-1",
  "title": "My Constitution",
  "bodyMarkdown": "# Preamble\n\nWe the people...",
  "sections": [
    {
      "heading": "Article I",
      "bodyMarkdown": "## Section 1\n\n...",
      "orderIndex": 0
    }
  ]
}
```

**Validation Rules:**
- `communityId`: required
- `title`: 3-200 characters, required
- `bodyMarkdown`: required
- `sections`: array of section objects

**Response:** `201 Created`

#### Get Constitution

```http
GET /api/constitutions/{id}
```

**Response:**

```json
{
  "id": "constitution-1",
  "communityId": "community-1",
  "title": "Community Constitution v1.0",
  "version": 1,
  "status": "ACTIVE",
  "bodyMarkdown": "...",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "activatedAt": "2024-01-01T00:00:00.000Z",
  "sections": [ /* array of sections */ ]
}
```

#### Update Constitution

```http
PATCH /api/constitutions/{id}
```

**Request Body:**

```json
{
  "title": "Updated Title",
  "bodyMarkdown": "Updated content",
  "sections": [
    {
      "heading": "Updated Heading",
      "bodyMarkdown": "Updated content",
      "orderIndex": 0
    }
  ]
}
```

**Note:** Only DRAFT constitutions can be updated.

**Response:** `200 OK`

#### Activate Constitution

```http
POST /api/constitutions/{id}/activate
```

**Response:**

```json
{
  "newDocument": { /* activated constitution */ },
  "previousDocument": { /* deprecated constitution or null */ }
}
```

**Note:** Activating a constitution deprecates the current active one.

#### Delete Constitution

```http
DELETE /api/constitutions/{id}
```

**Response:**

```json
{
  "success": true
}
```

**Note:** Only DRAFT constitutions can be deleted.

---

### Change Proposals

#### List Proposals

```http
GET /api/proposals?documentId={documentId}
```

**Query Parameters:**
- `documentId` (required): Constitution document ID

**Response:**

```json
[
  {
    "id": "proposal-1",
    "documentId": "constitution-1",
    "proposerMemberId": "member-1",
    "title": "Add Environmental Sustainability Principle",
    "proposedDiffMarkdown": "...",
    "rationaleMarkdown": "...",
    "status": "OPEN",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "proposer": { /* member object */ },
    "reviews": [ /* array of reviews */ ]
  }
]
```

#### Create Proposal

```http
POST /api/proposals
```

**Request Body:**

```json
{
  "documentId": "constitution-1",
  "proposerMemberId": "member-1",
  "title": "My Proposal",
  "proposedDiffMarkdown": "@@ -1,3 +1,4 @@\n...",
  "rationaleMarkdown": "# Rationale\n\nThis change is needed because..."
}
```

**Validation Rules:**
- `documentId`: required
- `proposerMemberId`: required
- `title`: 5-200 characters, required
- `proposedDiffMarkdown`: required
- `rationaleMarkdown`: min 10 characters, required

**Response:** `201 Created`

#### Get Proposal

```http
GET /api/proposals/{id}
```

**Response:**

```json
{
  "id": "proposal-1",
  "documentId": "constitution-1",
  "proposerMemberId": "member-1",
  "title": "...",
  "proposedDiffMarkdown": "...",
  "rationaleMarkdown": "...",
  "status": "OPEN",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "resolvedAt": null,
  "document": { /* constitution object */ },
  "proposer": { /* member object */ },
  "reviews": [
    {
      "id": "review-1",
      "changeProposalId": "proposal-1",
      "reviewerMemberId": "member-2",
      "decision": "APPROVE",
      "commentMarkdown": "Great proposal!",
      "createdAt": "2024-01-02T00:00:00.000Z",
      "reviewer": { /* member object */ }
    }
  ]
}
```

#### Accept Proposal

```http
POST /api/proposals/{id}/accept
```

**Response:**

```json
{
  "newDocument": { /* new draft constitution with changes applied */ },
  "appliedProposal": { /* updated proposal with ACCEPTED status */ }
}
```

#### Reject Proposal

```http
POST /api/proposals/{id}/reject
```

**Response:**

```json
{
  "id": "proposal-1",
  "status": "REJECTED",
  "resolvedAt": "2024-01-03T00:00:00.000Z",
  /* ...other fields */
}
```

#### Add Review

```http
POST /api/proposals/{id}/reviews
```

**Request Body:**

```json
{
  "reviewerMemberId": "member-2",
  "decision": "APPROVE",
  "commentMarkdown": "This looks good to me!"
}
```

**Validation Rules:**
- `reviewerMemberId`: required
- `decision`: must be "APPROVE", "REQUEST_CHANGES", or "REJECT"
- `commentMarkdown`: min 5 characters, required

**Response:** `201 Created`

---

### AI Assistance

#### Get AI Assistance

```http
POST /api/ai/assist
```

**Request Body:**

```json
{
  "type": "draft",
  "prompt": "Create a constitution for a software development community",
  "context": "Optional existing content to improve"
}
```

**Types:**
- `draft`: Generate a new constitution from scratch
- `suggest`: Suggest alternative wording
- `improve`: Suggest improvements to existing content

**Validation Rules:**
- `type`: must be "draft", "suggest", or "improve", required
- `prompt`: 5-2000 characters, required
- `context`: max 10000 characters, optional

**Response:**

```json
{
  "generatedText": "# Generated Constitution\n\n...",
  "usage": {
    "promptTokens": 100,
    "completionTokens": 500,
    "totalTokens": 600
  }
}
```

**Note:** Requires OPENAI_API_KEY environment variable to be set. Returns 503 if not configured.

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource already exists |
| `DUPLICATE_ERROR` | 409 | Unique constraint violation |
| `UNAUTHORIZED` | 401 | Authentication required |
| `INTERNAL_ERROR` | 500 | Server error |
| `UNKNOWN_ERROR` | 500 | Unexpected error |

## Rate Limiting

Not currently implemented. In production, consider adding rate limiting to prevent abuse.

## Pagination

Not currently implemented. All list endpoints return all matching records. In production, implement cursor-based or offset pagination for large datasets.

## Filtering & Sorting

Not currently implemented. In production, add query parameters for filtering and sorting list endpoints.

## Versioning

API version is implicit (v1). Future versions will use URL versioning (e.g., `/api/v2/`).
