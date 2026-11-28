package com.omnirental.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayRoutesConfig {

    @Bean
    public RouteLocator gatewayRoutes(RouteLocatorBuilder builder) {
        return builder.routes()
                // Auth Service / Monolith Auth & Customers
                .route("auth-service", route -> route
                        .path("/api/auth/**")
                        .uri("lb://BACKEND"))
                .route("customers-service", route -> route
                        .path("/api/customers/**")
                        .uri("lb://BACKEND"))

                // Inventory Settings (in backend)
                .route("backend-inventory-settings", route -> route
                        .path("/api/inventory/settings/**")
                        .uri("lb://BACKEND"))

                // Multi-Warehouse Inventory Microservice Routes
                .route("inventory-warehouses", route -> route
                        .path("/api/inventory/warehouses/**")
                        .uri("lb://INVENTORY-SERVICE"))
                .route("inventory-stock", route -> route
                        .path("/api/inventory/stock/**")
                        .uri("lb://INVENTORY-SERVICE"))
                .route("inventory-reserve", route -> route
                        .path("/api/inventory/reserve/**")
                        .uri("lb://INVENTORY-SERVICE"))
                .route("inventory-deduct", route -> route
                        .path("/api/inventory/deduct/**")
                        .uri("lb://INVENTORY-SERVICE"))
                .route("inventory-release", route -> route
                        .path("/api/inventory/release/**")
                        .uri("lb://INVENTORY-SERVICE"))
                .route("inventory-alerts", route -> route
                        .path("/api/inventory/alerts/**")
                        .uri("lb://INVENTORY-SERVICE"))

                // Independent Order Placement Microservice
                .route("order-service", route -> route
                        .path("/api/orders/**")
                        .uri("lb://ORDER-SERVICE"))

                // Dedicated V2 Microservice Product Catalog Route
                .route("product-service-v2", route -> route
                        .path("/api/v2/products/**")
                        .filters(filter -> filter.rewritePath(
                                "/api/v2/products(?<segment>.*)",
                                "/api/products${segment}"
                        ))
                        .uri("lb://PRODUCT-SERVICE"))

                // Product Catalog Microservice
                .route("product-service", route -> route
                        .path("/api/products/**")
                        .uri("lb://PRODUCT-SERVICE"))
                .route("backend-inventory", route -> route
                        .path("/api/inventory/**")
                        .uri("lb://BACKEND"))

                // Backwards Compatibility Routes
                .route("legacy-rentals", route -> route
                        .path("/api/rentals/**")
                        .uri("lb://BACKEND"))
                .route("legacy-services-inventory", route -> route
                        .path("/api/services/inventory/**")
                        .filters(filter -> filter.rewritePath(
                                "/api/services/inventory/(?<segment>.*)",
                                "/api/inventory/${segment}"
                        ))
                        .uri("lb://INVENTORY-SERVICE"))
                .route("legacy-services-rentals", route -> route
                        .path("/api/services/rentals/**")
                        .filters(filter -> filter.rewritePath(
                                "/api/services/rentals/(?<segment>.*)",
                                "/api/rentals/${segment}"
                        ))
                        .uri("lb://BACKEND"))
                .build();
    }
}
