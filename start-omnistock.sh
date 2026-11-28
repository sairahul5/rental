#!/bin/zsh

set -e
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=========================================================="
echo " Starting OmniStock Retail Microservices Platform"
echo "=========================================================="

export JWT_SECRET="${JWT_SECRET:-omnistock-retail-jwt-secret-key-at-least-32-chars-long!}"

if [[ -n "$SUPABASE_DB_PASSWORD" ]]; then
  echo "Using Supabase Cloud PostgreSQL..."
  export SUPABASE_DB_URL="${SUPABASE_DB_URL:-jdbc:postgresql://aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true}"
  export SUPABASE_DB_USERNAME="${SUPABASE_DB_USERNAME:-postgres.yvllmcgwoluzlicviwsd}"
  export SUPABASE_DB_PASSWORD
else
  echo "SUPABASE_DB_PASSWORD not set. Using local in-memory database with PostgreSQL compatibility..."
fi

mkdir -p "$ROOT_DIR/logs"

echo "1. Starting Eureka Service Discovery on port 8761..."
(cd "$ROOT_DIR/eureka-server" && ./mvnw spring-boot:run > "$ROOT_DIR/logs/eureka.log" 2>&1) &
EUREKA_PID=$!
echo "   Eureka PID: $EUREKA_PID"

echo "Waiting for Eureka Server to initialize..."
sleep 10

echo "2. Starting Product Service on port 8081..."
(cd "$ROOT_DIR/product-service" && ./mvnw spring-boot:run > "$ROOT_DIR/logs/product.log" 2>&1) &
PRODUCT_PID=$!
echo "   Product Service PID: $PRODUCT_PID"

echo "3. Starting Inventory Service on port 8082..."
(cd "$ROOT_DIR/inventory-service" && ./mvnw spring-boot:run > "$ROOT_DIR/logs/inventory.log" 2>&1) &
INVENTORY_PID=$!
echo "   Inventory Service PID: $INVENTORY_PID"

echo "4. Starting Order Service on port 8083..."
(cd "$ROOT_DIR/order-service" && ./mvnw spring-boot:run > "$ROOT_DIR/logs/order.log" 2>&1) &
ORDER_PID=$!
echo "   Order Service PID: $ORDER_PID"

echo "5. Starting Auth Service on port 8084..."
(cd "$ROOT_DIR/backend" && ./mvnw spring-boot:run > "$ROOT_DIR/logs/auth.log" 2>&1) &
AUTH_PID=$!
echo "   Auth Service PID: $AUTH_PID"

echo "6. Starting API Gateway on port 8080..."
(cd "$ROOT_DIR/api-gateway" && ./mvnw spring-boot:run > "$ROOT_DIR/logs/gateway.log" 2>&1) &
GATEWAY_PID=$!
echo "   API Gateway PID: $GATEWAY_PID"

echo "=========================================================="
echo " All services launched! Logs are written to ./logs"
echo " Eureka Dashboard: http://localhost:8761"
echo " API Gateway:      http://localhost:8080"
echo " Press Ctrl+C to stop all services."
echo "=========================================================="

trap "kill $EUREKA_PID $PRODUCT_PID $INVENTORY_PID $ORDER_PID $AUTH_PID $GATEWAY_PID 2>/dev/null" EXIT
wait
