# SubDub — Backend API Reference
> **Purpose:** Full reference guide for frontend development. Covers project architecture, data models, all API endpoints, request/response formats, authentication, error handling, and business logic.

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Database Models](#4-database-models)
5. [Authentication & Authorization](#5-authentication--authorization)
6. [API Endpoints](#6-api-endpoints)
   - [Auth Routes](#61-auth-routes--apiv1auth)
   - [User Routes](#62-user-routes--apiv1users)
   - [Subscription Routes](#63-subscription-routes--apiv1subscriptions)
   - [Organisation Routes](#64-organisation-routes--apiv1organisations)
   - [Workflow Routes](#65-workflow-routes--apiv1workflows)
7. [Enum Reference (Valid Field Values)](#7-enum-reference-valid-field-values)
8. [Business Logic Summary](#8-business-logic-summary)
9. [Error Handling](#9-error-handling)
10. [Security Layer (Arcjet)](#10-security-layer-arcjet)
11. [Reminder Email Workflow](#11-reminder-email-workflow)
12. [Environment Variables](#12-environment-variables)
13. [Frontend Integration Checklist](#13-frontend-integration-checklist)

---

## 1. Project Overview

**SubDub** is a **multi-tenant Subscription Management API**.

Users can:
- Register and log in (JWT-based session)
- Create and track subscriptions (Netflix, Spotify, etc.)
- Belong to an **Organisation** (team/company) and share subscriptions
- Receive **automated email reminders** before a subscription renews (7, 5, 2, 1 days before)

The API is organized around **5 route groups**, all under the base path `/api/v1/`.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ES Modules) |
| Web Framework | Express.js v4 |
| Database | MySQL (via Prisma ORM v6) |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` for password hashing |
| Email | Nodemailer (Gmail SMTP) |
| Workflow/Scheduling | Upstash QStash (`@upstash/workflow`) |
| Rate Limiting / Bot Protection | Arcjet (currently **disabled** in production) |
| Env Management | `dotenv` (loads `.env.development.local` or `.env.production.local`) |

---

## 3. Project Structure

```
Subscription/
├── app.js                         # Entry point — mounts all routers, starts server
├── prisma/
│   └── schema.prisma              # Database schema (models + enums)
├── database/
│   └── prisma.js                  # Prisma client singleton + DB connect function
├── config/
│   ├── env.js                     # Exports all environment variables
│   ├── nodemailer.js              # Gmail SMTP transporter
│   ├── upstash.js                 # Upstash QStash workflow client
│   └── arcjet.js                  # Arcjet bot/rate-limit protection (disabled)
├── routes/
│   ├── auth.routes.js             # /api/v1/auth
│   ├── user.routes.js             # /api/v1/users
│   ├── subscription.routes.js     # /api/v1/subscriptions
│   ├── organisation.routes.js     # /api/v1/organisations
│   └── workflow.route.js          # /api/v1/workflows
├── controllers/
│   ├── auth.controller.js
│   ├── user.controller.js
│   ├── subscription.controller.js
│   ├── organisation.controller.js
│   └── workflow.controller.js
├── middlewares/
│   ├── auth.middleware.js          # JWT authorize + requireRole
│   ├── error.middleware.js         # Global error handler
│   └── arcjet.middleware.js        # (currently commented out in app.js)
└── utils/
    ├── subscription.helper.js      # Auto-computes renewalDate and status
    ├── send-email.js               # Sends reminder emails via Nodemailer
    └── email-template.js          # HTML email templates for each reminder type
```

---

## 4. Database Models

All IDs are **UUID strings** (not integers). Timestamps (`createdAt`, `updatedAt`) are auto-managed by Prisma.

### 4.1 User

```
User {
  id             String     (UUID, primary key)
  name           String
  email          String     (unique)
  password       String     (hashed — NEVER returned to frontend)
  organisationId String?    (nullable — null if not in an org)
  role           Role       (enum: admin | viewer | finance)  default: viewer
  subscriptions  Subscription[]
  createdAt      DateTime
  updatedAt      DateTime
}
```

### 4.2 Organisation

```
Organisation {
  id            String   (UUID, primary key)
  name          String
  billingEmail  String
  users         User[]
  subscriptions Subscription[]
  createdAt     DateTime
  updatedAt     DateTime
}
```

### 4.3 Subscription

```
Subscription {
  id             String    (UUID, primary key)
  name           String    (e.g. "Netflix", "Spotify")
  price          Float
  currency       Currency  (enum: USD | EUR | GBP | JPY | AUD | CAD)  default: USD
  frequency      Frequency (enum: daily | weekly | monthly | yearly)
  category       Category  (enum: entertainment | education | productivity | health | other)
  paymentMethod  String    (free text, e.g. "Visa **** 4242")
  status         Status    (enum: active | inactive | canceled)  default: active
  startDate      DateTime
  renewalDate    DateTime  (auto-computed from startDate + frequency if not provided)
  userId         String?   (nullable — owner user)
  organisationId String?   (nullable — owning organisation)
  createdAt      DateTime
  updatedAt      DateTime
}
```

---

## 5. Authentication & Authorization

### How Authentication Works

1. Frontend calls **Sign In** or **Sign Up** → receives a **JWT token**
2. For every **protected route**, the frontend must send the token in the `Authorization` header:
   ```
   Authorization: Bearer <your_jwt_token>
   ```
3. The server verifies the token, looks up the user in the database, and attaches `req.user` to the request.

### Authorization Levels

| Middleware | What it does |
|---|---|
| `authorize` | Validates JWT. If missing/invalid → `401 Unauthorized` |
| `requireRole("admin")` | Checks `req.user.role === "admin"`. If not → `403 Forbidden` |

### Token Format

The JWT payload contains:
```json
{ "userId": "<user_uuid>" }
```

**Important for frontend:** Store the token in memory (or localStorage) and attach it to every request that requires authentication. There is **no cookie-based session** — it's pure Bearer token auth.

---

## 6. API Endpoints

### Base URL
```
http://localhost:<PORT>/api/v1
```
> In production this will be your `SERVER_URL` environment variable.

---

### 6.1 Auth Routes — `/api/v1/auth`

---

#### `POST /api/v1/auth/signup`
Register a new user account.

**Auth required:** ❌ No

**Request Body:**
```json
{
  "name": "Filmon Tesfai",
  "email": "filmon@example.com",
  "password": "mySecurePassword123"
}
```

**Success Response — `201 Created`:**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid-string",
      "name": "Filmon Tesfai",
      "email": "filmon@example.com"
    }
  }
}
```

**Error Responses:**
| Status | Trigger | Response |
|---|---|---|
| `409 Conflict` | Email already registered | `{ "success": false, "message": "User already exists" }` |
| `500` | Server error | `{ "success": false, "message": "Server Error" }` |

**Frontend Notes:**
- After signup, save the `token` and `user` object from `data`
- The user starts with `role: "viewer"` and no organisation

---

#### `POST /api/v1/auth/signin`
Log in with email and password.

**Auth required:** ❌ No

**Request Body:**
```json
{
  "email": "filmon@example.com",
  "password": "mySecurePassword123"
}
```

**Success Response — `200 OK`:**
```json
{
  "success": true,
  "message": "User signed in successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid-string",
      "name": "Filmon Tesfai",
      "email": "filmon@example.com"
    }
  }
}
```

**Error Responses:**
| Status | Trigger | Response |
|---|---|---|
| `404 Not Found` | Email not registered | `{ "success": false, "message": "User not found" }` |
| `401 Unauthorized` | Wrong password | `{ "success": false, "message": "Invalid password" }` |

---

#### `POST /api/v1/auth/signout`
Sign out the current user.

**Auth required:** ❌ No (stateless — just clears client-side token)

**Request Body:** None required

**Success Response — `200 OK`:**
```json
{
  "success": true,
  "message": "Signed out successfully"
}
```

**Frontend Notes:**
- This endpoint is stateless. After calling it, simply **delete the token** from frontend storage.
- No server-side session is invalidated.

---

### 6.2 User Routes — `/api/v1/users`

---

#### `GET /api/v1/users`
Get all users in the system.

**Auth required:** ❌ No (open — you may want to protect this in the future)

**Request Body:** None

**Success Response — `200 OK`:**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": [
    {
      "id": "uuid-string",
      "name": "Filmon Tesfai",
      "email": "filmon@example.com",
      "password": "hashed_password_string",
      "organisationId": null,
      "role": "viewer",
      "createdAt": "2026-04-18T10:00:00.000Z",
      "updatedAt": "2026-04-18T10:00:00.000Z"
    }
  ]
}
```

> ⚠️ **Note:** The `password` field (hashed) is currently included in this response. Your frontend should ignore it, and you should consider filtering it out in the future.

---

#### `GET /api/v1/users/:id`
Get a single user by their UUID.

**Auth required:** ✅ Yes (`Authorization: Bearer <token>`)

**URL Parameter:** `id` — the UUID of the user to fetch

**Success Response — `200 OK`:**
```json
{
  "success": true,
  "message": "User retrieved successfully",
  "data": {
    "id": "uuid-string",
    "name": "Filmon Tesfai",
    "email": "filmon@example.com",
    "organisationId": "org-uuid-or-null",
    "role": "viewer",
    "createdAt": "2026-04-18T10:00:00.000Z",
    "updatedAt": "2026-04-18T10:00:00.000Z"
  }
}
```
> ✅ **Password is excluded** from this response (it uses a `select` filter).

**Error Responses:**
| Status | Trigger | Response |
|---|---|---|
| `401 Unauthorized` | Missing or invalid token | `{ "message": "Unauthorized" }` |
| `404 Not Found` | User ID doesn't exist | `{ "success": false, "message": "User not found" }` |

---

#### `POST /api/v1/users`
Placeholder — not yet implemented.

**Response:**
```json
{ "message": "Create a user" }
```

---

#### `PUT /api/v1/users/:id`
Placeholder — not yet implemented.

**Response:**
```json
{ "message": "Update user <id>" }
```

---

#### `DELETE /api/v1/users/:id`
Placeholder — not yet implemented.

**Response:**
```json
{ "message": "Delete user <id>" }
```

---

### 6.3 Subscription Routes — `/api/v1/subscriptions`

---

#### `GET /api/v1/subscriptions`
Get **all** subscriptions in the system (global list).

**Auth required:** ❌ No

**Request Body:** None

**Success Response — `200 OK`:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid-string",
      "name": "Netflix",
      "price": 15.99,
      "currency": "USD",
      "frequency": "monthly",
      "category": "entertainment",
      "paymentMethod": "Visa **** 4242",
      "status": "active",
      "startDate": "2026-01-01T00:00:00.000Z",
      "renewalDate": "2026-05-01T00:00:00.000Z",
      "userId": "user-uuid",
      "organisationId": null,
      "createdAt": "2026-04-18T10:00:00.000Z",
      "updatedAt": "2026-04-18T10:00:00.000Z"
    }
  ]
}
```

---

#### `GET /api/v1/subscriptions/:id`
Get a single subscription by ID.

**Auth required:** ✅ Yes (`Authorization: Bearer <token>`)

**URL Parameter:** `id` — UUID of the subscription

**Authorization Logic:**
- User must be either:
  - The **owner** of the subscription (`subscription.userId === req.user.id`)
  - OR a **member of the organisation** that owns it (`subscription.organisationId === req.user.organisationId`)

**Success Response — `200 OK`:**
```json
{
  "success": true,
  "data": {
    "id": "uuid-string",
    "name": "Netflix",
    "price": 15.99,
    "currency": "USD",
    "frequency": "monthly",
    "category": "entertainment",
    "paymentMethod": "Visa **** 4242",
    "status": "active",
    "startDate": "2026-01-01T00:00:00.000Z",
    "renewalDate": "2026-05-01T00:00:00.000Z",
    "userId": "user-uuid",
    "organisationId": null,
    "createdAt": "2026-04-18T10:00:00.000Z",
    "updatedAt": "2026-04-18T10:00:00.000Z"
  }
}
```

**Error Responses:**
| Status | Trigger | Response |
|---|---|---|
| `401 Unauthorized` | Missing/invalid token | `{ "message": "Unauthorized" }` |
| `403 Forbidden` | Not the owner or org member | `{ "success": false, "message": "You are not authorized to view this subscription" }` |
| `404 Not Found` | Subscription doesn't exist | `{ "success": false, "message": "Subscription not found" }` |

---

#### `POST /api/v1/subscriptions`
Create a new subscription for the logged-in user.

**Auth required:** ✅ Yes (`Authorization: Bearer <token>`)

**Request Body:**
```json
{
  "name": "Netflix",
  "price": 15.99,
  "currency": "USD",
  "frequency": "monthly",
  "category": "entertainment",
  "paymentMethod": "Visa **** 4242",
  "startDate": "2026-04-18",
  "organisationId": "org-uuid-or-omit-if-personal"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | String | ✅ | Subscription service name |
| `price` | Number | ✅ | Decimal number |
| `currency` | String (enum) | Optional | Default: `USD` |
| `frequency` | String (enum) | ✅ | `daily`, `weekly`, `monthly`, `yearly` |
| `category` | String (enum) | ✅ | See enum list below |
| `paymentMethod` | String | ✅ | Free text |
| `startDate` | ISO Date String | ✅ | e.g. `"2026-04-18"` |
| `renewalDate` | ISO Date String | Optional | **Auto-calculated** if not provided |
| `status` | String (enum) | Optional | Default: `active`. Auto-set to `inactive` if `renewalDate` is in the past |
| `organisationId` | String (UUID) | Optional | Only if this is an org-level subscription |

**Auto-computed fields (handled by `computeRenewalDate`):**
- `renewalDate` is calculated as: `startDate + frequency period`
  - `daily` = +1 day
  - `weekly` = +7 days
  - `monthly` = +30 days
  - `yearly` = +365 days
- `status` is auto-set to `inactive` if the computed `renewalDate` is in the past

**Authorization Logic:**
- If `organisationId` is in the body, the calling user's `organisationId` **must match** it — otherwise `403 Forbidden`
- The subscription's `userId` is **always set to the logged-in user's ID** (not from the body)

**Success Response — `201 Created`:**
```json
{
  "success": true,
  "data": {
    "id": "new-sub-uuid",
    "name": "Netflix",
    "price": 15.99,
    "currency": "USD",
    "frequency": "monthly",
    "category": "entertainment",
    "paymentMethod": "Visa **** 4242",
    "status": "active",
    "startDate": "2026-04-18T00:00:00.000Z",
    "renewalDate": "2026-05-18T00:00:00.000Z",
    "userId": "user-uuid",
    "organisationId": null,
    "createdAt": "2026-04-18T10:00:00.000Z",
    "updatedAt": "2026-04-18T10:00:00.000Z"
  },
  "workflowRunId": "wfr_abc123"
}
```

> **`workflowRunId`** — This is the Upstash QStash workflow run ID. A background job has been triggered to send renewal reminder emails for this subscription. You can display this as a confirmation to the user.

**Error Responses:**
| Status | Trigger | Response |
|---|---|---|
| `401 Unauthorized` | Not logged in | `{ "message": "Unauthorized" }` |
| `403 Forbidden` | `organisationId` in body doesn't match user's org | `{ "success": false, "message": "Unauthorized to create subscription for this organisation" }` |

---

#### `PUT /api/v1/subscriptions/:id`
Update a subscription — **Placeholder, not implemented yet.**

**Response:**
```json
{ "message": "Update subscription <id>" }
```

---

#### `DELETE /api/v1/subscriptions/:id`
Delete a subscription — **Placeholder, not implemented yet.**

**Response:**
```json
{ "message": "Delete subscription <id>" }
```

---

#### `PUT /api/v1/subscriptions/:id/cancel`
Cancel a subscription — **Placeholder, not implemented yet.**

**Response:**
```json
{ "message": "Cancel subscription <id>" }
```

---

#### `GET /api/v1/subscriptions/upcoming-renewals`
Get upcoming renewals — **Placeholder, not implemented yet.**

**Response:**
```json
{ "message": "Get upcoming renewals" }
```

---

#### `GET /api/v1/subscriptions/users/:id`
Get all subscriptions that belong to a specific user (personal + their org's subscriptions).

**Auth required:** ✅ Yes (`Authorization: Bearer <token>`)

**URL Parameter:** `id` — The UUID of the user whose subscriptions to fetch

**Authorization Logic:**
- The authenticated user **can only fetch their OWN subscriptions** — `req.user.id` must equal `:id`

**What it returns:**
- All subscriptions where `userId === id`
- PLUS all subscriptions where `organisationId === req.user.organisationId` (if the user is in an org)

**Success Response — `200 OK`:**
```json
{
  "success": true,
  "data": [
    {
      "id": "sub-uuid",
      "name": "Spotify",
      "price": 9.99,
      "currency": "USD",
      "frequency": "monthly",
      "category": "entertainment",
      "paymentMethod": "PayPal",
      "status": "active",
      "startDate": "2026-04-01T00:00:00.000Z",
      "renewalDate": "2026-05-01T00:00:00.000Z",
      "userId": "user-uuid",
      "organisationId": null,
      "createdAt": "2026-04-18T10:00:00.000Z",
      "updatedAt": "2026-04-18T10:00:00.000Z"
    }
  ]
}
```

**Error Responses:**
| Status | Trigger | Response |
|---|---|---|
| `401 Unauthorized` | No token or token mismatch (user retrieving another user's subs) | `{ "success": false, "message": "You are not authorized to view these subscriptions" }` |

---

### 6.4 Organisation Routes — `/api/v1/organisations`

---

#### `POST /api/v1/organisations`
Create a new organisation. The calling user becomes its **admin**.

**Auth required:** ✅ Yes (`Authorization: Bearer <token>`)

**Request Body:**
```json
{
  "name": "Acme Corp",
  "billingEmail": "billing@acmecorp.com"
}
```

| Field | Type | Required |
|---|---|---|
| `name` | String | ✅ |
| `billingEmail` | String | ✅ |

**What happens internally:**
1. A new `Organisation` record is created
2. The calling user's `organisationId` is set to the new org's ID
3. The calling user's `role` is updated to `"admin"`

**Success Response — `201 Created`:**
```json
{
  "success": true,
  "data": {
    "id": "org-uuid",
    "name": "Acme Corp",
    "billingEmail": "billing@acmecorp.com",
    "createdAt": "2026-04-18T10:00:00.000Z",
    "updatedAt": "2026-04-18T10:00:00.000Z"
  }
}
```

**Error Responses:**
| Status | Trigger | Response |
|---|---|---|
| `401 Unauthorized` | Missing/invalid token | `{ "message": "Unauthorized" }` |

---

#### `POST /api/v1/organisations/:id/invite`
Invite an existing user to join an organisation.

**Auth required:** ✅ Yes + **must be `admin` role**

**URL Parameter:** `id` — UUID of the organisation

**Request Body:**
```json
{
  "email": "newmember@example.com",
  "role": "viewer"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `email` | String | ✅ | Must be an existing user's email |
| `role` | String (enum) | Optional | `admin`, `viewer`, or `finance`. Defaults to `viewer` |

**Authorization Logic:**
- Calling user must be authenticated AND have `role: "admin"`
- Calling user's `organisationId` must match the `:id` in the URL (cannot invite to a different org)

**What happens internally:**
- The invited user's `organisationId` is updated to this org's ID
- Their `role` is updated to the given role

**Success Response — `200 OK`:**
```json
{
  "success": true,
  "message": "User invited successfully",
  "data": {
    "id": "user-uuid",
    "name": "New Member",
    "email": "newmember@example.com",
    "organisationId": "org-uuid",
    "role": "viewer",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

> ⚠️ Note: The `data` object returned here includes the **password hash** (Prisma returns all fields by default). You should ignore this on the frontend.

**Error Responses:**
| Status | Trigger | Response |
|---|---|---|
| `401 Unauthorized` | Missing/invalid token | `{ "message": "Unauthorized" }` |
| `403 Forbidden` | Not an admin | `{ "message": "Forbidden: insufficient permissions" }` |
| `403 Forbidden` | Trying to invite to a different org | `{ "message": "Forbidden: Cannot invite to a different organisation" }` |
| `400 Bad Request` | Invalid role value | `{ "message": "Invalid role specified" }` |
| `404 Not Found` | Email not found in system | `{ "message": "User not found" }` |

---

#### `GET /api/v1/organisations/:id/subscriptions`
Get all subscriptions belonging to an organisation, with the user who created each.

**Auth required:** ✅ Yes (`Authorization: Bearer <token>`)

**URL Parameter:** `id` — UUID of the organisation

**Authorization Logic:**
- Calling user's `organisationId` must match `:id`

**Success Response — `200 OK`:**
```json
{
  "success": true,
  "data": [
    {
      "id": "sub-uuid",
      "name": "Netflix",
      "price": 15.99,
      "currency": "USD",
      "frequency": "monthly",
      "category": "entertainment",
      "paymentMethod": "Visa **** 4242",
      "status": "active",
      "startDate": "2026-04-01T00:00:00.000Z",
      "renewalDate": "2026-05-01T00:00:00.000Z",
      "userId": "user-uuid",
      "organisationId": "org-uuid",
      "createdAt": "...",
      "updatedAt": "...",
      "user": {
        "name": "Filmon Tesfai",
        "email": "filmon@example.com"
      }
    }
  ]
}
```

> ✅ This is the **only endpoint** that includes nested `user` data inside a subscription (just `name` and `email`).

**Error Responses:**
| Status | Trigger | Response |
|---|---|---|
| `401 Unauthorized` | Missing/invalid token | `{ "message": "Unauthorized" }` |
| `403 Forbidden` | User is not in this org | `{ "message": "Forbidden: Cannot access these subscriptions" }` |

---

### 6.5 Workflow Routes — `/api/v1/workflows`

---

#### `POST /api/v1/workflows/subscription/reminder`
This endpoint is **called by Upstash QStash** (not directly by your frontend).

It runs the renewal reminder workflow for a subscription:
1. Fetches the subscription from the database
2. Checks if it's still `active` and `renewalDate` hasn't passed
3. Waits (sleeps) until 7, 5, 2, and 1 day(s) before the `renewalDate`
4. Sends a reminder email to the subscription owner at each interval

**Request Body (sent by QStash):**
```json
{
  "subscriptionId": "sub-uuid"
}
```

**Frontend Notes:**
- You **do not call this endpoint manually**
- It is triggered automatically when you call `POST /api/v1/subscriptions` (create a subscription)
- The `workflowRunId` returned in the create subscription response is the ID of this background job

---

## 7. Enum Reference (Valid Field Values)

Use these exact string values when sending data to the API.

### Role (User)
```
admin | viewer | finance
```
> Default: `viewer`

### Currency (Subscription)
```
USD | EUR | GBP | JPY | AUD | CAD
```
> Default: `USD`

### Frequency (Subscription)
```
daily | weekly | monthly | yearly
```

### Category (Subscription)
```
entertainment | education | productivity | health | other
```

### Status (Subscription)
```
active | inactive | canceled
```
> Default: `active`. Auto-set to `inactive` if `renewalDate` is in the past.

---

## 8. Business Logic Summary

### Subscription Creation Flow
```
Frontend sends POST /api/v1/subscriptions
    ↓
authorize middleware: validates JWT, attaches req.user
    ↓
Controller checks: if organisationId in body → must match req.user.organisationId
    ↓
Sets userId = req.user.id (always from token, not from body)
    ↓
computeRenewalDate() runs:
  - if renewalDate not provided → calculates from startDate + frequency
  - if renewalDate is in the past → sets status = "inactive"
    ↓
prisma.subscription.create() saves to DB
    ↓
workflowClient.trigger() schedules reminder emails via Upstash
    ↓
Returns 201 with subscription data + workflowRunId
```

### Organisation Invite Flow
```
Admin calls POST /api/v1/organisations/:id/invite
    ↓
authorize → must be logged in
requireRole("admin") → user must have role = "admin"
    ↓
Controller checks: req.user.organisationId must === :id (the org in URL)
    ↓
Finds the user by email
    ↓
Updates that user's organisationId and role
    ↓
Returns 200 with updated user data
```

### Subscription Access Control
```
GET /api/v1/subscriptions/:id
    ↓
authorize (must be logged in)
    ↓
Subscription fetched from DB
    ↓
Access check:
  isOwner = subscription.userId === req.user.id
  isOrgMember = subscription.organisationId === req.user.organisationId (and both not null)
    ↓
If neither → 403 Forbidden
```

---

## 9. Error Handling

All errors are returned in this consistent format:
```json
{
  "success": false,
  "message": "Human-readable error description"
}
```

### Common HTTP Status Codes

| Code | Meaning | Common Cause |
|---|---|---|
| `200` | OK | Successful GET/PUT/DELETE |
| `201` | Created | Successful POST (new resource) |
| `400` | Bad Request | Invalid input / validation error |
| `401` | Unauthorized | Missing or invalid JWT token |
| `403` | Forbidden | Authenticated but not allowed (wrong role / wrong org) |
| `404` | Not Found | Resource ID doesn't exist |
| `409` | Conflict | Duplicate record (e.g. email already registered) |
| `429` | Too Many Requests | Rate limit hit (Arcjet — currently disabled) |
| `500` | Server Error | Unexpected internal error |

### Auth Middleware Errors (format slightly different)
When `authorize` middleware fails it returns:
```json
{ "message": "Unauthorized" }
```
or:
```json
{ "message": "Unauthorized", "error": "jwt expired" }
```
> **Note:** This format does NOT include `success: false`. Keep this in mind when writing frontend error handling.

---

## 10. Security Layer (Arcjet)

Arcjet is configured but **currently disabled** (`app.use(arcjetMiddleware)` is commented out in `app.js`).

When enabled, it provides:
- **Shield** — OWASP attack protection (SQL injection, XSS, etc.)
- **Bot Detection** — blocks non-search-engine bots
- **Token Bucket Rate Limiting** — 10 tokens max, refill 5 tokens every 10 seconds

When a request is blocked:
```json
{ "error": "Too many requests. Please try again later." }   // 429
{ "error": "Access denied. Bot traffic is not allowed." }   // 403
{ "error": "Access denied." }                               // 403
```

---

## 11. Reminder Email Workflow

When a subscription is created, a background workflow is triggered automatically.

**Reminder schedule (days before renewal):** 7 → 5 → 2 → 1

**Email subjects:**
| Days Before | Subject Template |
|---|---|
| 7 | `📅 Reminder: Your {subscriptionName} Subscription Renews in 7 Days!` |
| 5 | `⏳ {subscriptionName} Renews in 5 Days – Stay Subscribed!` |
| 2 | `🚀 2 Days Left! {subscriptionName} Subscription Renewal` |
| 1 | `⚡ Final Reminder: {subscriptionName} Renews Tomorrow!` |

**Sent from:** `bemnetmelaku20@gmail.com` (configured in `config/nodemailer.js`)

**Email contains:** Subscription name, renewal date, plan, price, payment method, account settings link, support link.

**The workflow stops if:**
- The subscription status is not `active`
- The `renewalDate` has already passed

---

## 12. Environment Variables

These are loaded from `.env.development.local` (dev) or `.env.production.local` (prod).

| Variable | Purpose |
|---|---|
| `PORT` | Port the server listens on |
| `NODE_ENV` | `development` or `production` |
| `DATABASE_URL` | MySQL connection string for Prisma |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `JWT_EXPIRES_IN` | Token expiry duration (e.g. `"1d"`, `"7d"`) |
| `SERVER_URL` | Public URL of this server (used by Upstash to call back the workflow endpoint) |
| `QSTASH_URL` | Upstash QStash service URL |
| `QSTASH_TOKEN` | Upstash QStash authentication token |
| `EMAIL_PASSWORD` | Gmail app password for Nodemailer |
| `ARCJET_KEY` | Arcjet API key |
| `ARCJET_ENV` | Arcjet environment (`development` or `production`) |
| `ACCOUNT_SETTINGS_URL` | Link in reminder emails → account settings page |
| `SUPPORT_URL` | Link in reminder emails → support page |

---

## 13. Frontend Integration Checklist

Use this as a guide when building your frontend:

### Authentication
- [ ] Implement **Sign Up** form → `POST /auth/signup` → save token + user to state
- [ ] Implement **Sign In** form → `POST /auth/signin` → save token + user to state
- [ ] Implement **Sign Out** → `POST /auth/signout` → clear token from state
- [ ] Store token in `localStorage` (or memory) and attach it to all protected requests as `Authorization: Bearer <token>`
- [ ] Handle `401` responses globally → redirect to login page

### Users
- [ ] **Profile page** → `GET /users/:id` (requires auth, path param is the logged-in user's ID)
- [ ] Display: name, email, role, organisationId

### Subscriptions
- [ ] **Dashboard / Subscription List** → `GET /subscriptions/users/:id` (my subscriptions)
- [ ] **Subscription Detail** → `GET /subscriptions/:id`
- [ ] **Create Subscription** form with all required fields (name, price, frequency, category, paymentMethod, startDate, currency)
  - Show `workflowRunId` as confirmation that reminders are scheduled
- [ ] Handle `status` display: badge/pill showing `active` (green), `inactive` (yellow), `canceled` (red)
- [ ] Display `renewalDate` in a human-readable format (e.g. "May 18, 2026")
- [ ] **Update & Cancel** — endpoints exist as placeholders, implement UI when backend is ready

### Organisation
- [ ] **Create Org** form → `POST /organisations` → after success, user's role becomes `admin`
- [ ] **Invite User** form (admin only) → `POST /organisations/:id/invite` → needs email + role
- [ ] **Org Subscription List** → `GET /organisations/:id/subscriptions` (shows which user added each sub)
- [ ] Show/hide admin features based on `user.role === "admin"`

### General
- [ ] Show `success: false` + `message` as error toasts/alerts
- [ ] Show loading states while awaiting API calls
- [ ] Handle `403 Forbidden` with a "You don't have permission" message
- [ ] Handle `404 Not Found` with appropriate empty states
