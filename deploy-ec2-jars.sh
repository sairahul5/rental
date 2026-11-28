#!/bin/bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$ROOT_DIR/logs"

PUBLIC_IP="${1:-$(curl -s --max-time 3 http://169.254.169.254/latest/meta-data/public-ipv4 || echo "localhost")}"

echo "=========================================================="
echo " OmniStock EC2 JAR Deployment (Public IP: $PUBLIC_IP)"
echo "=========================================================="

echo "1. Building all 6 Spring Boot JAR files..."
for svc in eureka-server backend product-service inventory-service order-service api-gateway; do
  echo "   -> Building $svc..."
  (cd "$ROOT_DIR/$svc" && chmod +x mvnw && ./mvnw clean package -DskipTests -q)
done

echo "2. Stopping any previously running JARs..."
pkill -f "spring-boot" 2>/dev/null || true
pkill -f "eureka-server" 2>/dev/null || true
pkill -f "api-gateway" 2>/dev/null || true
pkill -f "vite preview" 2>/dev/null || true
sleep 2

JVM_OPTS="-Xms128m -Xmx256m"

echo "3. Starting Eureka Server (8761)..."
nohup java $JVM_OPTS -jar "$ROOT_DIR"/eureka-server/target/*.jar > "$ROOT_DIR/logs/eureka.log" 2>&1 &
sleep 12

echo "4. Starting Auth (8084), Product (8081), Inventory (8082), Order (8083)..."
nohup java $JVM_OPTS -jar "$ROOT_DIR"/backend/target/*.jar > "$ROOT_DIR/logs/auth.log" 2>&1 &
nohup java $JVM_OPTS -jar "$ROOT_DIR"/product-service/target/*.jar > "$ROOT_DIR/logs/product.log" 2>&1 &
nohup java $JVM_OPTS -jar "$ROOT_DIR"/inventory-service/target/*.jar > "$ROOT_DIR/logs/inventory.log" 2>&1 &
nohup java $JVM_OPTS -jar "$ROOT_DIR"/order-service/target/*.jar > "$ROOT_DIR/logs/order.log" 2>&1 &
sleep 12

echo "5. Starting API Gateway (8080)..."
nohup java $JVM_OPTS -jar "$ROOT_DIR"/api-gateway/target/*.jar > "$ROOT_DIR/logs/gateway.log" 2>&1 &

echo "6. Building and serving React Frontend (4173)..."
cd "$ROOT_DIR/frontend"
cat <<EOF > .env
VITE_API_URL=http://${PUBLIC_IP}:8080
VITE_GOOGLE_CLIENT_ID=${VITE_GOOGLE_CLIENT_ID:-823410510378-phghrp5hsh5qti5f3cbt65f3hqg08a66.apps.googleusercontent.com}
EOF
npm install --silent
npm run build
nohup npx vite preview --host 0.0.0.0 --port 4173 > "$ROOT_DIR/logs/frontend.log" 2>&1 &

echo "=========================================================="
echo " Deployment Complete!"
echo " Frontend:         http://${PUBLIC_IP}:4173"
echo " API Gateway:      http://${PUBLIC_IP}:8080"
echo " Eureka Dashboard: http://${PUBLIC_IP}:8761"
echo " Logs folder:      $ROOT_DIR/logs/"
echo "=========================================================="
