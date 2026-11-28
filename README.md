# OmniStock Retail — Multi-Warehouse Inventory Control Platform

A distributed, reactive, multi-warehouse inventory control and order fulfillment platform engineered to track physical stock levels and streamline order workflows across regional distribution hubs.

---

## 🏛️ Architecture Overview

The system is built as independent microservices maintaining transactional consistency, resilience, and strict domain boundaries:

```mermaid
graph TD
    Client["Clients / Frontend"] --> Gateway["API Gateway (Port 8080)<br/>Spring Cloud Gateway + JWT Security"]
    
    Gateway -->|lb://AUTH-SERVICE| Auth["Auth Service (Port 8084)<br/>JWT Token Issuance & Validation"]
    Gateway -->|lb://PRODUCT-SERVICE| Product["Product Service (Port 8081)<br/>Catalog Management"]
    Gateway -->|lb://INVENTORY-SERVICE| Inventory["Inventory Service (Port 8082)<br/>Multi-Warehouse Stock & Alerts"]
    Gateway -->|lb://ORDER-SERVICE| Order["Order Service (Port 8083)<br/>Order Placement & Fulfillment"]

    Order -->|@LoadBalanced RestClient| Product
    Order -->|@LoadBalanced RestClient| Inventory
    Inventory -->|@LoadBalanced RestClient| Product

    Eureka["Eureka Server (Port 8761)<br/>Service Discovery & Registration"]
    Gateway -.-> Eureka
    Auth -.-> Eureka
    Product -.-> Eureka
    Inventory -.-> Eureka
    Order -.-> Eureka
```

---

## 📦 Microservices Breakdown

### 1. Eureka Server (`eureka-server` - Port 8761)
- Service registration and dynamic discovery.
- Health tracking and instance registry for client-side load balancing.

### 2. API Gateway (`api-gateway` - Port 8080)
- Centralized request gateway built with Spring Cloud Gateway (WebFlux).
- Dynamic load-balanced routing (`lb://...`).
- JWT security filter validating authentication tokens via OAuth2 Resource Server.
- Global CORS handling for frontend clients.

### 3. Auth Service (`backend` / `auth-service` - Port 8084)
- User authentication: `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/me`.
- Role-based authorization (`ADMIN`, `MANAGER`, `CUSTOMER`).
- HS256 JWT access token generation and refresh token rotation.

### 4. Product Service (`product-service` - Port 8081)
- Independent microservice for managing product entries and catalog details.
- Endpoints:
  - `GET /api/products`: Retrieve product catalog.
  - `GET /api/products/{id}`: Product details by ID.
  - `GET /api/products/sku/{sku}`: Lookup by SKU.
  - `POST /api/products`: Create new product (Manager).
  - `PUT /api/products/{id}`: Update catalog entry (Manager).
  - `DELETE /api/products/{id}`: Deactivate/delete product.

### 5. Inventory Service (`inventory-service` - Port 8082)
- Multi-warehouse inventory tracking across regional distribution hubs (`WH-EAST`, `WH-WEST`, `WH-CENTRAL`, `WH-SOUTH`).
- High-concurrency safety using JPA `@Version` optimistic locking and Spring `@Transactional` boundaries.
- Low-stock replenishment alerts when available stock drops below threshold.
- Endpoints:
  - `GET /api/inventory/warehouses`: List all distribution hubs.
  - `POST /api/inventory/warehouses`: Configure a new distribution hub.
  - `GET /api/inventory/stock`: View inventory levels across hubs.
  - `GET /api/inventory/stock/warehouse/{warehouseId}`: View hub inventory.
  - `GET /api/inventory/stock/product/{productId}`: View product stock across all hubs.
  - `POST /api/inventory/stock/adjust`: Reconcile physical stock and update alert thresholds.
  - `POST /api/inventory/reserve`: Reserve available stock for orders.
  - `POST /api/inventory/deduct`: Deduct physical stock on fulfillment.
  - `POST /api/inventory/release`: Release reserved stock on cancellation.
  - `GET /api/inventory/alerts/low-stock`: Low-stock replenishment alert feed (`CRITICAL` vs `WARNING`).

### 6. Order Service (`order-service` - Port 8083)
- Handles order placement and fulfillment workflows across regional hubs.
- Inter-service communication:
  - `Order -> Product`: Validates product status and retrieves current prices.
  - `Order -> Inventory`: Checks and reserves physical stock in the designated hub.
  - Compensatory rollback: Automatically releases reserved stock if any item in a batch fails.
- Endpoints:
  - `POST /api/orders`: Place new order.
  - `GET /api/orders`: Query orders with customer/warehouse filters.
  - `GET /api/orders/{id}`: Order details and line items.
  - `POST /api/orders/{id}/cancel`: Cancel order and trigger automatic stock restoration.
  - `PATCH /api/orders/{id}/status`: Update fulfillment status (`SHIPPED`, `DELIVERED`).

---

## 🚀 Running and Deploying

### Option 1: Docker Compose (All Services + PostgreSQL)
```bash
docker compose up --build
```

### Option 2: Local Script
```bash
./start-omnistock.sh
```

### Option 3: Run Unit & Integration Tests
```bash
mvn -f product-service/pom.xml test
mvn -f inventory-service/pom.xml test
mvn -f order-service/pom.xml test
mvn -f api-gateway/pom.xml test
mvn -f backend/pom.xml test
```
