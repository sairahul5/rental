# OmniRental API Gateway

The gateway runs on port 8085 and discovers registered services through Eureka.

## Routes

- `/api/auth/**`, `/api/products/**`, `/api/customers/**`: existing backend
- `/api/inventory/**`, `/api/rentals/**`: existing backend compatibility routes
- `/api/services/inventory/**`: Inventory Service, with the `/api/services/inventory` prefix removed
- `/api/services/rentals/**`: Rental Service, with the `/api/services/rentals` prefix removed

Start Eureka before the gateway and backend services.
