# OmniStock Retail — Multi-Warehouse Inventory Control & Order Fulfillment Platform

A distributed, reactive, multi-warehouse inventory control and order fulfillment platform engineered with **Spring Boot**, **Spring Cloud**, **Netflix Eureka**, **Spring Cloud OpenFeign**, **Spring Security (JWT + Google OAuth 2.0)**, **PostgreSQL (Supabase)**, and **React (Vite)**.

---

## 🏛️ Architecture Overview

The platform is built as 6 independent microservices with strict domain boundaries, centralized gateway security, dynamic service discovery, and declarative OpenFeign inter-service communication:

```mermaid
graph TD
    Client["React Frontend (Port 5173)<br/>Indigo/Slate SaaS Dashboard"] --> Gateway["API Gateway (Port 8080)<br/>Spring Cloud Gateway + JWT RBAC"]
    
    Gateway -->|lb://BACKEND| Auth["Auth Service (Port 8084)<br/>JWT + Google OAuth 2.0 + Blacklist"]
    Gateway -->|lb://PRODUCT-SERVICE| Product["Product Service (Port 8081)<br/>Catalog Management"]
    Gateway -->|lb://INVENTORY-SERVICE| Inventory["Inventory Service (Port 8082)<br/>Multi-Warehouse Stock & Alerts"]
    Gateway -->|lb://ORDER-SERVICE| Order["Order Service (Port 8083)<br/>Order Placement & SAGA Rollback"]

    Order -->|"@FeignClient (PRODUCT-SERVICE)"| Product
    Order -->|"@FeignClient (INVENTORY-SERVICE)"| Inventory
    Inventory -->|"@FeignClient (PRODUCT-SERVICE)"| Product

    Eureka["Eureka Server (Port 8761)<br/>Service Discovery & Registry"]
    Gateway -.-> Eureka
    Auth -.-> Eureka
    Product -.-> Eureka
    Inventory -.-> Eureka
    Order -.-> Eureka
```

---

## 🔢 Port Allocation & Technology Stack

| Component | Service / Folder | Port | Technology |
| :--- | :--- | :---: | :--- |
| **Service Discovery** | `eureka-server/` | `8761` | Netflix Eureka Server |
| **API Gateway** | `api-gateway/` | `8080` | Spring Cloud Gateway (WebFlux) + OAuth2 Resource Server |
| **Product Service** | `product-service/` | `8081` | Spring Boot, Spring Data JPA, Validation |
| **Inventory Service** | `inventory-service/` | `8082` | Spring Boot, JPA `@Version` Optimistic Locking, OpenFeign |
| **Order Service** | `order-service/` | `8083` | Spring Boot, OpenFeign, SAGA Compensatory Rollback |
| **Auth Service** | `backend/` | `8084` | Spring Security, `HS256` JWT, Google OAuth 2.0 (JWKS) |
| **Frontend** | `frontend/` | `5173` | React, Vite, React Router, Google Identity Services |
| **Database** | Cloud / Local | `5432` | PostgreSQL (Supabase) with H2 test/local fallback |

---

## 📦 Microservices & REST API Endpoints

### 1. Eureka Server (`eureka-server` — Port `8761`)
* Service registration and dynamic instance discovery.
* Dashboard: `http://localhost:8761`

### 2. API Gateway (`api-gateway` — Port `8080`)
* Centralized entry point with load-balanced routing (`lb://...`) and global CORS.
* Enforces `HS256` JWT validation and extracts the `role` claim (`ROLE_ADMIN`, `ROLE_MANAGER`, `ROLE_CUSTOMER`):
  * **Public:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `POST /api/auth/refresh`, `GET /api/products/**`, `/actuator/**`
  * **Admin / Manager Only:** `POST`, `PUT`, `DELETE` on `/api/products/**` and `/api/inventory/**`
  * **Authenticated Users:** `/api/orders/**`, `GET /api/inventory/**`, `/api/auth/me`, `/api/auth/logout`

### 3. Auth Service (`backend` — Port `8084`)
* `POST /api/auth/register` — Register a new customer account (BCrypt password hashing) and issue JWT tokens.
* `POST /api/auth/login` — Authenticate with email/password and issue `HS256` `accessToken` + `HttpOnly` `refresh_token` cookie.
* `POST /api/auth/google` — Verify Google ID token via Google JWKS (`https://www.googleapis.com/oauth2/v3/certs`), provision/load account, and issue OmniStock JWT.
* `POST /api/auth/refresh` — Rotate refresh token and issue a fresh `accessToken`.
* `POST /api/auth/logout` — Revoke refresh token in DB and blacklist the `accessToken` via `TokenBlacklistService`.
* `GET /api/auth/me` — Return the authenticated user's profile (`401 Unauthorized` if missing, invalid, or logged out).

### 4. Product Service (`product-service` — Port `8081`)
* `GET /api/products` — List all products (`200 OK`).
* `GET /api/products/{id}` — Retrieve product by ID (`200 OK`).
* `GET /api/products/sku/{sku}` — Lookup product by SKU (`200 OK`).
* `POST /api/products` — Create a new product with `@Valid` & duplicate SKU check (`201 Created`).
* `PUT /api/products/{id}` — Update product details (`200 OK`).
* `DELETE /api/products/{id}` — Delete product (`204 No Content`).

