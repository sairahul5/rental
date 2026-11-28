package com.omnistock.order.client;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class ProductClient {

    private static final Logger log = LoggerFactory.getLogger(ProductClient.class);

    private final ProductFeignClient productFeignClient;

    public ProductClient(ProductFeignClient productFeignClient) {
        this.productFeignClient = productFeignClient;
    }

    public ProductDto getProductById(Long productId) {
        try {
            return productFeignClient.getProductById(productId);
        } catch (Exception ex) {
            log.error("Failed to fetch product {} from product-service: {}", productId, ex.getMessage());
            throw new IllegalArgumentException("Product not found with id: " + productId);
        }
    }

    public record ProductDto(
            Long id,
            String sku,
            String name,
            String category,
            BigDecimal price,
            String description,
            String status
    ) {}
}
