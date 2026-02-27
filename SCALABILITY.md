# 📈 Scalability & Deployment Notes

## Current Architecture

```
┌──────────┐      ┌──────────┐      ┌──────────┐
│  React   │ ───▶ │ Express  │ ───▶ │ MongoDB  │
│ Frontend │      │   API    │      │ Database │
└──────────┘      └──────────┘      └──────────┘
```

The application follows a **clean separation of concerns** with a modular folder structure designed to scale from monolith to microservices.

---

## 1. Microservices Migration Path

The backend is structured for easy decomposition:

```
Current Monolith          →    Future Microservices
├── auth.controller.js    →    Auth Service (port 5001)
├── task.controller.js    →    Task Service (port 5002)
└── shared middleware     →    API Gateway (port 5000)
```

**Steps to migrate:**
1. Extract each controller into an independent service
2. Add an API Gateway (e.g., Kong, Express Gateway)
3. Use message queues (RabbitMQ/Kafka) for inter-service communication
4. Implement service discovery (Consul, Kubernetes DNS)

---

## 2. Caching Strategy (Redis)

### Recommended Cache Points

| Data | TTL | Strategy |
|------|-----|----------|
| User sessions | 7 days | Store JWT blacklist |
| Task list queries | 5 min | Cache-aside pattern |
| User profiles | 30 min | Write-through cache |
| API rate limiting | 15 min | Sliding window counter |

### Implementation Example

```javascript
const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL);

// Cache-aside pattern
const getCachedTasks = async (userId) => {
  const key = `tasks:${userId}`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);

  const tasks = await Task.find({ user: userId });
  await redis.setex(key, 300, JSON.stringify(tasks));
  return tasks;
};
```

---

## 3. Load Balancing

### Horizontal Scaling with PM2

```bash
# Run 4 instances across CPU cores
pm2 start src/server.js -i 4

# Or use max cores
pm2 start src/server.js -i max
```

### Nginx Reverse Proxy

```nginx
upstream taskflow_api {
    least_conn;
    server 127.0.0.1:5001;
    server 127.0.0.1:5002;
    server 127.0.0.1:5003;
    server 127.0.0.1:5004;
}

server {
    listen 80;
    server_name api.taskflow.com;

    location / {
        proxy_pass http://taskflow_api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 4. Docker Containerization

### Dockerfile (Backend)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 5000
CMD ["node", "src/server.js"]
```

### docker-compose.yml

```yaml
version: '3.8'
services:
  api:
    build: ./server
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/taskmanager
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - mongo
      - redis

  client:
    build: ./client
    ports:
      - "3000:80"

  mongo:
    image: mongo:7
    volumes:
      - mongo_data:/data/db
    ports:
      - "27017:27017"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  mongo_data:
```

---

## 5. Database Scaling

### MongoDB Optimizations
- **Indexes**: Already added on `user + status` and `createdAt`
- **Connection Pooling**: Mongoose handles this automatically
- **Replica Sets**: For read scaling and high availability
- **Sharding**: Shard by `user` field for horizontal scaling

### Schema Design Principles Used
- **Embedded references** (user → ObjectId in tasks)
- **Lean queries** for read-heavy endpoints
- **Pagination** built into all list endpoints

---

## 6. Monitoring & Logging

### Recommended Stack
- **Logging**: Winston/Pino (structured JSON logs)
- **Monitoring**: Prometheus + Grafana
- **Error Tracking**: Sentry
- **APM**: New Relic or Datadog

---

## 7. CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci && npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - run: docker build -t taskflow-api .
      - run: docker push registry/taskflow-api
```

---

## Summary

| Concern | Current | Scalable Solution |
|---------|---------|------------------|
| Server | Single Node.js | PM2 cluster / K8s pods |
| Database | Single MongoDB | Replica set + sharding |
| Caching | None | Redis (session + data) |
| Load Balancing | None | Nginx / AWS ALB |
| Deployment | Manual | Docker + CI/CD |
| Monitoring | Console logs | Winston + Prometheus |
