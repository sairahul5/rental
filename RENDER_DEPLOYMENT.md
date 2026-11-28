# 🚀 Deploying OmniStock / OmniRental to Render

This guide outlines how to deploy the entire OmniStock microservices platform (PostgreSQL, Eureka Server, API Gateway, 4 Spring Boot Microservices, and the React Frontend) to **Render** ([render.com](https://render.com)).

---

## 🏗️ Architecture on Render

```
                               ┌────────────────────────────────┐
                               │       Users / Browsers         │
                               └────────────────┬───────────────┘
                                                │
                 ┌──────────────────────────────┴──────────────────────────────┐
                 │                                                             │
                 ▼                                                             ▼
┌─────────────────────────────────┐                       ┌─────────────────────────────────┐
│       Frontend (Static Site)    │                       │   API Gateway (Web Service)     │
│   Fast CDN (React + Vite)       │──(REST API Calls)────▶│   Port 8085 (Spring Cloud)      │
│   https://<frontend>.onrender.com                       │   https://<gateway>.onrender.com│
└─────────────────────────────────┘                       └────────────────┬────────────────┘
                                                                           │
               ┌───────────────────────┬───────────────────────┬───────────┴───────────┐
               ▼                       ▼                       ▼                       ▼
    ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐
    │    Auth Service    │  │  Product Service   │  │ Inventory Service  │  │   Order Service    │
    │     Port 8080      │  │     Port 8082      │  │     Port 8083      │  │     Port 8084      │
    └──────────┬─────────┘  └──────────┬─────────┘  └──────────┬─────────┘  └──────────┬─────────┘
               │                       │                       │                       │
               └───────────────────────┴───────────┬───────────┴───────────────────────┘
                                                   │
                       ┌───────────────────────────┴───────────────────────────┐
                       │                                                       │
                       ▼                                                       ▼
            ┌──────────────────────┐                                ┌──────────────────────┐
            │    Eureka Server     │                                │  PostgreSQL Database │
            │      Port 8761       │                                │      Port 5432       │
            └──────────────────────┘                                └──────────────────────┘
```

---

## ⚡ Option 1: One-Click Blueprint Deployment (Recommended)

A `render.yaml` Blueprint file has been pre-configured in this repository. Render uses this file to automatically provision all services, databases, and network connections in one step.

### Step 1: Push your code to GitHub or GitLab
Make sure your latest code is pushed to your Git repository:
```bash
git add .
git commit -m "Prepare services and config for Render deployment"
git push origin main
```

### Step 2: Open Render and Create a Blueprint
1. Log in to [dashboard.render.com](https://dashboard.render.com/).
2. In the top navigation bar, click **New +** and select **Blueprint**.
3. Connect your GitHub/GitLab repository (`OmniRental`).
4. Select the branch (e.g. `main`).
5. Render will detect `render.yaml` and list all 8 resources to be created:
   - `omnistock-postgres` (Database)
   - `omnistock-eureka-server` (Service discovery)
   - `omnistock-auth-service` (Auth / Backend)
   - `omnistock-product-service` (Catalog)
   - `omnistock-inventory-service` (Warehouse inventory)
   - `omnistock-order-service` (Order fulfillment)
   - `omnistock-api-gateway` (Gateway)
   - `omnistock-frontend` (Static Site)
6. Click **Apply**. Render will automatically build the Docker images and deploy each service!

### Step 3: Link the Frontend to the Gateway URL
1. Once `omnistock-api-gateway` finishes deploying, copy its public URL from Render (e.g. `https://omnistock-api-gateway.onrender.com`).
2. Go to the **omnistock-frontend** service in your Render dashboard.
3. Under **Environment**, verify or set:
   ```
   VITE_API_URL = https://omnistock-api-gateway.onrender.com
   ```
4. Click **Save Changes** and trigger a re-deploy for the frontend.

---

## 🛠️ Option 2: Manual Service-by-Service Deployment

If you prefer to configure services individually in the Render UI:

### 1. Database (PostgreSQL)
- Click **New +** > **PostgreSQL**.
- **Name**: `omnistock-postgres`
- **Database**: `omnistock_db`
- **User**: `omnistock`
- After creation, copy the **Internal Database URL** or connection credentials.

### 2. Eureka Server
- Click **New +** > **Web Service**.
- Connect repository.
- **Runtime**: `Docker`.
- **Dockerfile Path**: `./eureka-server/Dockerfile`
- **Docker Context**: `./eureka-server`
- **Environment Variables**:
  - `PORT`: `8761`
  - `JAVA_TOOL_OPTIONS`: `-Xmx256m -Xms128m`

### 3. Backend / Auth Service
- Click **New +** > **Web Service**.
- **Dockerfile Path**: `./backend/Dockerfile`
- **Docker Context**: `./backend`
- **Environment Variables**:
  - `PORT`: `8080`
  - `DB_URL`: `jdbc:postgresql://<DB_HOST>:5432/omnistock_db`
  - `DB_USERNAME`: `<DB_USER>`
  - `DB_PASSWORD`: `<DB_PASSWORD>`
  - `EUREKA_CLIENT_SERVICEURL_DEFAULTZONE`: `http://omnistock-eureka-server:8761/eureka/`
  - `JWT_SECRET`: `<your-random-32-char-jwt-secret>`
  - `JAVA_TOOL_OPTIONS`: `-Xmx256m -Xms128m`

### 4. Product, Inventory, and Order Services
Repeat the same setup as above for each service:
- **Product Service**: `./product-service/Dockerfile`, Port `8082`
- **Inventory Service**: `./inventory-service/Dockerfile`, Port `8083`
- **Order Service**: `./order-service/Dockerfile`, Port `8084`
- Make sure each has:
  - `EUREKA_CLIENT_SERVICEURL_DEFAULTZONE = http://omnistock-eureka-server:8761/eureka/`
  - `DB_URL = jdbc:postgresql://<DB_HOST>:5432/omnistock_db`
  - `JAVA_TOOL_OPTIONS = -Xmx256m -Xms128m`

### 5. API Gateway
- Click **New +** > **Web Service**.
- **Dockerfile Path**: `./api-gateway/Dockerfile`
- **Docker Context**: `./api-gateway`
- **Environment Variables**:
  - `PORT`: `8085`
  - `EUREKA_CLIENT_SERVICEURL_DEFAULTZONE`: `http://omnistock-eureka-server:8761/eureka/`
  - `JWT_SECRET`: `<same-jwt-secret-as-auth-service>`
  - `JAVA_TOOL_OPTIONS`: `-Xmx256m -Xms128m`

### 6. Frontend
- Click **New +** > **Static Site**.
- **Root Directory**: `frontend`
- **Build Command**: `npm install && npm run build`
- **Publish Directory**: `dist`
- **Environment Variables**:
  - `VITE_API_URL`: `https://omnistock-api-gateway.onrender.com`
- **Redirects/Rewrites**:
  - Source: `/*`
  - Destination: `/index.html`
  - Action: `Rewrite`

---

## 💡 Important Optimizations Applied

1. **Multi-Stage Docker Builds**:
   - Every Spring Boot service's `Dockerfile` has been converted to a two-stage build (`maven:3.9.6-eclipse-temurin-21-alpine` build stage + lightweight Alpine JRE runtime).
   - This builds `.jar` packages cleanly in the cloud without needing pre-existing `target/*.jar` files in Git.

2. **JVM Memory Optimization (`-Xmx256m -Xms128m`)**:
   - Render's free tier gives 512 MB RAM per service. Default JVM heap allocation will easily exceed 512 MB and cause Out Of Memory (OOM) crashes.
   - Setting `-Xmx256m -Xms128m` guarantees the JVM processes stay well below 400 MB RSS.

3. **Dynamic CORS Support in Gateway**:
   - `spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedOriginPatterns=*` allows the Render frontend (`https://*.onrender.com`) and local development URLs to communicate seamlessly with credentials enabled.

4. **Configurable Eureka & Database URLs**:
   - All services dynamically accept `EUREKA_CLIENT_SERVICEURL_DEFAULTZONE`, `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` via environment variables.

---

## ⏱️ Render Free Tier Notes
- **Cold Starts**: Services on Render's Free tier spin down after 15 minutes of inactivity. When accessed again, a Spring Boot service takes ~30–45 seconds to boot.
- **Uptime Monitoring**: You can keep the services warm during demos using a free uptime pinger like [UptimeRobot](https://uptimerobot.com) targeting `https://<gateway-host>/actuator/health`.