### 5. Inventory Service (`inventory-service` — Port `8082`)
* `GET /api/inventory/warehouses` — List regional distribution hubs (`WH-EAST`, `WH-WEST`, etc.).
* `POST /api/inventory/warehouses` — Create a new distribution hub (`201 Created`).
* `GET /api/inventory/stock` — View stock levels across all warehouses.
* `GET /api/inventory/stock/warehouse/{warehouseId}` — View stock for a specific hub.
* `GET /api/inventory/stock/product/{productId}` — View product availability across all hubs.
* `POST /api/inventory/stock/adjust` — Reconcile physical stock and set low-stock alert thresholds.
* `POST /api/inventory/reserve` — Reserve available stock for incoming orders (`@Version` optimistic locking).
* `POST /api/inventory/deduct` — Deduct physical stock upon order fulfillment.
* `POST /api/inventory/release` — Release reserved stock on cancellation or rollback.
* `GET /api/inventory/alerts/low-stock` — Real-time low-stock replenishment alerts (`CRITICAL` / `WARNING`).

### 6. Order Service (`order-service` — Port `8083`)
* Declarative inter-service communication using **Spring Cloud OpenFeign (`@FeignClient`)**:
  * `ProductFeignClient` ➔ validates product existence and retrieves authoritative unit prices from `PRODUCT-SERVICE`.
  * `InventoryFeignClient` ➔ reserves/releases stock in `INVENTORY-SERVICE`.
  * **SAGA Compensatory Rollback:** If stock reservation fails for any line item in a multi-item order, previously reserved items are automatically released.
* `POST /api/orders` — Place a new order (`201 Created`).
* `GET /api/orders` — Query all orders (supports `customerId` and `warehouseId` filters).
* `GET /api/orders/{id}` — Retrieve order details and line items.
* `PATCH /api/orders/{id}/status` — Update fulfillment status (`SHIPPED`, `DELIVERED`).
* `POST /api/orders/{id}/cancel` — Cancel order and trigger automatic stock release.

---

## 🔒 Security & Configuration Safety

* **Never commit credentials or secrets to Git.** Configure sensitive values via environment variables:
  * `DB_URL` / `SUPABASE_DB_URL` — JDBC connection string
  * `DB_USERNAME` / `SUPABASE_DB_USERNAME` — Database username
  * `DB_PASSWORD` / `SUPABASE_DB_PASSWORD` — Database password
  * `JWT_SECRET` — 32+ character HMAC signing key
  * `GOOGLE_CLIENT_ID` — Google OAuth 2.0 Web Client ID (backend)
  * `VITE_GOOGLE_CLIENT_ID` — Google OAuth 2.0 Web Client ID (in `frontend/.env`, gitignored)
* Admin Portal access (`/admin/*`) is restricted by role (`ADMIN`) and authorized administrator email (`AdminLayout.jsx` + `SecurityConfig.java` + `GatewaySecurityConfig.java`). Unauthorized users receive `403 No Access`.

---

## 🧪 Testing & Validation

Comprehensive unit, controller, security, and integration tests using **JUnit 5**, **Mockito**, **AssertJ**, and **Spring Boot Test (`@SpringBootTest` + `MockMvc`)**:

```bash
mvn -f product-service/pom.xml test    # Unit + Controller + Integration CRUD/Validation tests
mvn -f inventory-service/pom.xml test  # Warehouse & Stock service/controller tests
mvn -f order-service/pom.xml test      # Order placement & SAGA rollback tests
mvn -f api-gateway/pom.xml test        # JWT decoder & Role authority extraction tests
mvn -f backend/pom.xml test            # Auth lifecycle, RBAC, Logout blacklist & Google OAuth tests
npm --prefix frontend run build        # Production Vite bundle verification
```

---

## 🚀 Running the Platform Locally

### Option 1: Start Services in Order (IntelliJ IDEA or Terminal)
Start in this exact sequence so discovery and routing initialize cleanly:
1. **`EurekaServerApplication`** (`eureka-server` — port `8761`)
2. **`BackendApplication`** (`backend` — port `8084`)
3. **`ProductServiceApplication`** (`product-service` — port `8081`)
4. **`InventoryServiceApplication`** (`inventory-service` — port `8082`)
5. **`OrderServiceApplication`** (`order-service` — port `8083`)
6. **`ApiGatewayApplication`** (`api-gateway` — port `8080`)
7. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Option 2: Launch All Backend Services via Script
```bash
export DB_URL="<your-jdbc-url>"
export DB_USERNAME="<your-db-username>"
export DB_PASSWORD="<your-db-password>"
export JWT_SECRET="<your-32-char-jwt-secret>"
./start-omnistock.sh
```

### Option 3: Docker Compose
```bash
docker compose up --build
```

### Option 4: AWS EC2 Deployment with Terraform (IaC)
Provisions an AWS EC2 instance, Security Group (`3000`, `8080`, `8761`, `22`), installs Docker & Docker Compose, clones this repository, and launches all services automatically:
```bash
cd terraform
terraform init
terraform apply -var="jwt_secret=<your-32-char-jwt-secret>"
```
Once applied, Terraform outputs `frontend_url`, `api_gateway_url`, and `eureka_dashboard_url`.
