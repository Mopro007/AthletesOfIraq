# 🏗️ AthletesOfIraq — Backend Architecture Documentation

> **Version:** 1.0.0  
> **Generated:** February 15, 2026  
> **Stack:** Node.js · Express 5 · Mongoose 9 · MongoDB Atlas

---

## Table of Contents

1. [System Architecture & Directory Map](#1-system-architecture--directory-map)
2. [Database Design (Data Layer)](#2-database-design-data-layer)
3. [Authentication & Security Strategy](#3-authentication--security-strategy)
4. [API Structure & Endpoints](#4-api-structure--endpoints)
5. [Middleware Pipeline & Error Handling](#5-middleware-pipeline--error-handling)
6. [External Services & Integrations](#6-external-services--integrations)
7. [Configuration & Environment](#7-configuration--environment)
8. [Security Audit & Recommendations](#8-security-audit--recommendations)

---

## 1. System Architecture & Directory Map

### Architectural Pattern: Dual-Service Monolith

The backend follows a **dual-service, flat-file architecture** — two independent Express servers run as separate processes from the same repository, each owning a distinct domain of the application. This is a lightweight alternative to microservices, where each service has its own entry-point file acting simultaneously as the **router, controller, and server bootstrap**.

There is **no** traditional MVC folder separation (no `controllers/`, `routes/`, `services/` directories). All route handlers, business logic, and middleware are co-located within each service file.

```
AthletesOfIraq/
│
├── Admins.js                # 🔑 Admin Service — entry point, routes, & logic (Port 3001)
├── Athletes.js              # 🏃 Athletes Service — entry point, routes, & logic (Port 3003)
│
├── models/
│   ├── admin.model.js       # 📦 Mongoose schema: Admin
│   └── athlete.model.js     # 📦 Mongoose schema: Athlete
│
├── .env                     # 🔐 Environment variables (not committed)
├── .gitignore               # Git ignore rules
├── package.json             # NPM manifest & scripts
├── package-lock.json        # Dependency lock file
└── README.md                # Project readme
```

### Service Topology Diagram

```mermaid
graph TB
    subgraph "Frontend"
        FE["React App<br/>(localhost:3000 | Render)"]
    end

    subgraph "Backend Services"
        AS["Admins Service<br/>Admins.js<br/>Port 3001"]
        ATS["Athletes Service<br/>Athletes.js<br/>Port 3003"]
    end

    subgraph "Database"
        DB[("MongoDB Atlas<br/>Cluster0")]
    end

    FE -- "/Admins/*" --> AS
    FE -- "/athletes/*" --> ATS
    AS -- "Mongoose ODM" --> DB
    ATS -- "Mongoose ODM" --> DB
```

### Key Characteristics

| Characteristic | Detail |
|---|---|
| **Runtime** | Node.js (ES Modules — `import/export`) |
| **Framework** | Express 5.2.1 |
| **ODM** | Mongoose 9.0.1 |
| **Database** | MongoDB Atlas (shared cluster) |
| **Process Model** | 2 independent `nodemon` processes |
| **Module System** | ESM (`import`/`export`) |

---

## 2. Database Design (Data Layer)

### 2.1 Model Overview

| Model | File | Collection | Primary Key Strategy |
|---|---|---|---|
| **Admin** | `models/admin.model.js` | `admins` | MongoDB `_id` (ObjectId) |
| **Athlete** | `models/athlete.model.js` | `athletes` | MongoDB `_id` + logical key `ID_number` |

---

### 2.2 Admin Schema

**File:** `models/admin.model.js`

| Field | Type | Required | Unique | Notes |
|---|---|---|---|---|
| `name` | `String` | ✅ | ❌ | Admin's full name |
| `email` | `String` | ✅ | ✅ | Used for duplicate checking on signup |
| `password` | `String` | ✅ | ❌ | ⚠️ **Stored in plaintext** (see §8) |
| `phone_number` | `String` | ❌ | ❌ | Optional contact number |
| `ID_number` | `String` | ❌ | ❌ | Government-issued ID |

**Hooks:** None.  
**Indexes:** Unique index on `email` (auto-created by Mongoose `unique: true`).

---

### 2.3 Athlete Schema

**File:** `models/athlete.model.js`

| Field | Type | Required | Constraints | Notes |
|---|---|---|---|---|
| `profile_image_url` | `String` | ❌ | `trim` | URL to the athlete's profile photo |
| `ID_number` | `String` | ✅ | — | Government-issued ID, used as logical key for lookups |
| `full_name` | `String` | ✅ | `trim`, `maxlength: 50` | Athlete's full name |
| `age` | `Number` | ❌ | `min: 0` | Age in years |
| `phone_number` | `String` | ❌ | Regex validated | Phone number with international format regex |
| `place_of_birth` | `String` | ❌ | `trim`, `maxlength: 100` | City/province of birth |
| `place_of_residence` | `String` | ❌ | `trim`, `maxlength: 100` | Current city/province |
| `chronic_diseases` | `[String]` | ❌ | `trim` | Array of chronic conditions |
| `injuries` | `[Subdocument]` | ❌ | — | Array of `{ name: String (req), description: String (max 500) }` |
| `height` | `Number` | ❌ | `min: 0` | Height in cm |
| `weight` | `Number` | ❌ | `min: 0` | Weight in kg |
| `sports_and_experience` | `Map<String, Number>` | ❌ | — | Key = sport name, Value = years of experience |
| `achievements` | `[String]` | ❌ | `trim` | List of notable achievements |
| `past_teams` | `[String]` | ❌ | `trim` | Historical team affiliations |
| `current_team` | `String` | ❌ | `trim`, `maxlength: 100` | Active team |
| `registration_date` | `Date` | ❌ | `default: Date.now` | Manual registration timestamp |
| `createdAt` | `Date` | Auto | — | Mongoose `timestamps` option |
| `updatedAt` | `Date` | Auto | — | Mongoose `timestamps` option |

**Hooks:** None.  
**Indexes:** None explicitly defined (relies on `_id` default).  
**Options:** `{ timestamps: true }` — auto-generates `createdAt` and `updatedAt`.

---

### 2.4 Data Relationships

```mermaid
erDiagram
    ADMIN {
        ObjectId _id PK
        String name
        String email UK
        String password
        String phone_number
        String ID_number
    }

    ATHLETE {
        ObjectId _id PK
        String ID_number "Logical Key"
        String full_name
        Number age
        String phone_number
        String place_of_birth
        String place_of_residence
        Array chronic_diseases
        Array injuries
        Number height
        Number weight
        Map sports_and_experience
        Array achievements
        Array past_teams
        String current_team
        Date registration_date
        Date createdAt
        Date updatedAt
    }

    ADMIN ||--o{ ATHLETE : "manages (implicit)"
```

> **Relationship Type: Implicit Admin → Athlete (Operational, No Foreign Key)**
>
> There is **no direct foreign key** linking Admins to Athletes. The relationship is enforced at the **application layer** via the `verifyAdmin` middleware: an Admin's `_id` must be present in the request body (`admin_id`) to perform any CRUD operation on Athletes. This means:
>
> - An Admin can manage **all** Athletes (no ownership scoping).
> - If an Admin is deleted, Athletes remain unaffected (no cascading).
> - There is no audit trail linking which Admin created or modified which Athlete.

---

## 3. Authentication & Security Strategy

### 3.1 Authentication Flow

The application uses a **credential-matching authentication** model — **not** token-based (no JWT, no sessions, no cookies).

```mermaid
sequenceDiagram
    participant Client as Frontend
    participant API as Admins Service
    participant DB as MongoDB

    Note over Client,DB: SIGNUP FLOW
    Client->>API: POST /Admins/signup { name, email, password, ... }
    API->>DB: Check if email already exists
    DB-->>API: Existing admin or null
    alt Email Exists
        API-->>Client: 400 — "Admin already exists"
    else New Admin
        API->>DB: Save new Admin document
        DB-->>API: Saved document
        API-->>Client: 201 — Full admin object (including password)
    end

    Note over Client,DB: SIGNIN FLOW
    Client->>API: POST /Admins/signin { name, email, password, phone_number, ID_number }
    API->>DB: findOne() with ALL fields as query criteria
    DB-->>API: Matching admin or null
    alt No Match
        API-->>Client: 401 — "No user found"
    else Match Found
        API-->>Client: 200 — Full admin object (including _id)
    end

    Note over Client,DB: The client stores admin._id locally and sends it as admin_id in future requests
```

**Key Observations:**

- **Sign-in requires ALL fields** — `name`, `email`, `password`, `phone_number`, and `ID_number` must all match exactly for authentication to succeed. This acts as a multi-factor credential check.
- **No token issuance** — The server returns the raw Admin document. The client is expected to persist the `_id` and send it in subsequent requests as `admin_id`.
- **Password returned in response** — The full Admin object (including the plaintext password) is returned on both signup and signin.

### 3.2 Authorization Middleware: `verifyAdmin`

**Location:** `Athletes.js` (lines 33–58) — inline middleware function.

```
Request → verifyAdmin → Route Handler
```

| Step | Logic | Response on Failure |
|---|---|---|
| 1 | Extract `admin_id` from `req.body` | `403 Forbidden` — "admin_id is required" |
| 2 | Query `Admin.findById(admin_id)` | `401 Unauthorized` — "Invalid Admin ID" |
| 3 | If admin exists → `next()` | `500` — on DB error |

**Scope:** Applied to **all** Athlete mutation endpoints (`create`, `all`, `update`, `delete`). Not applied to the health-check endpoint.

**The Admin update endpoint** (`PUT /Admins/update`) uses a different inline auth check — it compares `req.body.authentication_password` against the stored `password` field directly (plaintext comparison).

### 3.3 Security Libraries in Use

| Library | Version | Purpose |
|---|---|---|
| `cors` | ^2.8.5 | Cross-Origin Resource Sharing configuration |
| `dotenv` | ^17.2.3 | Environment variable loading from `.env` |

> **Notable Absences:** No `bcrypt`/`argon2` (password hashing), no `helmet` (security headers), no `express-rate-limit` (rate limiting), no `jsonwebtoken` (JWT), no `express-validator`/`joi`/`zod` (input validation).

---

## 4. API Structure & Endpoints

### 4.1 Service Grouping

| Service | Base Path | Port | Responsibility |
|---|---|---|---|
| **Admins Service** | `/Admins` | `3001` | Admin registration, authentication, and profile management |
| **Athletes Service** | `/athletes` | `3003` | CRUD operations on athlete records (admin-gated) |

> **Note:** The base paths use different casing conventions — `/Admins` (PascalCase) vs `/athletes` (lowercase). This is an inconsistency to be aware of.

---

### 4.2 Admins Service — Endpoint Summary

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/test` | 🔓 Public | Health check — returns "Admins service is running" |
| `POST` | `/Admins/signup` | 🔓 Public | Register a new admin account |
| `POST` | `/Admins/signin` | 🔓 Public | Authenticate and retrieve admin record |
| `PUT` | `/Admins/update` | 🔐 Password | Update admin details (requires `_id` and `authentication_password`) |

---

### 4.3 Athletes Service — Endpoint Summary

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/athletes/test` | 🔓 Public | Health check — returns service status |
| `POST` | `/athletes/create` | 🔐 `verifyAdmin` | Register a new athlete (unique `ID_number` enforced) |
| `POST` | `/athletes/all` | 🔐 `verifyAdmin` | Retrieve all athletes (sorted by `createdAt` descending) |
| `PUT` | `/athletes/update` | 🔐 `verifyAdmin` | Update an athlete by `ID_number` |
| `DELETE` | `/athletes/delete` | 🔐 `verifyAdmin` | Delete an athlete by `ID_number` |

> **Design Note:** The "get all" athletes endpoint uses `POST` instead of `GET` because the `admin_id` is expected in the request body (GET requests should not have bodies per HTTP semantics).

---

### 4.4 Request / Response Flow Diagram

```mermaid
flowchart LR
    A["Client Request"] --> B{"Which Service?"}
    B -- "/Admins/*" --> C["Admins.js :3001"]
    B -- "/athletes/*" --> D["Athletes.js :3003"]
    
    C --> E["Direct Handler<br/>(no middleware auth)"]
    D --> F["verifyAdmin Middleware"]
    F -- "✅ Valid Admin" --> G["Route Handler"]
    F -- "❌ Invalid" --> H["403 / 401 Response"]
    
    E --> I["Mongoose Query"]
    G --> I
    I --> J[("MongoDB Atlas")]
    J --> K["JSON Response"]
```

---

## 5. Middleware Pipeline & Error Handling

### 5.1 Global Middleware Execution Order

#### Admins Service (`Admins.js`)

```
Request
  │
  ├─ 1. cors(corsOptions)          — CORS headers
  ├─ 2. express.json()             — Parse JSON body
  │
  └─ 3. Route Handler              — Direct business logic
```

#### Athletes Service (`Athletes.js`)

```
Request
  │
  ├─ 1. cors(corsOptions)          — CORS headers
  ├─ 2. express.json()             — Parse JSON body
  ├─ 3. express.urlencoded()       — Parse URL-encoded body
  │
  ├─ 4. [Per-route] verifyAdmin    — Admin authorization check
  │
  └─ 5. Route Handler              — Business logic
```

### 5.2 CORS Configuration

Both services share an identical CORS policy:

```javascript
{
    origin: [
        'http://localhost:3000',                            // Local dev
        'https://athletesofiraq-frontend.onrender.com'      // Production
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}
```

### 5.3 Error Handling Strategy

The application uses **inline `try/catch` blocks** within each route handler. There is **no** global error-handling middleware, no custom Error classes, and no async wrapper utility.

**Pattern used across all endpoints:**

```javascript
app.post('/path', async (req, res) => {
    try {
        // Business logic + Mongoose queries
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
```

**Error response shapes by context:**

| Scenario | Status Code | Response Shape |
|---|---|---|
| Duplicate email (signup) | `400` | `{ error: "Admin with this email already exists" }` |
| Invalid credentials (signin) | `401` | `{ error: "no user found with..." }` |
| Missing required field | `400` | `{ error: "Missing Admin ID" }` or `{ error: "ID_number is required..." }` |
| Resource not found | `404` | `{ error: "Admin not found" }` or `{ error: "Athlete not found" }` |
| Duplicate athlete | `409` | `{ error: "Athlete with this ID Number already exists" }` |
| Authorization failure | `401`/`403` | `{ error: "...", message: "..." }` |
| Server/DB error | `500` | `{ error: error.message }` |

### 5.4 Input Validation Strategy

Validation is handled through a combination of:

1. **Mongoose Schema Validation** — `required`, `min`, `maxlength`, `match` (regex), `unique` constraints defined at the model level.
2. **Manual Inline Checks** — Explicit `if (!field)` checks in route handlers for critical fields like `_id`, `ID_number`.

> There is **no** dedicated validation library (`Joi`, `Zod`, `express-validator`). All validation errors surface as Mongoose `ValidationError` objects caught by the `try/catch` blocks.

---

## 6. External Services & Integrations

### 6.1 Current Integrations

| Service | Purpose | Configuration |
|---|---|---|
| **MongoDB Atlas** | Cloud-hosted database | Connection via `CONNECTION_STRING` env var |
| **Render.com** | Frontend hosting (referenced in CORS origins) | N/A (no backend deploy config in repo) |

### 6.2 Environment-Referenced Services (Not in Code)

The `.env` file contains `email` and `emailPassword` keys referencing `athletesofiraq@gmail.com`, suggesting a planned or external **email/notification service** (e.g., Nodemailer). However, **no email-sending logic exists in the current codebase**.

### 6.3 Notable Absence of Integrations

| Category | Status |
|---|---|
| File/Image Upload (S3, Cloudinary) | ❌ Not present — `profile_image_url` suggests URLs are handled externally |
| Payment Processing | ❌ Not present |
| Email Sending | ❌ Not implemented (env vars exist but no code) |
| Logging Service | ❌ Console only (`console.log`, `console.error`) |
| API Documentation (Swagger) | ❌ Not present |

---

## 7. Configuration & Environment

### 7.1 Required Environment Variables

| Key | Purpose | Example Value | Used In |
|---|---|---|---|
| `CONNECTION_STRING` | MongoDB Atlas connection URI | `mongodb+srv://user:pass@cluster.mongodb.net/...` | `Admins.js`, `Athletes.js` |
| `ATHLETES_PORT` | Port for the Athletes service (optional, defaults to `3003`) | `3003` | `Athletes.js` |
| `USERNAME` | Database user (informational, not used in code) | `moeforearn_db_user` | — |
| `PASSWORD` | Database password (informational, not used in code) | `*****` | — |
| `email` | Gmail address (reserved for future use) | `athletesofiraq@gmail.com` | — |
| `emailPassword` | Gmail password (reserved for future use) | `*****` | — |

> [!CAUTION]
> The Admins Service port (`3001`) is **hardcoded** in `Admins.js` and not configurable via `.env`. The Athletes Service port defaults to `3003` but can be overridden via `ATHLETES_PORT`.

### 7.2 Startup Scripts

| Script | Command | Description |
|---|---|---|
| `start-admins` | `nodemon Admins.js` | Starts the Admin service with hot-reload |
| `start-athletes` | `nodemon Athletes.js` | Starts the Athletes service with hot-reload |

**To run both services simultaneously:**

```bash
# Terminal 1
npm run start-admins

# Terminal 2
npm run start-athletes
```

> There is no `concurrently` or `pm2` configuration for running both services in a single command.

### 7.3 Dependencies

| Package | Version | Purpose |
|---|---|---|
| `express` | ^5.2.1 | HTTP server framework |
| `mongoose` | ^9.0.1 | MongoDB ODM |
| `mongodb` | ^7.0.0 | MongoDB native driver (Mongoose dependency) |
| `cors` | ^2.8.5 | Cross-Origin Resource Sharing |
| `dotenv` | ^17.2.3 | Environment variable loader |
| `nodemon` | ^3.1.11 | Dev server with hot-reload |

> **Note:** `nodemon` is listed under `dependencies` instead of `devDependencies`. This is functional but unconventional — it should ideally be a dev dependency.

---

## 8. Security Audit & Recommendations

> [!WARNING]
> The following are critical security findings that should be addressed before any production deployment.

### 🔴 Critical Issues

| # | Issue | Current State | Recommendation |
|---|---|---|---|
| 1 | **Plaintext Passwords** | Passwords stored and compared as raw strings | Implement `bcrypt` or `argon2` for hashing with salt |
| 2 | **No JWT/Session Tokens** | Authentication relies on sending admin `_id` in request body | Implement JWT-based authentication with `httpOnly` cookies |
| 3 | **Password in API Response** | Full admin object (including password) returned on signup/signin | Exclude `password` field from all responses using `select('-password')` or schema `toJSON` transform |
| 4 | **No Rate Limiting** | All endpoints can be called unlimited times | Add `express-rate-limit` to prevent brute-force attacks |
| 5 | **`admin_id` Spoofable** | Any valid admin ObjectId allows full access | Replace with JWT tokens that are cryptographically signed |

### 🟡 Moderate Issues

| # | Issue | Recommendation |
|---|---|---|
| 6 | No security headers | Add `helmet` middleware |
| 7 | No input sanitization | Add `express-mongo-sanitize` to prevent NoSQL injection |
| 8 | `console.log` in production | Use a structured logger like `winston` or `pino` |
| 9 | No request body size limit | Configure `express.json({ limit: '10kb' })` |
| 10 | Inconsistent URL casing (`/Admins` vs `/athletes`) | Standardize to lowercase |

### 🟢 Positive Practices

| Practice | Detail |
|---|---|
| ✅ CORS whitelisting | Specific origins, not wildcard `*` |
| ✅ Duplicate checking | Email checked on admin signup, `ID_number` on athlete creation |
| ✅ Mongoose validation | Schema-level constraints (`required`, `maxlength`, `min`, `match`) |
| ✅ Proper HTTP status codes | Correct use of `201`, `400`, `401`, `403`, `404`, `409`, `500` |
| ✅ Graceful DB error handling | `process.exit(1)` on connection failure in Athletes service |
| ✅ `.gitignore` for `.env` | Prevents credential leaks to version control |

---

> **Document End** — For the companion frontend documentation, see `FRONTEND_ARCHITECTURE.md`.
