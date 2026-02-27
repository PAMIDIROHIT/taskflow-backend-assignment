# TaskFlow — Scalable REST API with Auth & RBAC

> **A production-ready full-stack task management application** built with Node.js, Express, MongoDB, and React 18. Features JWT authentication, Role-Based Access Control (RBAC), full CRUD operations, Swagger documentation, and Docker containerization.

---

## Table of Contents

- [Project Overview](#-project-overview)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Database Design (ER Diagram)](#-database-design-er-diagram)
- [Class Diagram](#-class-diagram)
- [Sequence Diagrams](#-sequence-diagrams)
  - [User Registration](#1-user-registration-flow)
  - [User Login](#2-user-login-flow)
  - [Create Task (Authorized)](#3-create-task-authorized-flow)
  - [Admin Access Control](#4-admin-role-based-access-flow)
- [Component Diagram (Frontend)](#-frontend-component-diagram)
- [Task Lifecycle (State Machine)](#-task-lifecycle-state-diagram)
- [API Flow Diagram](#-api-request-flow)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [API Reference](#-api-reference)
- [Security Features](#-security-features)
- [Docker Deployment](#-docker-deployment)
- [Scalability Notes](#-scalability-notes)

---

## 🎯 Project Overview

TaskFlow is a **Backend Developer Intern assignment** implementation that demonstrates:

| Feature | Implementation |
|---------|---------------|
| User Auth | JWT + bcrypt password hashing |
| Role-Based Access | `user` / `admin` roles via middleware |
| Task CRUD | Full Create, Read, Update, Delete with ownership |
| API Versioning | All routes under `/api/v1/` |
| Validation | `express-validator` + Mongoose schema |
| Error Handling | Centralized error handler + custom `ApiError` |
| API Docs | Interactive Swagger UI at `/api-docs` |
| Security | Helmet, CORS, rate-limiting, input sanitization |
| Frontend | React 18 + Vite with auth context & protected routes |
| Frontend | React 18 + Vite with auth context & protected routes |
| Deployment | Local Docker Compose + GitHub Actions CI Pipelines |

---

## 🛠 Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 18+ | Runtime |
| Express | 5.x | Web framework |
| MongoDB | 7.0 (Atlas) | Database |
| Mongoose | 9.x | ODM |
| jsonwebtoken | 9.x | JWT auth |
| bcryptjs | 3.x | Password hashing |
| express-validator | 7.x | Input validation |
| Helmet | 8.x | Security headers |
| Swagger UI | 5.x | API documentation |
| Morgan | 1.x | HTTP request logging |
| express-rate-limit | 8.x | Rate limiting |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18 | UI framework |
| Vite | 7.x | Build tool |
| React Router | 7.x | Client-side routing |
| Axios | 1.x | HTTP client |
| Context API | built-in | State management |

### DevOps
| Technology | Purpose |
|-----------|---------|
| Docker Compose | Local orchestration |
| GitHub Actions | CI Pipeline |

---

## 🏗 System Architecture

> High-level overview of how the frontend, backend, and database interact.

```mermaid
graph TB
    subgraph Client["🖥️ Client Browser"]
        U[User]
        RN[React App :5173]
        AX[Axios + JWT Interceptor]
    end

    subgraph Backend["⚙️ Express API Server :5001"]
        direction TB
        SEC[Security Layer\nHelmet + CORS + Rate Limit]
        RTE[Router v1\n/api/v1/auth\n/api/v1/tasks]
        MW[Middleware Chain\nauth.js → role.js → validate.js]
        CTRL[Controllers\nauth.controller\ntask.controller]
        ERR[Error Handler\nerrorHandler.js]
    end

    subgraph Database["🗄️ MongoDB Atlas"]
        UM[(Users Collection)]
        TM[(Tasks Collection)]
    end

    subgraph Docs["📄 API Docs"]
        SW[Swagger UI\n/api-docs]
    end

    U -->|Interacts with| RN
    RN -->|HTTP + Bearer Token| AX
    AX -->|HTTPS requests| SEC
    SEC --> RTE
    RTE --> MW
    MW --> CTRL
    CTRL -->|CRUD| UM
    CTRL -->|CRUD| TM
    CTRL -->|Response| ERR
    ERR -->|JSON Response| RN
    SW -.->|Documents| RTE
```

---

## 🗄 Database Design (ER Diagram)

> Entity-Relationship diagram showing the database schema and relationships.

```mermaid
erDiagram
    USER {
        ObjectId  _id          PK
        String    name         "2-50 chars, required"
        String    email        "unique, lowercase, required"
        String    password     "bcrypt hashed, select false"
        String    role         "enum: user|admin, default: user"
        DateTime  createdAt    "auto"
        DateTime  updatedAt    "auto"
    }

    TASK {
        ObjectId  _id          PK
        String    title        "3-100 chars, required"
        String    description  "max 500 chars, optional"
        String    status       "enum: pending|in-progress|completed"
        String    priority     "enum: low|medium|high"
        ObjectId  user         FK
        DateTime  createdAt    "auto"
        DateTime  updatedAt    "auto"
    }

    USER ||--o{ TASK : "owns"
```

---

## 🧩 Class Diagram

> Class diagram showing models, controllers, and middleware relationships.

```mermaid
classDiagram
    class UserModel {
        +ObjectId _id
        +String name
        +String email
        +String password
        +String role
        +DateTime createdAt
        +DateTime updatedAt
        +pre_save_hook() void
        +comparePassword(candidate) Boolean
    }

    class TaskModel {
        +ObjectId _id
        +String title
        +String description
        +String status
        +String priority
        +ObjectId user
        +DateTime createdAt
        +DateTime updatedAt
        +index_user_status() void
    }

    class AuthController {
        +register(req, res, next) void
        +login(req, res, next) void
        +getMe(req, res, next) void
        +getAllUsers(req, res, next) void
        +registerValidation[] Array
        +loginValidation[] Array
        -generateToken(user) String
    }

    class TaskController {
        +getTasks(req, res, next) void
        +getTask(req, res, next) void
        +createTask(req, res, next) void
        +updateTask(req, res, next) void
        +deleteTask(req, res, next) void
        +createTaskValidation[] Array
        +updateTaskValidation[] Array
    }

    class AuthMiddleware {
        +protect(req, res, next) void
        -extractToken(headers) String
        -verifyToken(token) Decoded
        -attachUser(decoded) User
    }

    class RoleMiddleware {
        +authorize(roles) Function
        -checkRole(user, roles) Boolean
    }

    class ValidateMiddleware {
        +validate(req, res, next) void
        -collectErrors(req) Array
    }

    class ErrorHandler {
        +handleError(err, req, res, next) void
        -handleCastError(err) ApiError
        -handleDuplicateKey(err) ApiError
        -handleValidationError(err) ApiError
        -handleJWTError(err) ApiError
    }

    class ApiError {
        +Number statusCode
        +String message
        +String status
        +constructor(statusCode, message)
    }

    AuthController --> UserModel : uses
    TaskController --> TaskModel : uses
    AuthMiddleware --> UserModel : queries
    RoleMiddleware --> AuthMiddleware : depends on
    ValidateMiddleware --> ApiError : throws
    ErrorHandler --> ApiError : handles
    AuthController --> ApiError : throws
    TaskController --> ApiError : throws
    TaskModel --> UserModel : references
```

---

## 🔄 Sequence Diagrams

### 1. User Registration Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Frontend
    participant API as Express API
    participant Val as Validation MW
    participant DB as MongoDB

    User->>React: Fills registration form\n(name, email, password)
    React->>API: POST /api/v1/auth/register\nContent-Type: application/json
    API->>Val: registerValidation rules check
    
    alt Validation fails
        Val-->>React: 400 Bad Request\n{ success: false, message: "..." }
        React-->>User: Show error message
    else Validation passes
        Val->>API: next()
        API->>DB: User.findOne({ email })
        
        alt Email already exists
            DB-->>API: User document found
            API-->>React: 400 { message: "Email already registered" }
            React-->>User: Show error
        else Email is new
            DB-->>API: null (not found)
            API->>DB: User.create({ name, email, password })
            Note over DB: bcrypt.hash(password, 10)\nautomatically via pre-save hook
            DB-->>API: New User document
            API->>API: jwt.sign({ id, role }, JWT_SECRET)
            API-->>React: 201 { success: true,\ndata: { user, token } }
            React->>React: Store token in localStorage
            React-->>User: Redirect to Dashboard
        end
    end
```

---

### 2. User Login Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Frontend
    participant API as Express API
    participant DB as MongoDB

    User->>React: Enter email + password
    React->>API: POST /api/v1/auth/login\n{ email, password }

    API->>DB: User.findOne({ email }).select('+password')

    alt User not found
        DB-->>API: null
        API-->>React: 401 { message: "Invalid email or password" }
        React-->>User: Show generic error (prevents user enumeration)
    else User found
        DB-->>API: User document (with hashed password)
        API->>API: bcrypt.compare(entered, hashed)

        alt Password mismatch
            API-->>React: 401 { message: "Invalid email or password" }
            React-->>User: Show error
        else Password matches
            API->>API: jwt.sign({ id, role }, JWT_SECRET, { expiresIn: "7d" })
            API-->>React: 200 { success: true,\ndata: { user, token } }
            React->>React: localStorage.setItem("token", token)
            React->>React: AuthContext: setUser(userData)
            React-->>User: Redirect to Dashboard ✅
        end
    end
```

---

### 3. Create Task (Authorized) Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant React as React Frontend
    participant Axios as Axios Interceptor
    participant API as Express API
    participant Auth as auth.js MW
    participant Val as validate.js MW
    participant DB as MongoDB

    User->>React: Fill task form and click "Create"
    React->>Axios: API.post('/tasks', { title, description, status, priority })
    Axios->>Axios: Inject header:\nAuthorization: Bearer <token>
    Axios->>API: POST /api/v1/tasks

    API->>Auth: protect middleware
    Auth->>Auth: Extract token from Authorization header
    Auth->>Auth: jwt.verify(token, JWT_SECRET)

    alt Token invalid / expired
        Auth-->>React: 401 { message: "Not authorized" }
        Axios->>Axios: 401 interceptor:\nlocalStorage.clear()\nredirect to /login
        React-->>User: Redirected to login page
    else Token valid
        Auth->>DB: User.findById(decoded.id)
        DB-->>Auth: User document
        Auth->>API: req.user = user, next()
        API->>Val: createTaskValidation rules
        Val->>API: next()
        API->>DB: Task.create({ ...body, user: req.user.id })
        DB-->>API: Created Task + populated user
        API-->>React: 201 { success: true, data: { task } }
        React->>React: fetchTasks() to refresh list
        React-->>User: Task appears in dashboard ✅
    end
```

---

### 4. Admin Role-Based Access Flow

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    actor RegUser as Regular User
    participant API as Express API
    participant Auth as auth.js MW
    participant Role as role.js MW
    participant DB as MongoDB

    Note over Admin, DB: Admin fetching ALL users

    Admin->>API: GET /api/v1/auth/users\nAuthorization: Bearer <admin_token>
    API->>Auth: protect() — verify JWT
    Auth->>DB: User.findById(decoded.id)
    DB-->>Auth: User { role: "admin" }
    Auth->>Role: authorize("admin")
    Role->>Role: roles.includes("admin") → true
    Role->>API: next()
    API->>DB: User.find()
    DB-->>API: All users array
    API-->>Admin: 200 { count: N, data: { users } }

    Note over RegUser, DB: Regular user attempting same route

    RegUser->>API: GET /api/v1/auth/users\nAuthorization: Bearer <user_token>
    API->>Auth: protect() — verify JWT
    Auth->>DB: User.findById(decoded.id)
    DB-->>Auth: User { role: "user" }
    Auth->>Role: authorize("admin")
    Role->>Role: roles.includes("user") → false
    Role-->>RegUser: 403 { message: "Role 'user' is not authorized\nto access this resource" }
```

---

## 🖼 Frontend Component Diagram

> How React components are composed and connected.

```mermaid
graph TB
    subgraph Entry["📁 main.jsx"]
        MAIN[ReactDOM.createRoot]
    end

    subgraph Providers["🔌 Context Providers"]
        AUTH[AuthProvider\ncontext/AuthContext.jsx\n• user state\n• token management\n• login / register / logout]
    end

    subgraph Router["🗺️ React Router"]
        APP[App.jsx\nBrowserRouter + Routes]
    end

    subgraph PublicRoutes["🌐 Public Routes"]
        LOGIN[Login.jsx\n/login\n• email + password form\n• error display\n• navigate to dashboard]
        REG[Register.jsx\n/register\n• name+email+password+confirm\n• validation\n• success redirect]
    end

    subgraph Protected["🛡️ Protected Routes"]
        PR[ProtectedRoute.jsx\n• checks isAuthenticated\n• redirects to /login\n• shows loading spinner]
        DASH[Dashboard.jsx\n/dashboard\n• fetchTasks\n• filter by status/priority\n• CRUD actions\n• success/error messages]
    end

    subgraph Components["🧱 Reusable Components"]
        NAV[Navbar.jsx\n• brand logo\n• user name + role badge\n• logout button]
        TF[TaskForm.jsx\n• title, description\n• status dropdown\n• priority dropdown\n• create / edit mode]
        TL[TaskList.jsx\n• task cards\n• status + priority badges\n• edit / delete buttons\n• admin owner display]
    end

    subgraph API["🌐 API Layer"]
        AXIOS[api/axios.js\n• baseURL: localhost:5001\n• request interceptor: inject JWT\n• response interceptor: handle 401]
    end

    MAIN --> AUTH
    AUTH --> APP
    APP --> NAV
    APP --> LOGIN
    APP --> REG
    APP --> PR
    PR --> DASH
    DASH --> TF
    DASH --> TL
    DASH --> AXIOS
    LOGIN --> AXIOS
    REG --> AXIOS
    NAV -.->|uses| AUTH
    DASH -.->|uses| AUTH
    PR -.->|uses| AUTH
```

---

## 🔄 Task Lifecycle (State Diagram)

> The possible states a task can transition through.

```mermaid
stateDiagram-v2
    [*] --> pending : Task Created\n(POST /api/v1/tasks)

    pending --> in_progress : User updates status\n(PUT /api/v1/tasks/:id)
    pending --> completed : User marks done
    pending --> [*] : Deleted\n(DELETE /api/v1/tasks/:id)

    in_progress : in-progress
    in_progress --> pending : Reverted
    in_progress --> completed : Finished
    in_progress --> [*] : Deleted

    completed --> in_progress : Re-opened
    completed --> pending : Reset
    completed --> [*] : Deleted

    note right of pending
        Default state on creation
        priority: low | medium | high
    end note

    note right of completed
        Admin can view all
        User can only see own tasks
    end note
```

---

## 🌐 API Request Flow

> How every request passes through the middleware chain.

```mermaid
flowchart LR
    REQ([HTTP Request]) --> HELMET[helmet()\nSecurity Headers]
    HELMET --> SANITIZE[sanitize()\nMongoDB Injection\nPrevention]
    SANITIZE --> CORS[cors()\nOrigin Check]
    CORS --> LIMITER[rateLimit()\n100 req/15min per IP]
    LIMITER --> BODY[express.json()\nBody Parse limit:10kb]
    BODY --> MORGAN[morgan()\nRequest Logging]
    MORGAN --> ROUTER{Router\n/api/v1/}

    ROUTER -->|Public| AUTHPUB[POST /auth/register\nPOST /auth/login]
    ROUTER -->|Protected| PROTECT[protect()\nJWT Verify]

    PROTECT -->|Invalid Token| E401[401 Unauthorized]
    PROTECT -->|Valid| ROLE{Role Check?}

    ROLE -->|Admin Only| AUTHORIZE[authorize('admin')\nRole Check]
    ROLE -->|Any Auth| VALIDATE[validate()\nInput Rules]

    AUTHORIZE -->|Forbidden| E403[403 Forbidden]
    AUTHORIZE -->|Allowed| VALIDATE

    VALIDATE -->|Invalid| E400[400 Bad Request]
    VALIDATE -->|Valid| CTRL[Controller\nBusiness Logic]

    CTRL -->|Success| RESP([JSON Response\n2xx])
    CTRL -->|Error| ERR[errorHandler()\nFormatted Error]
    ERR --> ERESP([JSON Error Response\n4xx / 5xx])
```

---

## 📁 Project Structure

```
taskflow/
├── 📄 README.md                    ← You are here
├── 📄 SCALABILITY.md               ← Architecture scaling notes
├── 📄 docker-compose.yml           ← Local Docker orchestration
├── � .github/workflows/           ← CI Pipeline
│
├── 📁 server/                      ← Backend Node.js API
│   ├── 📄 package.json
│   ├── 📄 seed.js                  ← Admin user seeder
│   ├── 📄 Dockerfile               ← Multi-stage Docker build
│   ├── 📄 .env                     ← Environment variables
│   ├── 📄 .env.example             ← Environment template
│   └── 📁 src/
│       ├── 📄 app.js               ← Express app setup + middleware
│       ├── 📄 server.js            ← Entry point
│       ├── 📁 config/
│       │   └── 📄 db.js            ← MongoDB connection
│       ├── 📁 controllers/
│       │   ├── 📄 auth.controller.js   ← Register, Login, GetMe, GetUsers
│       │   └── 📄 task.controller.js   ← CRUD operations
│       ├── 📁 middleware/
│       │   ├── 📄 auth.js          ← JWT verification
│       │   ├── 📄 role.js          ← Role authorization
│       │   ├── 📄 validate.js      ← Validation runner
│       │   └── 📄 errorHandler.js  ← Global error handler
│       ├── 📁 models/
│       │   ├── 📄 User.js          ← Mongoose user schema
│       │   └── 📄 Task.js          ← Mongoose task schema
│       ├── 📁 routes/v1/
│       │   ├── 📄 auth.routes.js   ← Auth endpoints + Swagger docs
│       │   └── 📄 task.routes.js   ← Task endpoints + Swagger docs
│       ├── 📁 docs/
│       │   └── 📄 swagger.js       ← OpenAPI 3.0 Swagger config
│       └── 📁 utils/
│           └── 📄 ApiError.js      ← Custom error class
│
└── 📁 client/                      ← Frontend React App
    ├── 📄 package.json
    ├── 📄 vite.config.js           ← Vite + proxy config
    ├── 📄 index.html
    ├── 📄 Dockerfile               ← Multi-stage Docker build
    └── 📁 src/
        ├── 📄 main.jsx             ← React entry point
        ├── 📄 App.jsx              ← Router setup + routes
        ├── 📄 index.css            ← Global styles
        ├── 📁 api/
        │   └── 📄 axios.js         ← Axios instance + interceptors
        ├── 📁 context/
        │   └── 📄 AuthContext.jsx  ← Auth state + login/logout
        ├── 📁 components/
        │   ├── 📄 Navbar.jsx       ← Navigation bar
        │   ├── 📄 ProtectedRoute.jsx ← Auth guard HOC
        │   ├── 📄 TaskForm.jsx     ← Create/Edit form
        │   └── 📄 TaskList.jsx     ← Task cards list
        └── 📁 pages/
            ├── 📄 Login.jsx        ← Login page
            ├── 📄 Register.jsx     ← Registration page
            └── 📄 Dashboard.jsx    ← Main protected page
```

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** ≥ 18
- **MongoDB** (local) or [MongoDB Atlas](https://www.mongodb.com/atlas) (cloud)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd taskflow

# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Environment

Create `server/.env`:

```env
PORT=5001
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/taskmanager
JWT_SECRET=your_super_secret_key_here_min_32_chars
JWT_EXPIRE=7d
NODE_ENV=development
```

### 3. Start Backend

```bash
cd server
npm run dev
# ✅ Server: http://localhost:5001
# 📄 API Docs: http://localhost:5001/api-docs
# ❤️  Health: http://localhost:5001/api/v1/health
```

### 4. Start Frontend

```bash
cd client
npm run dev
# ✅ Frontend: http://localhost:5173
```

### 5. Seed Admin User (Optional)

```bash
cd server
npm run seed
# Creates: admin@taskmanager.com / admin123
```

---

## 📡 API Reference

**Base URL:** `http://localhost:5001/api/v1`

> Full interactive documentation available at: **http://localhost:5001/api-docs**

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| `POST` | `/auth/register` | Register a new user | ❌ |
| `POST` | `/auth/login` | Login and get JWT | ❌ |
| `GET` | `/auth/me` | Get current user profile | ✅ |
| `GET` | `/auth/users` | List all users | ✅ Admin |

#### POST `/auth/register`
```json
// Request
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

// Response 201
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "user" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### POST `/auth/login`
```json
// Request
{ "email": "john@example.com", "password": "password123" }

// Response 200
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "John", "email": "...", "role": "user" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Task Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:---:|
| `GET` | `/tasks` | Get tasks (own for user, all for admin) | ✅ |
| `POST` | `/tasks` | Create a new task | ✅ |
| `GET` | `/tasks/:id` | Get a single task | ✅ |
| `PUT` | `/tasks/:id` | Update task (owner or admin) | ✅ |
| `DELETE` | `/tasks/:id` | Delete task (owner or admin) | ✅ |

#### Query Parameters for `GET /tasks`
| Param | Type | Values | Example |
|-------|------|--------|---------|
| `status` | string | `pending`, `in-progress`, `completed` | `?status=pending` |
| `priority` | string | `low`, `medium`, `high` | `?priority=high` |
| `page` | number | any positive int | `?page=2` |
| `limit` | number | any positive int | `?limit=20` |

#### POST `/tasks`
```json
// Request (Authorization: Bearer <token>)
{
  "title": "Implement login feature",
  "description": "Add JWT-based login with bcrypt",
  "status": "in-progress",
  "priority": "high"
}

// Response 201
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "task": {
      "_id": "...",
      "title": "Implement login feature",
      "description": "Add JWT-based login with bcrypt",
      "status": "in-progress",
      "priority": "high",
      "user": { "_id": "...", "name": "John", "email": "john@example.com" },
      "createdAt": "2026-02-27T...",
      "updatedAt": "2026-02-27T..."
    }
  }
}
```

---

### Utility Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/v1/health` | Health check — returns API status |
| `GET /api-docs` | Interactive Swagger UI |

---

### Error Response Format

All errors follow a consistent format:

```json
{
  "success": false,
  "status": "error",
  "message": "Descriptive error message here"
}
```

| Status Code | Meaning |
|-------------|---------|
| `200` | OK |
| `201` | Created |
| `400` | Bad Request (validation, duplicate) |
| `401` | Unauthorized (missing/invalid token) |
| `403` | Forbidden (wrong role, not owner) |
| `404` | Not Found |
| `429` | Too Many Requests (rate limit) |
| `500` | Internal Server Error |

---

## 🔐 Security Features

| Feature | Implementation | Details |
|---------|---------------|---------|
| **Password Hashing** | bcryptjs (salt = 10) | Pre-save Mongoose hook |
| **JWT Authentication** | jsonwebtoken | Bearer token, 7-day expiry |
| **Security Headers** | Helmet.js | XSS, HSTS, CSP, noSniff |
| **CORS** | cors() | Dev: localhost:5173, Prod: CLIENT_URL |
| **Rate Limiting** | express-rate-limit | 100 req per 15 min per IP |
| **Input Validation** | express-validator | Server-side field-level rules |
| **NoSQL Injection Prevention** | Custom middleware | Strips `$` and `.` keys from body |
| **Body Size Limit** | express.json | 10KB request body limit |
| **Token Blacklist on 401** | Axios interceptor | Auto logout on expired token |
| **Ownership Enforcement** | Controller-level | Users can only modify their own tasks |
| **Role-Based Access** | role.js middleware | Admin-only routes enforced |
| **Password Hidden** | Mongoose `select: false` | password never returned in queries |

---

## 🐳 Docker Deployment

### Local Development (Docker Compose)

```bash
# Clone and navigate to project
cd taskflow

# Start all services (MongoDB + Backend + Frontend)
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Services started:**
| Service | Port | Description |
|---------|------|-------------|
| `taskflow-frontend` | 5173 | React app |
| `taskflow-backend` | 5001 | Node.js API |
| `taskflow-mongodb` | 27017 | MongoDB |

---

## 📈 Scalability Notes

See [SCALABILITY.md](./SCALABILITY.md) for the full architecture plan. Summary:

```mermaid
graph LR
    subgraph Now["Current — Monolith"]
        A[React] --> B[Express API]
        B --> C[(MongoDB)]
    end

    subgraph Future["Future — Microservices"]
        D[React] --> E[API Gateway]
        E --> F[Auth Service]
        E --> G[Task Service]
        F --> H[(Users DB)]
        G --> I[(Tasks DB)]
        E --> J[Redis Cache]
    end

    Now -.->|Scale| Future
```

| Scale Point | Strategy |
|-------------|----------|
| **Database** | MongoDB Atlas sharding + replica sets |
| **Caching** | Redis for task lists, JWT blacklist |
| **API** | Horizontal pod autoscaling (K8s HPA) |
| **Architecture** | Decompose to Auth + Task microservices |
| **Load Balancing** | Kubernetes LoadBalancer / Nginx Ingress |
| **Logging** | Winston + ELK stack |
| **Monitoring** | Prometheus + Grafana |

---

## 👤 Default Credentials (After Seeding)

```
Admin:  admin@taskmanager.com / admin123
```
Run `cd server && npm run seed` to create the admin user.

---

## 📄 License

MIT — Free to use, modify, and distribute.

---

*Built as a Backend Developer Intern assignment — TaskFlow by Rohith*

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)

