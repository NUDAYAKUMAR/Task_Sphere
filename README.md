# TaskSphere: Full-Stack Task Management & Authentication System

TaskSphere is a production-ready, full-stack application designed for secure, role-based user authentication and task management. Built with modern, scalable, and premium architecture practices.

---

## 🏗️ Architecture Explanation

TaskSphere utilizes a **decoupled Client-Server architecture** pattern:

```
+------------------------+      HTTP / JWT Bearer       +----------------------------+
|                        | <--------------------------> |                            |
|  React/Vite Frontend   |                              |  Node.js Express Backend   |
|                        |                              |                            |
+------------------------+                              +----------------------------+
                                                                      ^
                                                                      | Mongoose ODM
                                                                      v
                                                        +----------------------------+
                                                        |                            |
                                                        |      MongoDB Database      |
                                                        |                            |
                                                        +----------------------------+
```

- **Backend Architecture**: Follows the separation of concerns principles using **Controller-Service-Model** layers:
  - **Models**: Defines schemas (User, Task) and handles direct database operations, validations, and hooks (e.g., password hashing with `bcryptjs`).
  - **Services**: Contains core business logic, query operations, filters, and transaction limits.
  - **Controllers**: Orchestrates HTTP request mapping, input validation execution, and standardized JSON outputs.
  - **Middlewares**: Handles cross-cutting concerns (authentication validation, CORS, rate-limiting, security headers, and centralized exception catching).
- **Frontend Architecture**: Built using a component-driven structure with stateful hooks:
  - **Services**: Core API interaction configuration using Axios request interceptors to automatically inject JWT authentication headers.
  - **Hooks & Contexts**: Context providers handling global authentication state management.
  - **Pages**: Top-level page templates (Dashboard, Login, Register) with input sanitization and responsive responsive glassmorphism styles.

---

## 🛠️ Installation & Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB (running locally or a cloud database instance)
- Docker & Docker Compose (optional, for containerized execution)

### Option A: Local Manual Startup

#### 1. Clone & Setup Backend
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
4. Update `.env` variables with your local configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/taskmanager
   JWT_SECRET=your_jwt_secret_key_here
   ```
5. Launch the backend server (runs on port 5000):
   ```bash
   npm run dev
   ```

#### 2. Setup Frontend
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
4. Launch the frontend development server:
   ```bash
   npm run dev
   ```
5. Access the app in your browser at `http://localhost:5173`.

---

### Option B: Docker Containerized Startup (Recommended)

To stand up the entire application stack including MongoDB without installing local runtime packages:
1. Navigate to the root directory containing `docker-compose.yml`.
2. Run the Docker compose build command:
   ```bash
   docker-compose up --build
   ```
3. Once running, access:
   - **Frontend UI**: `http://localhost` (mapped to port 80)
   - **Backend API**: `http://localhost:5000`
   - **Swagger Docs**: `http://localhost:5000/api-docs`

---

## 🔒 Environment Variables Reference

### Backend (`/backend/.env`)
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Listening port for Express web server | `5000` |
| `MONGODB_URI` | Connection URI for the MongoDB database | `mongodb://localhost:27017/taskmanager` |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens | `supersecretjwtkey_1234567890` |
| `JWT_EXPIRE` | Expiry duration for authentication session | `30d` |
| `CLIENT_URL` | Trusted origin address allowed by CORS policy | `http://localhost:5173` |
| `NODE_ENV` | Running node environment state | `development` |

### Frontend (`/frontend/.env`)
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base endpoint URL for Axios connection | `http://localhost:5000/api/v1` |

---

## 📡 API Endpoints Summary

### Authentication Module (`/api/v1/auth`)
- **POST `/register`** - Registers a new user account.
  - Body: `{ "name": "John", "email": "john@email.com", "password": "password123", "role": "user" }`
- **POST `/login`** - Authenticates credentials and returns a JWT token.
  - Body: `{ "email": "john@email.com", "password": "password123" }`
- **GET `/me`** - Retrieves currently logged-in user profile details (Requires Bearer Token).

### Tasks Module (`/api/v1/tasks`) (All require Bearer Token)
- **POST `/`** - Creates a new task.
  - Body: `{ "title": "Finish code", "description": "Write units", "status": "pending" }`
- **GET `/`** - Retrieves tasks list. Supports optional filters:
  - Query parameters: `status=pending`, `page=1`, `limit=10`
  - *Note: Admins retrieve all system tasks; standard users retrieve only their own.*
- **GET `/:id`** - Retrieves details of a specific task.
- **PUT `/:id`** - Modifies title, description, or status of an existing task.
- **DELETE `/:id`** - Removes a task.
  - *Note: Standard users can only delete their own tasks. Admins are permitted to delete any task.*

📖 **Swagger API Docs URL**: `http://localhost:5000/api-docs`

---

## 📈 Scalability & Architecture Notes

### 🚀 1. Microservices Migration Strategy
If TaskSphere expands in features, we recommend splitting the monolith into separate microservices:
- **Auth Service**: Manages users database, authorization tokens, password resets, and session storage.
- **Task Service**: Dedicated service managing task CRUD, status updates, and logging.
- **API Gateway**: Orchestrates traffic, routes requests to appropriate services, handles CORS, rate limiting, and validates JWT headers centrally.
- **Communication Broker**: Employs RabbitMQ or Apache Kafka for asynchronous communication between services (e.g., Auth service publishing user delete events to delete tasks asynchronously).

### ⚡ 2. Redis Caching Integration
- **Session Cache**: Cache user profile responses (`GET /auth/me`) using the user's ID as the key to reduce database read load.
- **Task Page Caching**: Cache task lists (`GET /api/v1/tasks`) under cache keys formatted as `tasks:userId:status:page:limit` with an expiration TTL of 5–10 minutes.
- **Invalidation**: Automatically invalidate matching cache keys on task mutation operations (PUT/DELETE/POST).

### ⚖️ 3. Load Balancing Approach
- **Nginx or HAProxy**: Configured as a reverse proxy load balancer distributing requests across multiple backend server instances using a Round Robin or Least Connections algorithm.
- **Sticky Sessions**: If stateless JWT is fully utilized, no sticky sessions are required, enabling high scale horizontal load distribution.

### 🗄️ 4. Database Indexing Strategy
To optimize database performance under large-scale operations:
- **Composite Indexes**: The application queries often check a combination of user and status. A composite index on `{ userId: 1, status: 1 }` is defined in our Task schema to resolve pagination filters without performing collection scans.
- **Single Field Indexes**: Email field `{ email: 1 }` is configured as a unique index to optimize login search times.
- **Sorting Indexes**: Index on `{ createdAt: -1 }` matches sorting options.

### 📝 5. Logging and Monitoring
- **Structured Logging**: Replace console logs with structured logs (e.g., using `Winston` or `Pino`) outputting JSON format for ingestion.
- **APM Integration**: Integrate Prometheus and Grafana or Datadog to capture real-time system metrics (CPU utilization, heap memory usage, DB connection pool health).
- **Centralized Log Aggregation**: Ship server logs to ELK (Elasticsearch, Logstash, Kibana) or AWS CloudWatch.

### 🌐 6. Horizontal Scaling
- **Stateless Servers**: Ensure backend server processes maintain zero local state (sessions, variables), relying on MongoDB and Redis.
- **Auto-Scaling Groups**: Deploy backend containers on AWS ECS, Kubernetes (EKS), or VM scale groups configured to automatically scale up or down depending on average CPU usage or request volume metrics.
